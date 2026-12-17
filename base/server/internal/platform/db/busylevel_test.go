package db

import (
	"context"
	"errors"
	"log/slog"
	"testing"
)

// A best-effort write that finds the database busy is skipped quietly; any other failure still warns.
func TestBusyLevelIsDebugOnlyForABusyDatabase(t *testing.T) {
	if got := BusyLevel(ErrPoolTimeout); got != slog.LevelDebug {
		t.Fatalf("busy database level = %v, want debug", got)
	}
	if got := BusyLevel(context.DeadlineExceeded); got != slog.LevelDebug {
		t.Fatalf("timed out level = %v, want debug", got)
	}
	if got := BusyLevel(errors.New("disk I/O error")); got != slog.LevelWarn {
		t.Fatalf("other error level = %v, want warn", got)
	}
}
