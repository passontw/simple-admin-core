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

func TestCanonicalNormalizesSignatureVariants(t *testing.T) {
	// 43 字元的 HS256 簽章，最後一個字元只有 4 個有效位元
	const head = "eyJhbGciOiJIUzI1NiJ9.eyJ1IjoxfQ."
	const canonical = head + "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
	variant := head + "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB"

	if got := Canonical(variant); got != canonical {
		t.Errorf("變體應被正規化：%s", got)
	}
	if got := Canonical(canonical); got != canonical {
		t.Errorf("標準形式不應改變：%s", got)
	}
	if got := Canonical("not-a-jwt"); got != "not-a-jwt" {
		t.Errorf("非 JWT 字串應原樣回傳：%s", got)
	}
}
