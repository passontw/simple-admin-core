package api

import (
	"context"

	"github.com/suyuan32/simple-admin-common/i18n"

	"github.com/suyuan32/simple-admin-core/rpc/types/core"
	"github.com/suyuan32/simple-admin-core/web-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/web-api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetApiListLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetApiListLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetApiListLogic {
	return &GetApiListLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetApiListLogic) GetApiList() (resp *types.ApiListResp, err error) {
	data, err := l.svcCtx.CoreRpc.GetApiList(l.ctx, &core.ApiListReq{
		Page:     1,
		PageSize: 10000,
	})
	if err != nil {
		return nil, err
	}

	resp = &types.ApiListResp{}
	resp.Msg = l.svcCtx.Trans.Trans(l.ctx, i18n.Success)
	resp.Data.Total = data.Total
	for _, v := range data.Data {
		group := ""
		if v.ApiGroup != nil {
			group = *v.ApiGroup
		}
		serviceName := ""
		if v.ServiceName != nil {
			serviceName = *v.ServiceName
		}
		path := ""
		if v.Path != nil {
			path = *v.Path
		}
		method := ""
		if v.Method != nil {
			method = *v.Method
		}
		description := ""
		if v.Description != nil {
			description = *v.Description
		}
		resp.Data.Data = append(resp.Data.Data, types.ApiListItem{
			Path:        path,
			Method:      method,
			Description: description,
			ServiceName: serviceName,
			Group:       group,
		})
	}
	return resp, nil
}
