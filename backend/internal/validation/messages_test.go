package validation

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"testing"

	"github.com/go-playground/validator/v10"
	"github.com/zeromicro/go-zero/rest/httpx"
)

func TestSetupMessagesUsesTraditionalChinese(t *testing.T) {
	if err := SetupMessages(); err != nil {
		t.Fatal(err)
	}

	cases := map[string]string{
		"":      "Name為必填欄位",
		"zh-TW": "Name為必填欄位",
		"zh-CN": "Name為必填欄位",
		"en":    "Name is a required field",
	}

	for language, want := range cases {
		request := httptest.NewRequest(http.MethodPost, "/", strings.NewReader(`{"name":""}`))
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Accept-Language", language)

		var body struct {
			Name string `json:"name" validate:"required"`
		}

		err := httpx.Parse(request, &body, true)
		if err == nil || strings.TrimSpace(err.Error()) != want {
			t.Errorf("language %q: got %v, want %q", language, err, want)
		}
	}
}

// 各服務 types.go 使用的每個規則在中、英文都必須有訊息，否則會回傳含內部結構名稱的英文字串。
func TestEveryUsedRuleHasTranslatedMessage(t *testing.T) {
	if err := SetupMessages(); err != nil {
		t.Fatal(err)
	}

	typeFiles, err := filepath.Glob("../../*/internal/types/types.go")
	if err != nil || len(typeFiles) == 0 {
		t.Fatalf("找不到各服務的 types.go: %v", err)
	}
	var source []byte
	for _, file := range typeFiles {
		content, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		source = append(source, content...)
	}

	rules := map[string]string{}
	for _, tag := range regexp.MustCompile(`validate:"([^"]*)"`).FindAllStringSubmatch(string(source), -1) {
		for _, rule := range strings.Split(tag[1], ",") {
			name, param, _ := strings.Cut(rule, "=")
			// 含 | 的組合規則以整段字串作為錯誤標籤
			if strings.Contains(rule, "|") {
				name, param = rule, ""
			}
			// boolean 在框架原有的中文翻譯中也不存在，且型別為 bool 時不會失敗
			if name != "omitempty" && name != "boolean" {
				rules[name] = param
			}
		}
	}

	for name, param := range rules {
		rule := name
		if param != "" {
			rule += "=" + param
		}

		err := frameworkValidator.Validator.Var(failingValue(name, param), rule)

		var failures validator.ValidationErrors
		if !errors.As(err, &failures) {
			t.Errorf("rule %q did not fail", rule)
			continue
		}
		for _, language := range []string{"zh", "en"} {
			if failures[0].Translate(frameworkValidator.Trans[language]) == failures[0].Error() {
				t.Errorf("rule %q has no %q message", rule, language)
			}
		}
	}
}

func failingValue(rule, param string) string {
	switch rule {
	case "required", "min", "gt", "len", "eq", "email":
		return ""
	case "max", "lt":
		size, _ := strconv.Atoi(param)
		return strings.Repeat("x", size+1)
	case "uppercase":
		return "a"
	default:
		return "!"
	}
}
