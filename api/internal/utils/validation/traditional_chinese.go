// Package validation 調整框架內建的欄位驗證訊息。
package validation

import (
	_ "unsafe" // go:linkname

	"github.com/go-playground/locales/zh_Hant_TW"
	ut "github.com/go-playground/universal-translator"
	"github.com/go-playground/validator/v10"
	zhTWTranslations "github.com/go-playground/validator/v10/translations/zh_tw"
	"github.com/zeromicro/go-zero/rest/httpx"
)

// httpx 只內建簡體中文且未提供替換方式，只能直接取用其驗證器。
//
//go:linkname frameworkValidator github.com/zeromicro/go-zero/rest/httpx.xValidator
var frameworkValidator *httpx.Validator

// 專案有使用、但上游繁體翻譯缺少的規則。
var missingTranslations = map[string]string{
	"alphanumunicode": "{0}只能包含字母、數字和 Unicode 字元",
	"uppercase":       "{0}必須是大寫字母",
	"eq=|numeric":     "{0}必須是數字或留空",
}

func registerTranslation(translator ut.Translator, tag, message string) error {
	return frameworkValidator.Validator.RegisterTranslation(tag, translator,
		func(t ut.Translator) error {
			return t.Add(tag, message, true)
		},
		func(t ut.Translator, field validator.FieldError) string {
			text, err := t.T(tag, field.Field())
			if err != nil {
				return field.Error()
			}
			return text
		})
}

// UseTraditionalChinese 將中文欄位驗證訊息改為繁體中文。
func UseTraditionalChinese() error {
	locale := zh_Hant_TW.New()
	translator, _ := ut.New(locale, locale).GetTranslator(locale.Locale())

	if err := zhTWTranslations.RegisterDefaultTranslations(frameworkValidator.Validator, translator); err != nil {
		return err
	}

	for tag, message := range missingTranslations {
		if err := registerTranslation(translator, tag, message); err != nil {
			return err
		}
	}

	frameworkValidator.Trans["zh"] = translator
	return nil
}
