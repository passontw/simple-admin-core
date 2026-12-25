package main

import (
	"context"
	"fmt"
	"log"

	"github.com/casbin/casbin/v3"
	"github.com/suyuan32/simple-admin-common/utils/encrypt"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
	"github.com/suyuan32/simple-admin-core/rpc/ent/api"
	"github.com/suyuan32/simple-admin-core/rpc/ent/role"
	"github.com/suyuan32/simple-admin-core/rpc/ent/user"
)

type seeder struct {
	db       *ent.Client
	enforcer *casbin.Enforcer
	cfg      seedConfig
	logger   *log.Logger
}

// run 依 surface 寫入初始資料，可重複執行。
func (s *seeder) run(ctx context.Context, surfaces surfaceSet) error {
	if surfaces[surfaceWeb] {
		if err := s.seedWeb(ctx); err != nil {
			return fmt.Errorf("寫入 web 初始資料失敗：%w", err)
		}
	}
	if surfaces[surfaceApp] {
		if err := s.seedApp(ctx); err != nil {
			return fmt.Errorf("寫入 app 初始資料失敗：%w", err)
		}
	}
	return nil
}

func (s *seeder) seedWeb(ctx context.Context) error {
	adminID, err := s.ensureRole(ctx, adminRole)
	if err != nil {
		return err
	}
	if _, err := s.ensureRole(ctx, staffRole); err != nil {
		return err
	}
	if err := s.ensureUser(ctx, adminUsername, adminUsername, s.cfg.AdminPassword, "simple_admin@gmail.com", adminID); err != nil {
		return err
	}
	if err := s.ensureAPIs(ctx); err != nil {
		return err
	}
	return s.ensurePolicies(ctx)
}

func (s *seeder) seedApp(ctx context.Context) error {
	memberID, err := s.ensureRole(ctx, memberRole)
	if err != nil {
		return err
	}
	return s.ensureUser(ctx, memberDemoUsername, memberDemoUsername, s.cfg.MemberDemoPassword, "", memberID)
}

// ensureRole 以角色代碼判斷是否已存在，回傳角色 id。
func (s *seeder) ensureRole(ctx context.Context, seed roleSeed) (uint64, error) {
	existing, err := s.db.Role.Query().Where(role.CodeEQ(seed.Code)).Only(ctx)
	if err == nil {
		s.logger.Printf("角色 %s 已存在，略過", seed.Code)
		return existing.ID, nil
	}
	if !ent.IsNotFound(err) {
		return 0, err
	}
	created, err := s.db.Role.Create().
		SetName(seed.Name).
		SetCode(seed.Code).
		SetRemark(seed.Remark).
		SetSort(seed.Sort).
		Save(ctx)
	if err != nil {
		return 0, err
	}
	s.logger.Printf("建立角色 %s", seed.Code)
	return created.ID, nil
}

// ensureUser 已存在的使用者完全不動（不覆寫密碼）。
func (s *seeder) ensureUser(ctx context.Context, username, nickname, password, email string, roleID uint64) error {
	exists, err := s.db.User.Query().Where(user.UsernameEQ(username)).Exist(ctx)
	if err != nil {
		return err
	}
	if exists {
		s.logger.Printf("使用者 %s 已存在，略過", username)
		return nil
	}
	create := s.db.User.Create().
		SetUsername(username).
		SetNickname(nickname).
		SetPassword(encrypt.BcryptEncrypt(password)).
		AddRoleIDs(roleID)
	if email != "" {
		create.SetEmail(email)
	}
	if err := create.Exec(ctx); err != nil {
		return err
	}
	s.logger.Printf("建立使用者 %s", username)
	return nil
}

// ensureAPIs 以 method + path 判斷，不存在則建立，已存在則對齊描述、分組與必選標記。
func (s *seeder) ensureAPIs(ctx context.Context) error {
	created := 0
	for _, seed := range webAPIs {
		existing, err := s.db.API.Query().Where(api.PathEQ(seed.Path), api.MethodEQ(seed.Method)).Only(ctx)
		if ent.IsNotFound(err) {
			err = s.db.API.Create().
				SetServiceName(apiServiceName).
				SetPath(seed.Path).
				SetMethod(seed.Method).
				SetDescription(seed.Description).
				SetAPIGroup(seed.Group).
				SetIsRequired(seed.Required).
				Exec(ctx)
			if err != nil {
				return err
			}
			created++
			continue
		}
		if err != nil {
			return err
		}
		if existing.Description != seed.Description || existing.APIGroup != seed.Group || existing.IsRequired != seed.Required {
			err = existing.Update().
				SetDescription(seed.Description).
				SetAPIGroup(seed.Group).
				SetIsRequired(seed.Required).
				Exec(ctx)
			if err != nil {
				return err
			}
		}
	}
	s.logger.Printf("API：新增 %d 筆，共 %d 筆", created, len(webAPIs))
	return nil
}

// ensurePolicies 只補上缺少的 Casbin 政策，不移除既有政策。
func (s *seeder) ensurePolicies(_ context.Context) error {
	var missing [][]string
	for _, policy := range casbinPolicies() {
		has, err := s.enforcer.HasPolicy(policy)
		if err != nil {
			return err
		}
		if !has {
			missing = append(missing, policy)
		}
	}
	if len(missing) > 0 {
		if _, err := s.enforcer.AddPolicies(missing); err != nil {
			return err
		}
	}
	s.logger.Printf("Casbin 政策：新增 %d 筆", len(missing))
	return nil
}
