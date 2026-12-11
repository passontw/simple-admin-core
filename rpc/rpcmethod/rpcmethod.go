// Package rpcmethod 提供 gRPC 服務方法名稱的工具。
package rpcmethod

import "google.golang.org/grpc"

// FullNames 回傳服務所有 unary 與 stream 方法的完整名稱，格式為 "/<ServiceName>/<MethodName>"，
// 與 grpc.UnaryServerInfo.FullMethod 及 client interceptor 收到的 method 相同。
func FullNames(desc *grpc.ServiceDesc) []string {
	names := make([]string, 0, len(desc.Methods)+len(desc.Streams))
	for _, method := range desc.Methods {
		names = append(names, fullName(desc.ServiceName, method.MethodName))
	}
	for _, stream := range desc.Streams {
		names = append(names, fullName(desc.ServiceName, stream.StreamName))
	}

	return names
}

func fullName(serviceName, methodName string) string {
	return "/" + serviceName + "/" + methodName
}
