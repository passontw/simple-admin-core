// Package blacklist 以 Redis 記錄已登出的 JWT，鍵格式與 web-api 相同。
package blacklist

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/redis/go-redis/v9"
	"github.com/suyuan32/simple-admin-common/config"
)

const revokedValue = "1"

// Store 記錄與查詢已失效的 token。
type Store interface {
	// IsRevoked 回傳 token 是否已在黑名單。
	IsRevoked(ctx context.Context, token string) (bool, error)
	// Revoke 將 token 加入黑名單，ttl 為 token 剩餘有效期。
	Revoke(ctx context.Context, token string, ttl time.Duration) error
}

// RedisStore 是以 Redis 實作的 Store。
type RedisStore struct {
	client redis.UniversalClient
}

// NewRedisStore 建立 RedisStore。
func NewRedisStore(client redis.UniversalClient) *RedisStore {
	return &RedisStore{client: client}
}

// IsRevoked 讀取 config.RedisTokenPrefix + token，值為 "1" 即視為已失效。
func (s *RedisStore) IsRevoked(ctx context.Context, token string) (bool, error) {
	value, err := s.client.Get(ctx, config.RedisTokenPrefix+token).Result()
	if errors.Is(err, redis.Nil) {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	return value == revokedValue, nil
}

// Revoke 寫入 config.RedisTokenPrefix + token = "1"，TTL 為剩餘有效期；已過期（ttl <= 0）時不需記錄。
func (s *RedisStore) Revoke(ctx context.Context, token string, ttl time.Duration) error {
	if ttl <= 0 {
		return nil
	}

	return s.client.Set(ctx, config.RedisTokenPrefix+token, revokedValue, ttl).Err()
}

// RemainingTTL 由 JWT 的 exp 宣告（Unix 秒，float64 或 json.Number）計算剩餘有效期；無法解析時回傳 0。
func RemainingTTL(exp any, now time.Time) time.Duration {
	var seconds float64
	switch v := exp.(type) {
	case float64:
		seconds = v
	case json.Number:
		parsed, err := v.Float64()
		if err != nil {
			return 0
		}
		seconds = parsed
	case int64:
		seconds = float64(v)
	default:
		return 0
	}

	remaining := time.Unix(int64(seconds), 0).Sub(now)
	if remaining < 0 {
		return 0
	}

	return remaining
}
