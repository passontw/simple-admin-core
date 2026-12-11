package rpcauth

import (
	"context"
	"net"
	"strings"
	"testing"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/health"
	"google.golang.org/grpc/health/grpc_health_v1"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"
	"google.golang.org/grpc/test/bufconn"
)

const (
	testToken  = "0123456789abcdef0123456789abcdef"
	wrongToken = "fedcba9876543210fedcba9876543210"
)

func TestValidateTokenRejectsShortToken(t *testing.T) {
	for _, token := range []string{"", strings.Repeat("a", MinTokenLength-1)} {
		err := ValidateToken(token)
		if err == nil {
			t.Fatalf("token of length %d: want error, got nil", len(token))
		}
		if token != "" && strings.Contains(err.Error(), token) {
			t.Fatalf("error message must not contain the token")
		}
	}
}

func TestValidateTokenAcceptsMinimumLength(t *testing.T) {
	if err := ValidateToken(strings.Repeat("a", MinTokenLength)); err != nil {
		t.Fatalf("want nil, got %v", err)
	}
}

func TestTokenFromEnv(t *testing.T) {
	t.Setenv(TokenEnvName, "")
	if _, err := TokenFromEnv(); err == nil {
		t.Fatal("missing env: want error, got nil")
	}

	t.Setenv(TokenEnvName, testToken)
	token, err := TokenFromEnv()
	if err != nil || token != testToken {
		t.Fatalf("want token without error, got err=%v", err)
	}
}

func TestUnaryServerInterceptor(t *testing.T) {
	tests := []struct {
		name     string
		ctx      context.Context
		wantCall bool
	}{
		{name: "no metadata", ctx: context.Background()},
		{name: "missing key", ctx: incomingContext("other", testToken)},
		{name: "wrong token", ctx: incomingContext(MetadataKey, wrongToken)},
		{name: "short prefix of token", ctx: incomingContext(MetadataKey, testToken[:10])},
		{name: "duplicated token", ctx: incomingContext(MetadataKey, testToken, MetadataKey, testToken)},
		{name: "valid token", ctx: incomingContext(MetadataKey, testToken), wantCall: true},
	}

	interceptor := UnaryServerInterceptor(testToken)
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			called := false
			handler := func(context.Context, any) (any, error) {
				called = true
				return "ok", nil
			}

			_, err := interceptor(tt.ctx, nil, &grpc.UnaryServerInfo{FullMethod: "/core.Core/GetUserList"}, handler)

			if called != tt.wantCall {
				t.Fatalf("handler called = %v, want %v", called, tt.wantCall)
			}
			if !tt.wantCall && status.Code(err) != codes.Unauthenticated {
				t.Fatalf("code = %s, want %s", status.Code(err), codes.Unauthenticated)
			}
			if tt.wantCall && err != nil {
				t.Fatalf("want nil error, got %v", err)
			}
		})
	}
}

// 以真實 gRPC 連線驗證 client 與 server interceptor 搭配，涵蓋 unary（Health/Check）與 stream（Health/Watch）。
func TestInterceptorsOverGrpc(t *testing.T) {
	conn := newHealthServer(t)

	tests := []struct {
		name     string
		dialOpts []grpc.DialOption
		ctx      context.Context
		wantCode codes.Code
	}{
		{name: "no token", ctx: context.Background(), wantCode: codes.Unauthenticated},
		{
			name:     "wrong token",
			dialOpts: []grpc.DialOption{grpc.WithUnaryInterceptor(UnaryClientInterceptor(wrongToken))},
			ctx:      context.Background(),
			wantCode: codes.Unauthenticated,
		},
		{
			name:     "valid token",
			dialOpts: []grpc.DialOption{grpc.WithUnaryInterceptor(UnaryClientInterceptor(testToken))},
			ctx:      context.Background(),
			wantCode: codes.OK,
		},
		{
			name:     "client overrides caller supplied token",
			dialOpts: []grpc.DialOption{grpc.WithUnaryInterceptor(UnaryClientInterceptor(testToken))},
			ctx:      metadata.AppendToOutgoingContext(context.Background(), MetadataKey, wrongToken),
			wantCode: codes.OK,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			client := grpc_health_v1.NewHealthClient(conn(t, tt.dialOpts...))
			_, err := client.Check(tt.ctx, &grpc_health_v1.HealthCheckRequest{})
			if got := status.Code(err); got != tt.wantCode {
				t.Fatalf("code = %s, want %s", got, tt.wantCode)
			}
		})
	}

	t.Run("stream without token", func(t *testing.T) {
		client := grpc_health_v1.NewHealthClient(conn(t))
		stream, err := client.Watch(context.Background(), &grpc_health_v1.HealthCheckRequest{})
		if err == nil {
			_, err = stream.Recv()
		}
		if got := status.Code(err); got != codes.Unauthenticated {
			t.Fatalf("code = %s, want %s", got, codes.Unauthenticated)
		}
	})

	t.Run("stream with token", func(t *testing.T) {
		client := grpc_health_v1.NewHealthClient(conn(t))
		ctx := metadata.AppendToOutgoingContext(context.Background(), MetadataKey, testToken)
		stream, err := client.Watch(ctx, &grpc_health_v1.HealthCheckRequest{})
		if err == nil {
			_, err = stream.Recv()
		}
		if err != nil {
			t.Fatalf("want nil error, got %v", err)
		}
	})
}

func incomingContext(kv ...string) context.Context {
	return metadata.NewIncomingContext(context.Background(), metadata.Pairs(kv...))
}

// newHealthServer 啟動掛上驗證 interceptor 的 health 服務，回傳建立連線的函式。
func newHealthServer(t *testing.T) func(*testing.T, ...grpc.DialOption) *grpc.ClientConn {
	t.Helper()

	listener := bufconn.Listen(1024 * 1024)
	server := grpc.NewServer(
		grpc.ChainUnaryInterceptor(UnaryServerInterceptor(testToken)),
		grpc.ChainStreamInterceptor(StreamServerInterceptor(testToken)),
	)
	grpc_health_v1.RegisterHealthServer(server, health.NewServer())
	go func() { _ = server.Serve(listener) }()
	t.Cleanup(server.Stop)

	return func(t *testing.T, opts ...grpc.DialOption) *grpc.ClientConn {
		t.Helper()

		opts = append(opts,
			grpc.WithTransportCredentials(insecure.NewCredentials()),
			grpc.WithContextDialer(func(ctx context.Context, _ string) (net.Conn, error) {
				return listener.DialContext(ctx)
			}),
		)
		conn, err := grpc.NewClient("passthrough:///bufnet", opts...)
		if err != nil {
			t.Fatalf("dial: %v", err)
		}
		t.Cleanup(func() { _ = conn.Close() })

		return conn
	}
}
