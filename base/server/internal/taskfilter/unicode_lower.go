package taskfilter

import (
	"database/sql/driver"

	"modernc.org/sqlite"

	"github.com/coollabsio/orbit/server/internal/platform/db"
)

// SQLite's own lower() folds ASCII only, so "Đ" never matched "đ". Postgres needs no help.
func init() {
	sqlite.MustRegisterDeterministicScalarFunction("unicode_lower", 1,
		func(_ *sqlite.FunctionContext, args []driver.Value) (driver.Value, error) {
			if text, ok := args[0].(string); ok {
				return rustLowercase(text), nil
			}
			return args[0], nil
		})
}

// lowerCall opens the SQL call that lower-cases every letter.
func lowerCall(backend db.Backend) string {
	if backend == db.Postgres {
		return "LOWER("
	}
	return "unicode_lower("
}
