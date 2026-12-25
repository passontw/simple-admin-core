package role

import "testing"

func TestHasMember(t *testing.T) {
	cases := []struct {
		name  string
		codes []string
		want  bool
	}{
		{"只有會員角色", []string{"003"}, true},
		{"多角色含會員", []string{"002", "003"}, true},
		{"超級管理員", []string{"001"}, false},
		{"員工", []string{"002"}, false},
		{"無角色", nil, false},
		{"前綴相似不算", []string{"0030"}, false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := HasMember(c.codes); got != c.want {
				t.Errorf("HasMember(%v) = %v, want %v", c.codes, got, c.want)
			}
		})
	}
}

func TestClaimHasMember(t *testing.T) {
	cases := []struct {
		claim string
		want  bool
	}{
		{"003", true},
		{"002,003", true},
		{"001", false},
		{"001,002", false},
		{"", false},
	}
	for _, c := range cases {
		if got := ClaimHasMember(c.claim); got != c.want {
			t.Errorf("ClaimHasMember(%q) = %v, want %v", c.claim, got, c.want)
		}
	}
}
