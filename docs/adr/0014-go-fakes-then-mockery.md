# Go tests fake dependencies by hand, and mockery generates mocks when needed

A dependency is a small interface declared where it's used, and a test passes a hand-written type that satisfies it. Go interfaces are satisfied implicitly, so a fake is a few lines and needs no tool. When an interface is large or a test must check calls, mockery generates testify mocks.

Considered: `go.uber.org/mock`, the other common generator. It brings its own matchers and controller, where mockery reuses testify, which tests already use.
