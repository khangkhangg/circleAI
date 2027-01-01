package releasenotes

import (
	"encoding/json"
	"encoding/xml"
	"reflect"
	"strings"
	"testing"
	"time"
)

func sample() []PublicEntry {
	return []PublicEntry{
		{
			Slug: "v1-4", Version: "v1.4", PublishedAt: time.Date(2026, 12, 18, 0, 0, 0, 0, time.UTC),
			Title: "Meeting notes that turn into tasks", Summary: "Record a meeting and accept the tasks.",
			Image: &PublicImage{URL: "/img/a.png", Alt: "Proposed tasks"},
			Items: []PublicItem{{Kind: "new", Text: "Accept or decline each task."}, {Kind: "fixed", Text: "Comments keep line breaks."}},
			Lang:  "en",
		},
		{
			Slug: "v1-3", Version: "v1.3", PublishedAt: time.Date(2026, 12, 4, 0, 0, 0, 0, time.UTC),
			Title: "Saved views", Items: []PublicItem{{Kind: "improved", Text: "Calmer header."}}, Lang: "en", Fallback: true,
		},
	}
}

var opts = PageOptions{Lang: "en", BaseURL: "https://app.example.com", MeURL: "/api/v1/auth/me"}

func TestRenderPageShowsEntriesFiltersAndSignIn(t *testing.T) {
	page := string(RenderPage(sample(), opts))
	for _, want := range []string{
		"Meeting notes that turn into tasks", `href="/login?next=/changelog"`, "Create account",
		`data-me="/api/v1/auth/me"`, `href="/changelog/v1-4"`, `href="/changelog/feed.xml"`, `rel="canonical" href="https://app.example.com/changelog"`,
		`property="og:title"`, `name="description"`, `data-kind="fixed"`, "Tiếng Việt", `aria-pressed="true"`,
	} {
		if !strings.Contains(page, want) {
			t.Errorf("page lacks %q", want)
		}
	}
	if strings.Count(page, `class="chip`) < 3 {
		t.Error("each item shows a kind chip")
	}
}

func TestRenderPageEscapesHostileText(t *testing.T) {
	e := sample()[:1]
	e[0].Title = `<script>alert(1)</script>`
	e[0].Items = []PublicItem{{Kind: "new", Text: `<img src=x onerror=alert(1)>`}}
	e[0].Image.Alt = `"><svg onload=x>`
	for _, page := range []string{string(RenderPage(e, opts)), string(RenderEntry(e[0], opts))} {
		for _, bad := range []string{"<script>alert", "<img src=x", "<svg onload"} {
			if strings.Contains(page, bad) {
				t.Errorf("unescaped %q", bad)
			}
		}
	}
}

func TestRenderPageVietnameseAndFallbackChip(t *testing.T) {
	o := opts
	o.Lang = "vi"
	page := string(RenderPage(sample(), o))
	if !strings.Contains(page, `lang="vi"`) || !strings.Contains(page, "Đăng nhập") {
		t.Error("the page chrome follows the language")
	}
	if !strings.Contains(page, "Chưa có bản tiếng Việt") {
		t.Error("an entry with no Vietnamese text shows the fallback chip")
	}
	if strings.Contains(string(RenderPage(sample(), opts)), "Chưa có bản") {
		t.Error("no fallback chip in English")
	}
}

func TestRenderEntryIsItsOwnPermalink(t *testing.T) {
	page := string(RenderEntry(sample()[0], opts))
	if !strings.Contains(page, `rel="canonical" href="https://app.example.com/changelog/v1-4"`) || !strings.Contains(page, `og:image`) {
		t.Error("the entry page has its own canonical link and image")
	}
}

func TestFeedsAreValid(t *testing.T) {
	var atom struct {
		Title   string `xml:"title"`
		Entries []struct {
			ID   string `xml:"id"`
			Link struct {
				Href string `xml:"href,attr"`
			} `xml:"link"`
		} `xml:"entry"`
	}
	if err := xml.Unmarshal(RenderAtom(sample(), "https://app.example.com"), &atom); err != nil {
		t.Fatal(err)
	}
	if len(atom.Entries) != 2 || atom.Entries[0].Link.Href != "https://app.example.com/changelog/v1-4" {
		t.Errorf("atom entries: %+v", atom.Entries)
	}
	var feed struct {
		Version string `json:"version"`
		Items   []struct {
			ID  string `json:"id"`
			URL string `json:"url"`
		} `json:"items"`
	}
	if err := json.Unmarshal(RenderJSONFeed(sample(), "https://app.example.com"), &feed); err != nil {
		t.Fatal(err)
	}
	if !strings.HasPrefix(feed.Version, "https://jsonfeed.org/version/") || len(feed.Items) != 2 || feed.Items[1].URL != "https://app.example.com/changelog/v1-3" {
		t.Errorf("json feed: %+v", feed)
	}
}

func TestPublicEntryHoldsNoPrivateField(t *testing.T) {
	allowed := map[string]bool{"Slug": true, "Version": true, "PublishedAt": true, "UpdatedAt": true, "Title": true, "Summary": true, "Image": true, "Items": true, "Lang": true, "Fallback": true}
	typ := reflect.TypeOf(PublicEntry{})
	for i := 0; i < typ.NumField(); i++ {
		if !allowed[typ.Field(i).Name] {
			t.Errorf("PublicEntry field %s is not in the public contract", typ.Field(i).Name)
		}
	}
}
