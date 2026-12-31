// Package server 提供 WebSocket 與健康檢查的 HTTP 處理。
package server

import (
	"context"
	"encoding/json"
	"net/http"
	"sync"
	"sync/atomic"
	"time"

	"github.com/coder/websocket"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/internal/metrics"
	"github.com/suyuan32/simple-admin-core/ws/internal/config"
	"github.com/suyuan32/simple-admin-core/ws/internal/hub"
)

const (
	// readLimit 是單一訊息的大小上限（位元組）。
	readLimit = 64 * 1024
	// pingInterval 是心跳間隔；pingTimeout 內沒有收到 pong 就中斷連線。
	pingInterval = 30 * time.Second
	pingTimeout  = 10 * time.Second
	writeTimeout = 10 * time.Second
)

// Server 處理 /ws 與 /healthz。
type Server struct {
	hub            *hub.Hub
	originPatterns []string
	pingInterval   time.Duration
	connections    sync.WaitGroup
	dev            bool
}

// New 建立 Server。關閉服務時呼叫 hub.Close，所有連線會以 1001 優雅關閉；originPatterns 為空時只允許同源；
// dev 控制是否額外開啟 /debug/pprof 除錯介面。
func New(h *hub.Hub, originPatterns []string, dev bool) *Server {
	return &Server{hub: h, originPatterns: originPatterns, pingInterval: pingInterval, dev: dev}
}

// Handler 回傳註冊好路由的 http.Handler，含 /metrics（Prometheus）供 Grafana 串接；
// dev 模式下另外掛載 /debug/pprof。
func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /ws", s.serveWebSocket)
	mux.HandleFunc("GET /healthz", s.serveHealth)
	mux.HandleFunc("GET /version", s.serveVersion)
	mux.Handle("GET /metrics", metrics.Handler())

	if s.dev {
		metrics.RegisterPprofRoutes(mux)
	}

	s.registerConnectedClientsGauge()

	return mux
}

// connectedClientsHub 保存目前用來回報連線數的 hub；gaugeOnce 確保 gauge 只向 Prometheus 註冊一次，
// 避免同一個process建立多個 Server（例如測試）時因重複註冊而 panic。
var (
	connectedClientsHub atomic.Pointer[hub.Hub]
	gaugeOnce           sync.Once
)

// registerConnectedClientsGauge 註冊目前連線數的 gauge，供 /metrics 曝露。
func (s *Server) registerConnectedClientsGauge() {
	connectedClientsHub.Store(s.hub)
	gaugeOnce.Do(func() {
		prometheus.MustRegister(prometheus.NewGaugeFunc(prometheus.GaugeOpts{
			Namespace: "ws",
			Name:      "connected_clients",
			Help:      "目前已連線的 WebSocket 連線數。",
		}, func() float64 {
			if h := connectedClientsHub.Load(); h != nil {
				return float64(h.Len())
			}
			return 0
		}))
	})
}

// Wait 等待所有連線處理結束或 ctx 逾時。
func (s *Server) Wait(ctx context.Context) error {
	done := make(chan struct{})
	go func() {
		s.connections.Wait()
		close(done)
	}()

	select {
	case <-done:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (s *Server) serveHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, map[string]any{"code": 0, "msg": "ok"})
}

func (s *Server) serveVersion(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, map[string]any{"code": 0, "msg": "ok", "data": map[string]any{"version": config.AppVersion}})
}

func writeJSON(w http.ResponseWriter, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	if err := json.NewEncoder(w).Encode(body); err != nil {
		logx.Errorw("failed to write response", logx.Field("detail", err.Error()))
	}
}

func (s *Server) serveWebSocket(w http.ResponseWriter, r *http.Request) {
	conn, err := websocket.Accept(w, r, &websocket.AcceptOptions{OriginPatterns: s.originPatterns})
	if err != nil {
		// Accept 已寫入錯誤回應（例如來源不被允許時回 403）
		logx.Infow("websocket accept rejected", logx.Field("origin", r.Header.Get("Origin")),
			logx.Field("detail", err.Error()))
		return
	}
	defer conn.CloseNow()
	conn.SetReadLimit(readLimit)

	s.connections.Add(1)
	defer s.connections.Done()

	// 不使用 r.Context()：Accept 之後請求的 context 行為不保證；服務關閉改由 hub 踢除連線觸發
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	client := s.hub.Register()
	defer s.hub.Unregister(client)

	var workers sync.WaitGroup
	defer workers.Wait()

	workers.Add(2)
	go func() {
		defer workers.Done()
		defer cancel()
		s.writeLoop(ctx, conn, client)
	}()
	go func() {
		defer workers.Done()
		defer cancel()
		s.pingLoop(ctx, conn)
	}()

	s.readLoop(ctx, conn)
}

// readLoop 把收到的文字訊息廣播給所有連線；回傳代表連線結束。
func (s *Server) readLoop(ctx context.Context, conn *websocket.Conn) {
	for {
		messageType, data, err := conn.Read(ctx)
		if err != nil {
			// 讀取上限、對端關閉與 context 取消都在此結束；超過上限時函式庫會以 1009 關閉連線
			return
		}
		if messageType != websocket.MessageText {
			_ = conn.Close(websocket.StatusUnsupportedData, "text messages only")
			return
		}
		s.hub.Broadcast(data)
	}
}

// writeLoop 把 hub 送來的訊息寫給連線，連線被踢除或寫入失敗時結束。
func (s *Server) writeLoop(ctx context.Context, conn *websocket.Conn, client *hub.Client) {
	for {
		select {
		case <-ctx.Done():
			return
		case <-client.Kicked():
			if client.KickReason() == hub.KickShutdown {
				_ = conn.Close(websocket.StatusGoingAway, "server shutting down")
			} else {
				_ = conn.Close(websocket.StatusPolicyViolation, "slow consumer")
			}
			return
		case message := <-client.Send:
			writeCtx, cancel := context.WithTimeout(ctx, writeTimeout)
			err := conn.Write(writeCtx, websocket.MessageText, message)
			cancel()
			if err != nil {
				return
			}
		}
	}
}

// pingLoop 定期送出 ping，沒有在 pingTimeout 內收到 pong 就結束。
func (s *Server) pingLoop(ctx context.Context, conn *websocket.Conn) {
	ticker := time.NewTicker(s.pingInterval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			pingCtx, cancel := context.WithTimeout(ctx, pingTimeout)
			err := conn.Ping(pingCtx)
			cancel()
			if err != nil {
				_ = conn.Close(websocket.StatusPolicyViolation, "heartbeat timeout")
				return
			}
		}
	}
}
