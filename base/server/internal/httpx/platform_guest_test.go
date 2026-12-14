package httpx

import (
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/coollabsio/orbit/server/internal/platform/config"
)

func TestGuestLinkStaysOutOfTheLog(t *testing.T) {
	var log strings.Builder
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&log, &slog.HandlerOptions{Level: slog.LevelDebug})))
	t.Cleanup(func() { slog.SetDefault(previous) })
	handler := Platform(PlatformOptions{PublicOrigin: testOrigin, RateLimits: config.Default().RateLimits, SessionCookie: "session"},
		http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusInternalServerError) }))
	serve(t, handler, httptest.NewRequest("GET", "/guest/secretkey", nil))
	if strings.Contains(log.String(), "secretkey") || !strings.Contains(log.String(), "path=/guest/-") {
		t.Fatalf("log: %s", log.String())
	}
}
