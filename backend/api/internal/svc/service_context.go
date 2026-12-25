// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package svc

import (
	"github.com/suyuan32/simple-admin-core/api/internal/config"
)

type ServiceContext struct {
	Config config.Config
}

func NewServiceContext(c config.Config) *ServiceContext {
	return &ServiceContext{
		Config: c,
	}
}
