package publicuser

import "testing"

func TestCaptchaRequired(t *testing.T) {
	yes, no := true, false
	cases := []struct {
		name        string
		loginVerify string
		lockScreen  *bool
		want        bool
	}{
		{"captcha 需要驗證", "captcha", nil, true},
		{"all 需要驗證", "all", nil, true},
		{"disable 略過驗證", "disable", nil, false},
		{"lockScreen 為 true 略過驗證", "captcha", &yes, false},
		{"lockScreen 為 false 仍需驗證", "captcha", &no, true},
		{"disable 且 lockScreen 為 false 略過驗證", "disable", &no, false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := captchaRequired(c.loginVerify, c.lockScreen); got != c.want {
				t.Errorf("captchaRequired(%q) = %v, want %v", c.loginVerify, got, c.want)
			}
		})
	}
}
