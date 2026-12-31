package server

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"

	"github.com/suyuan32/simple-admin-core/ws/internal/hub"
)

func newTestServer(t *testing.T, originPatterns []string) (*httptest.Server, *Server) {
	t.Helper()
	h := hub.New()
	s := New(h, originPatterns, false)
	ts := httptest.NewServer(s.Handler())
	t.Cleanup(func() {
		h.Close()
		ts.Close()
	})

	return ts, s
}

func wsURL(ts *httptest.Server) string {
	return "ws" + strings.TrimPrefix(ts.URL, "http") + "/ws"
}

func dial(t *testing.T, ts *httptest.Server, header http.Header) (*websocket.Conn, *http.Response, error) {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	return websocket.Dial(ctx, wsURL(ts), &websocket.DialOptions{HTTPHeader: header})
}

func readText(t *testing.T, conn *websocket.Conn) string {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	messageType, data, err := conn.Read(ctx)
	if err != nil {
		t.Fatalf("read: %v", err)
	}
	if messageType != websocket.MessageText {
		t.Fatalf("message type = %v", messageType)
	}

	return string(data)
}

func TestHealthz(t *testing.T) {
	ts, _ := newTestServer(t, nil)

	response, err := http.Get(ts.URL + "/healthz")
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()

	body, err := io.ReadAll(response.Body)
	if err != nil {
		t.Fatal(err)
	}
	if response.StatusCode != http.StatusOK || strings.TrimSpace(string(body)) != `{"code":0,"msg":"ok"}` {
		t.Errorf("status=%d body=%s", response.StatusCode, body)
	}
}

func TestBroadcastToAllConnections(t *testing.T) {
	ts, s := newTestServer(t, nil)

	first, _, err := dial(t, ts, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer first.CloseNow()
	second, _, err := dial(t, ts, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer second.CloseNow()

	// 等兩個連線都註冊到 hub 後再廣播
	for deadline := time.Now().Add(3 * time.Second); s.hub.Len() < 2 && time.Now().Before(deadline); {
		time.Sleep(10 * time.Millisecond)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	if err := first.Write(ctx, websocket.MessageText, []byte("hello")); err != nil {
		t.Fatal(err)
	}

	if got := readText(t, first); got != "hello" {
		t.Errorf("sender got %q", got)
	}
	if got := readText(t, second); got != "hello" {
		t.Errorf("other client got %q", got)
	}
}

func TestOriginNotAllowedIsRejected(t *testing.T) {
	ts, _ := newTestServer(t, nil)

	_, response, err := dial(t, ts, http.Header{"Origin": []string{"https://evil.example"}})
	if err == nil {
		t.Fatal("cross origin connection should be rejected")
	}
	if response == nil || response.StatusCode != http.StatusForbidden {
		t.Errorf("response = %v, want 403", response)
	}
}

func TestOriginAllowedByPattern(t *testing.T) {
	ts, _ := newTestServer(t, []string{"*.example.com"})

	conn, _, err := dial(t, ts, http.Header{"Origin": []string{"https://app.example.com"}})
	if err != nil {
		t.Fatalf("allowed origin rejected: %v", err)
	}
	conn.CloseNow()

	if _, _, err := dial(t, ts, http.Header{"Origin": []string{"https://evil.example"}}); err == nil {
		t.Error("origin outside the pattern should be rejected")
	}
}

func TestSameOriginAllowedByDefault(t *testing.T) {
	ts, _ := newTestServer(t, nil)

	host := strings.TrimPrefix(ts.URL, "http://")
	conn, _, err := dial(t, ts, http.Header{"Origin": []string{"http://" + host}})
	if err != nil {
		t.Fatalf("same origin rejected: %v", err)
	}
	conn.CloseNow()
}

func TestBinaryMessageClosesConnection(t *testing.T) {
	ts, _ := newTestServer(t, nil)

	conn, _, err := dial(t, ts, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.CloseNow()

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	if err := conn.Write(ctx, websocket.MessageBinary, []byte{1, 2}); err != nil {
		t.Fatal(err)
	}
	_, _, err = conn.Read(ctx)
	if websocket.CloseStatus(err) != websocket.StatusUnsupportedData {
		t.Errorf("close status = %v, want %v (err=%v)", websocket.CloseStatus(err), websocket.StatusUnsupportedData, err)
	}
}

func TestOversizedMessageClosesConnection(t *testing.T) {
	ts, _ := newTestServer(t, nil)

	conn, _, err := dial(t, ts, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.CloseNow()
	conn.SetReadLimit(readLimit * 4)

	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	if err := conn.Write(ctx, websocket.MessageText, []byte(strings.Repeat("x", readLimit+1))); err != nil {
		t.Fatal(err)
	}
	_, _, err = conn.Read(ctx)
	if websocket.CloseStatus(err) != websocket.StatusMessageTooBig {
		t.Errorf("close status = %v, want %v (err=%v)", websocket.CloseStatus(err), websocket.StatusMessageTooBig, err)
	}
}

func TestServerShutdownClosesConnections(t *testing.T) {
	ts, s := newTestServer(t, nil)

	conn, _, err := dial(t, ts, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.CloseNow()

	s.hub.Close()

	readCtx, readCancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer readCancel()
	if _, _, err := conn.Read(readCtx); websocket.CloseStatus(err) != websocket.StatusGoingAway {
		t.Errorf("close status = %v, want %v (err=%v)", websocket.CloseStatus(err), websocket.StatusGoingAway, err)
	}

	waitCtx, waitCancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer waitCancel()
	if err := s.Wait(waitCtx); err != nil {
		t.Fatalf("connections did not finish: %v", err)
	}
}
