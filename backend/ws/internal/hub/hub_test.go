package hub

import "testing"

func TestBroadcastReachesAllClients(t *testing.T) {
	h := New()
	a, b := h.Register(), h.Register()

	h.Broadcast([]byte("hello"))

	for name, client := range map[string]*Client{"a": a, "b": b} {
		select {
		case got := <-client.Send:
			if string(got) != "hello" {
				t.Errorf("%s got %q", name, got)
			}
		default:
			t.Errorf("%s did not receive the message", name)
		}
	}
}

func TestUnregisterStopsDelivery(t *testing.T) {
	h := New()
	client := h.Register()
	h.Unregister(client)

	h.Broadcast([]byte("x"))

	if h.Len() != 0 || len(client.Send) != 0 {
		t.Errorf("len=%d pending=%d", h.Len(), len(client.Send))
	}
}

func TestSlowClientIsKicked(t *testing.T) {
	h := New()
	slow := h.Register()

	for i := 0; i <= sendBuffer; i++ {
		h.Broadcast([]byte("x"))
	}

	select {
	case <-slow.Kicked():
		if slow.KickReason() != KickSlowConsumer {
			t.Errorf("reason = %v", slow.KickReason())
		}
	default:
		t.Fatal("slow client should be kicked")
	}
	if h.Len() != 0 {
		t.Errorf("kicked client should be removed, len=%d", h.Len())
	}
}

func TestCloseKicksEveryoneAndRejectsNewClients(t *testing.T) {
	h := New()
	existing := h.Register()

	h.Close()

	for name, client := range map[string]*Client{"existing": existing, "late": h.Register()} {
		select {
		case <-client.Kicked():
			if client.KickReason() != KickShutdown {
				t.Errorf("%s reason = %v", name, client.KickReason())
			}
		default:
			t.Errorf("%s should be kicked", name)
		}
	}
}
