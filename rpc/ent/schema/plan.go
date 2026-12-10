package schema

import (
	"entgo.io/ent"
	"entgo.io/ent/dialect/entsql"
	"entgo.io/ent/schema"
	"entgo.io/ent/schema/edge"
	"entgo.io/ent/schema/field"

	"github.com/suyuan32/simple-admin-common/orm/ent/mixins"
)

type Plan struct {
	ent.Schema
}

func (Plan) Fields() []ent.Field {
	return []ent.Field{
		field.String("name").Unique().
			Comment("Plan name | 套餐名稱"),
		field.String("description").
			Comment("The description of plan | 套餐描述"),
		field.Uint32("price").
			Comment("Price | 價格"),
		field.String("remark").Optional().
			Comment("Remark | 備註"),
	}
}

func (Plan) Mixin() []ent.Mixin {
	return []ent.Mixin{
		mixins.IDMixin{},
		mixins.StatusMixin{},
	}
}

func (Plan) Edges() []ent.Edge {
	return []ent.Edge{
		edge.To("menus", Menu.Type),
		edge.To("apis", API.Type),
	}
}

func (Plan) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.WithComments(true),
		schema.Comment("Plan Table | 套餐表"),
		entsql.Annotation{Table: "sys_plans"},
	}
}
