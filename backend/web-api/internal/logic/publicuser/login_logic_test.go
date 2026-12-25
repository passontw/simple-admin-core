package publicuser

import "testing"

func TestCaptchaRequired(t *testing.T) {
	cases := []struct {
		name        string
		loginVerify string
		want        bool
	}{
		{"captcha 需要驗證", "captcha", true},
		{"all 需要驗證", "all", true},
		{"disable 略過驗證", "disable", false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := captchaRequired(c.loginVerify); got != c.want {
				t.Errorf("captchaRequired(%q) = %v, want %v", c.loginVerify, got, c.want)
			}
		})
	}
}
