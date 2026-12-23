package middleware

import (
	"testing"
	"time"
)

func TestRateLimiterAllowAndReset(t *testing.T) {
	rl := NewRateLimiter(3, time.Minute)
	base := time.Date(2026, 12, 23, 10, 0, 0, 0, time.UTC)
	rl.nowFunc = func() time.Time { return base }

	for i := 0; i < 3; i++ {
		if !rl.Allow("127.0.0.1") {
			t.Fatalf("expected request %d to be allowed", i+1)
		}
	}
	if rl.Allow("127.0.0.1") {
		t.Fatal("expected 4th request to be blocked by rate limiter")
	}
	if !rl.Allow("192.168.1.10") {
		t.Fatal("expected different IP to be allowed")
	}

	// Advance past window
	base = base.Add(61 * time.Second)
	if !rl.Allow("127.0.0.1") {
		t.Fatal("expected request after window reset to be allowed")
	}
}
