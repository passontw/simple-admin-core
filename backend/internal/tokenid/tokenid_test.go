package tokenid

import "testing"

func TestNewIsUniqueAndFixedLength(t *testing.T) {
	seen := map[string]bool{}
	for i := 0; i < 1000; i++ {
		id := New()
		if len(id) != 32 {
			t.Fatalf("長度 = %d，期望 32", len(id))
		}
		if seen[id] {
			t.Fatalf("產生重複的 id：%s", id)
		}
		seen[id] = true
	}
}
