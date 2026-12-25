package config

import (
	"reflect"
	"testing"
)

func TestParseAllowedOrigins(t *testing.T) {
	cases := []struct {
		name    string
		raw     string
		want    []string
		wantErr bool
	}{
		{"空值只允許同源", "", nil, false},
		{"只有空白與逗號", " , ,", nil, false},
		{"單一來源", "example.com", []string{"example.com"}, false},
		{"多個來源並修剪空白", " example.com , *.example.org ,https://app.example.net", []string{"example.com", "*.example.org", "https://app.example.net"}, false},
		{"萬用字元被拒絕", "*", nil, true},
		{"混入萬用字元被拒絕", "example.com,*", nil, true},
		{"無效 pattern 被拒絕", "[", nil, true},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got, err := ParseAllowedOrigins(c.raw)
			if (err != nil) != c.wantErr {
				t.Fatalf("err = %v, wantErr %v", err, c.wantErr)
			}
			if !reflect.DeepEqual(got, c.want) {
				t.Errorf("got %v, want %v", got, c.want)
			}
		})
	}
}
