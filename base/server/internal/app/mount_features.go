package app

import "github.com/coollabsio/orbit/server/internal/features"

func init() {
	register(func(m *Mount) error {
		m.Wrap(features.Guard(m.DB))
		return nil
	})
}
