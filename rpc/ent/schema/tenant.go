package schema

import (
	"entgo.io/ent"
	"entgo.io/ent/dialect"
	"entgo.io/ent/dialect/entsql"
	"entgo.io/ent/schema"
	"entgo.io/ent/schema/edge"
	"entgo.io/ent/schema/field"

	"github.com/suyuan32/simple-admin-common/orm/ent/mixins"
)

type Tenant struct {
	ent.Schema
}

func (Tenant) Fields() []ent.Field {
	return []ent.Field{
		field.String("name").Unique().
			Comment("Tenant name | 租戶名稱"),
		field.String("contact_name").
			Comment("Contact name | 聯絡人"),
		field.String("contact_mobile").
			Comment("Contact mobile number | 聯絡人手機號"),
		field.String("email").Optional().
			Comment("Email | 電子郵件"),
		field.String("remark").Optional().
			Comment("Remark | 備註"),
		field.Time("expired_at").
			Comment("The expired time | 到期時間").
			SchemaType(map[string]string{
				dialect.MySQL: "datetime",
			}),
		field.Uint64("plan_id").
			Comment("Plan ID | 套餐 ID"),
		field.String("admin_role_code").Optional().
			Comment("Admin role code | 管理員角色碼"),
	}
}

func (Tenant) Mixin() []ent.Mixin {
	return []ent.Mixin{
		mixins.IDMixin{},
		mixins.StatusMixin{},
	}
}

func (Tenant) Edges() []ent.Edge {
	return []ent.Edge{
		edge.To("plan", Plan.Type).Unique().Required().Field("plan_id"),
	}
}

func (Tenant) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.WithComments(true),
		schema.Comment("Tenant Table | 租戶表"),
		entsql.Annotation{Table: "sys_tenants"},
	}
}
