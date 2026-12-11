package rpcmethod

import (
	"slices"
	"testing"

	"google.golang.org/grpc"

	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

func TestFullNamesIncludesMethodsAndStreams(t *testing.T) {
	desc := &grpc.ServiceDesc{
		ServiceName: "pkg.Svc",
		Methods:     []grpc.MethodDesc{{MethodName: "Get"}},
		Streams:     []grpc.StreamDesc{{StreamName: "Watch"}},
	}

	got := FullNames(desc)

	want := []string{"/pkg.Svc/Get", "/pkg.Svc/Watch"}
	if !slices.Equal(got, want) {
		t.Fatalf("got %v, want %v", got, want)
	}
}

func TestFullNamesCoversCoreService(t *testing.T) {
	got := FullNames(&core.Core_ServiceDesc)

	if len(got) != len(core.Core_ServiceDesc.Methods)+len(core.Core_ServiceDesc.Streams) {
		t.Fatalf("got %d names, want one per method", len(got))
	}
	for _, method := range []string{core.Core_CreateUser_FullMethodName, core.Core_UpdateUser_FullMethodName} {
		if !slices.Contains(got, method) {
			t.Fatalf("missing %s", method)
		}
	}
}
