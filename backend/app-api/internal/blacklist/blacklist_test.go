package blacklist

import (
	"encoding/json"
	"testing"
	"time"
)

func TestRemainingTTL(t *testing.T) {
	now := time.Unix(1_000_000, 0)
	cases := []struct {
		name string
		exp  any
		want time.Duration
	}{
		{"float64 未過期", float64(1_000_600), 600 * time.Second},
		{"json.Number 未過期", json.Number("1000060"), 60 * time.Second},
		{"int64 未過期", int64(1_000_030), 30 * time.Second},
		{"已過期", float64(999_000), 0},
		{"剛好到期", float64(1_000_000), 0},
		{"非數字", "abc", 0},
		{"nil", nil, 0},
		{"json.Number 無法解析", json.Number("x"), 0},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := RemainingTTL(c.exp, now); got != c.want {
				t.Errorf("RemainingTTL(%v) = %v, want %v", c.exp, got, c.want)
			}
		})
	}
}
