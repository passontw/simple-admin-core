package dberrorhandler

import (
	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-common/msg/logmsg"

	"github.com/suyuan32/simple-admin-common/i18n"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
)

// DefaultEntError returns errors dealing with default functions.
//
// 第三個參數為呼叫端傳入的請求內容，可能含密碼等敏感欄位，刻意不寫入日誌；保留參數只為維持既有呼叫的簽章。
func DefaultEntError(logger logx.Logger, err error, _ any) error {
	if err != nil {
		switch {
		case ent.IsNotFound(err):
			logger.Error(err.Error())
			return errorx.NewNotFoundError(i18n.TargetNotFound)
		case ent.IsConstraintError(err):
			logger.Error(err.Error())
			return errorx.NewInvalidArgumentError(i18n.ConstraintError)
		case ent.IsValidationError(err):
			logger.Error(err.Error())
			return errorx.NewInvalidArgumentError(i18n.ValidationError)
		case ent.IsNotSingular(err):
			logger.Error(err.Error())
			return errorx.NewInvalidArgumentError(i18n.NotSingularError)
		default:
			logger.Errorw(logmsg.DatabaseError, logx.Field("detail", err.Error()))
			return errorx.NewInternalError(i18n.DatabaseError)
		}
	}
	return err
}
