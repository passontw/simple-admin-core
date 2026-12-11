// Package rpcauth 以兩端共用的權杖驗證 API 對 RPC 的呼叫。
//
// API 透過 UnaryClientInterceptor 把權杖放進 gRPC metadata，
// RPC 透過 UnaryServerInterceptor 與 StreamServerInterceptor 驗證，
// 所有方法（含 health 與 reflection）都必須帶正確權杖。
package rpcauth

import (
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"fmt"
	"os"
	"unicode/utf8"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"
)

const (
	// TokenEnvName 是 API 與 RPC 共用的權杖環境變數名稱。
	TokenEnvName = "RPC_AUTH_TOKEN"
	// MinTokenLength 是權杖的最短字元數。
	MinTokenLength = 32
	// MetadataKey 是攜帶權杖的 gRPC metadata 鍵。
	MetadataKey = "x-rpc-auth-token"
)

var errUnauthenticated = status.Error(codes.Unauthenticated, "unauthenticated")

// TokenFromEnv 讀取環境變數 RPC_AUTH_TOKEN，缺值或過短時回傳錯誤。錯誤訊息不含權杖內容。
func TokenFromEnv() (string, error) {
	token := os.Getenv(TokenEnvName)
	if err := ValidateToken(token); err != nil {
		return "", err
	}

	return token, nil
}

// ValidateToken 檢查權杖長度是否至少 MinTokenLength 個字元。錯誤訊息不含權杖內容。
func ValidateToken(token string) error {
	if utf8.RuneCountInString(token) < MinTokenLength {
		return fmt.Errorf("environment variable %s must be set to at least %d characters", TokenEnvName, MinTokenLength)
	}

	return nil
}

// UnaryClientInterceptor 在每次呼叫的 outgoing metadata 設定權杖，覆蓋任何既有的同名值。
func UnaryClientInterceptor(token string) grpc.UnaryClientInterceptor {
	return func(ctx context.Context, method string, req, reply any, cc *grpc.ClientConn,
		invoker grpc.UnaryInvoker, opts ...grpc.CallOption) error {
		return invoker(withToken(ctx, token), method, req, reply, cc, opts...)
	}
}

// UnaryServerInterceptor 拒絕未帶權杖或權杖不符的 unary 呼叫，回傳 codes.Unauthenticated。
func UnaryServerInterceptor(token string) grpc.UnaryServerInterceptor {
	expected := sha256.Sum256([]byte(token))

	return func(ctx context.Context, req any, _ *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (any, error) {
		if !hasValidToken(ctx, expected) {
			return nil, errUnauthenticated
		}

		return handler(ctx, req)
	}
}

// StreamServerInterceptor 拒絕未帶權杖或權杖不符的 stream 呼叫（health Watch、reflection 等），回傳 codes.Unauthenticated。
func StreamServerInterceptor(token string) grpc.StreamServerInterceptor {
	expected := sha256.Sum256([]byte(token))

	return func(srv any, stream grpc.ServerStream, _ *grpc.StreamServerInfo, handler grpc.StreamHandler) error {
		if !hasValidToken(stream.Context(), expected) {
			return errUnauthenticated
		}

		return handler(srv, stream)
	}
}

func withToken(ctx context.Context, token string) context.Context {
	md, ok := metadata.FromOutgoingContext(ctx)
	if !ok {
		md = metadata.MD{}
	}
	md.Set(MetadataKey, token)

	return metadata.NewOutgoingContext(ctx, md)
}

// hasValidToken 要求 metadata 中恰好一個權杖值，並以雜湊後的固定長度做 constant-time 比對，避免洩漏長度與內容。
func hasValidToken(ctx context.Context, expected [sha256.Size]byte) bool {
	md, ok := metadata.FromIncomingContext(ctx)
	if !ok {
		return false
	}

	values := md.Get(MetadataKey)
	if len(values) != 1 {
		return false
	}

	actual := sha256.Sum256([]byte(values[0]))
	return subtle.ConstantTimeCompare(actual[:], expected[:]) == 1
}
