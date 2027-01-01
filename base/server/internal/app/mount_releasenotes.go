package app

import "github.com/coollabsio/orbit/server/internal/releasenotes"

// The release notes: the editor for project managers, the what's-new button, and the public changelog
// (ORBIT_PUBLIC_CHANGELOG) at /changelog.
func init() {
	register(func(m *Mount) error {
		releasenotes.Register(m.Router, m.Auth, releasenotes.NewStore(m.DB, m.Config.PublicChangelogWorkspace),
			releasenotes.Options{Public: m.Config.PublicChangelog, BaseURL: m.Config.HTTP.PublicOrigin})
		return nil
	})
}
