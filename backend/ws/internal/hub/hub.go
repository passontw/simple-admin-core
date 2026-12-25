// Package hub 管理 WebSocket 連線並把訊息廣播給所有連線者。
package hub

import "sync"

// sendBuffer 是每個連線的待送訊息佇列長度，佇列滿代表消費太慢，該連線會被踢除。
const sendBuffer = 16

// KickReason 說明連線被踢除的原因。
type KickReason int

const (
	// KickSlowConsumer 表示連線消費訊息太慢，佇列已滿。
	KickSlowConsumer KickReason = iota + 1
	// KickShutdown 表示服務關閉。
	KickShutdown
)

// Client 代表一個已註冊的連線。
type Client struct {
	// Send 接收要寫給連線的訊息。
	Send chan []byte

	kicked   chan struct{}
	kickOnce sync.Once
	reason   KickReason
}

// Kicked 在連線被踢除（消費太慢或服務關閉）時關閉。
func (c *Client) Kicked() <-chan struct{} {
	return c.kicked
}

// KickReason 回傳被踢除的原因，只有在 Kicked 關閉後才有意義。
func (c *Client) KickReason() KickReason {
	return c.reason
}

func (c *Client) kick(reason KickReason) {
	c.kickOnce.Do(func() {
		c.reason = reason
		close(c.kicked)
	})
}

// Hub 是簡單的廣播中樞。
type Hub struct {
	mu      sync.Mutex
	clients map[*Client]struct{}
	closed  bool
}

// New 建立 Hub。
func New() *Hub {
	return &Hub{clients: make(map[*Client]struct{})}
}

// Register 註冊新連線；Hub 已關閉時回傳的 Client 會立即被標為踢除。
func (h *Hub) Register() *Client {
	client := &Client{Send: make(chan []byte, sendBuffer), kicked: make(chan struct{})}

	h.mu.Lock()
	defer h.mu.Unlock()

	if h.closed {
		client.kick(KickShutdown)
		return client
	}
	h.clients[client] = struct{}{}

	return client
}

// Unregister 移除連線。
func (h *Hub) Unregister(client *Client) {
	h.mu.Lock()
	defer h.mu.Unlock()

	delete(h.clients, client)
}

// Broadcast 把訊息送給所有連線（含發送者）；佇列已滿的連線視為消費太慢並踢除。
func (h *Hub) Broadcast(message []byte) {
	h.mu.Lock()
	defer h.mu.Unlock()

	for client := range h.clients {
		select {
		case client.Send <- message:
		default:
			client.kick(KickSlowConsumer)
			delete(h.clients, client)
		}
	}
}

// Len 回傳目前連線數。
func (h *Hub) Len() int {
	h.mu.Lock()
	defer h.mu.Unlock()

	return len(h.clients)
}

// Close 踢除所有連線，之後註冊的連線也會立即被踢除。
func (h *Hub) Close() {
	h.mu.Lock()
	defer h.mu.Unlock()

	h.closed = true
	for client := range h.clients {
		client.kick(KickShutdown)
		delete(h.clients, client)
	}
}
