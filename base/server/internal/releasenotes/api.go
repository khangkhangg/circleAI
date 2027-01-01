package releasenotes

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/coollabsio/orbit/server/internal/access"
	"github.com/coollabsio/orbit/server/internal/httpx"
	"github.com/coollabsio/orbit/server/internal/platform/id"
	"github.com/coollabsio/orbit/server/internal/platform/timestamp"
	"github.com/coollabsio/orbit/server/internal/session"
)

// Options are the server settings of the routes. Public is ORBIT_PUBLIC_CHANGELOG: when it is off, the public
// routes answer 404. BaseURL is the public origin, used for the links in the feeds.
type Options struct {
	Public  bool
	BaseURL string
}

type routes struct {
	auth  *session.Authenticator
	store *Store
	opts  Options
}

// Register adds the editor routes (project managers), the what's-new routes (signed in) and the public routes
// (no login: the page, one entry, the JSON list and the two feeds).
func Register(r *httpx.Router, auth *session.Authenticator, store *Store, opts Options) {
	h := &routes{auth: auth, store: store, opts: opts}
	const notes = "/api/projects/{id}/release-notes"
	r.HandleUndocumented("GET "+notes, h.list)
	r.HandleUndocumented("POST "+notes, h.create)
	r.HandleUndocumented("PATCH "+notes+"/{noteId}", h.update)
	r.HandleUndocumented("POST "+notes+"/{noteId}/publish", h.publish(true))
	r.HandleUndocumented("POST "+notes+"/{noteId}/unpublish", h.publish(false))
	r.HandleUndocumented("GET /api/me/whats-new", h.whatsNew)
	r.HandleUndocumented("POST /api/me/whats-new/seen", h.markSeen)
	r.HandleUndocumented("GET /api/public/changelog", h.publicJSON)
	r.HandleHTTP("GET /changelog", h.page(func(h *routes, w http.ResponseWriter, req *http.Request, lang string) ([]byte, string, error) {
		entries, err := h.store.ListPublished(req.Context(), lang, 50, 0)
		return RenderPage(entries, h.pageOpts(lang)), "text/html; charset=utf-8", err
	}), true)
	r.HandleHTTP("GET /changelog/feed.xml", h.page(func(h *routes, w http.ResponseWriter, req *http.Request, lang string) ([]byte, string, error) {
		entries, err := h.store.ListPublished(req.Context(), lang, 50, 0)
		return RenderAtom(entries, h.opts.BaseURL), "application/atom+xml; charset=utf-8", err
	}), true)
	r.HandleHTTP("GET /changelog/feed.json", h.page(func(h *routes, w http.ResponseWriter, req *http.Request, lang string) ([]byte, string, error) {
		entries, err := h.store.ListPublished(req.Context(), lang, 50, 0)
		return RenderJSONFeed(entries, h.opts.BaseURL), "application/feed+json; charset=utf-8", err
	}), true)
	r.HandleHTTP("GET /changelog/{slug}", h.page(func(h *routes, w http.ResponseWriter, req *http.Request, lang string) ([]byte, string, error) {
		entry, err := h.store.GetPublished(req.Context(), req.PathValue("slug"), lang)
		if err != nil {
			return nil, "", err
		}
		return RenderEntry(*entry, h.pageOpts(lang)), "text/html; charset=utf-8", nil
	}), true)
}

func (h *routes) pageOpts(lang string) PageOptions {
	return PageOptions{Lang: lang, BaseURL: h.opts.BaseURL, MeURL: "/api/v1/auth/me"}
}

func notFound() *httpx.Error {
	return httpx.NewError(http.StatusNotFound, "release_note_not_found", "Release note not found", "The release note was not found.")
}

// problem maps a store or access error to its response.
func problem(err error) error {
	switch {
	case errors.Is(err, access.ErrNotFound), errors.Is(err, ErrNotFound):
		return notFound()
	case errors.Is(err, access.ErrForbidden):
		return httpx.NewError(http.StatusForbidden, "release_note_forbidden", "Not allowed",
			"Only project managers can change release notes.")
	case errors.Is(err, ErrSlugTaken):
		return httpx.NewError(http.StatusConflict, "release_note_slug_taken", "Address taken",
			"Another release note already uses this version.")
	case errors.Is(err, ErrIncomplete):
		return httpx.NewError(http.StatusUnprocessableEntity, "release_note_incomplete", "Not ready to publish",
			"A release note needs a title and at least one line to be published.")
	}
	return httpx.Internal(err)
}

// scope is the signed-in manager of the project in the path (401 first, then 404 for outsiders, 403 for members).
func (h *routes) scope(c *httpx.Ctx) (workspaceID, projectID, actorID id.ID, err error) {
	s, err := h.auth.Require(c)
	if err != nil {
		return id.ID{}, id.ID{}, id.ID{}, err
	}
	projectID, err = httpx.ParseID(c.Path("id"), notFound())
	if err != nil {
		return id.ID{}, id.ID{}, id.ID{}, err
	}
	workspaceID, err = h.store.Authorize(c.Context(), projectID, s.User.ID)
	if err != nil {
		return id.ID{}, id.ID{}, id.ID{}, problem(err)
	}
	return workspaceID, projectID, s.User.ID, nil
}

type itemBody struct {
	Kind   string `json:"kind"`
	TextEN string `json:"text_en" default:""`
	TextVI string `json:"text_vi" default:""`
}

type createBody struct {
	ReleaseID *string    `json:"release_id"`
	Version   string     `json:"version"`
	TitleEN   string     `json:"title_en" default:""`
	TitleVI   string     `json:"title_vi" default:""`
	SummaryEN string     `json:"summary_en" default:""`
	SummaryVI string     `json:"summary_vi" default:""`
	Items     []itemBody `json:"items" default:""`
}

type patchBody struct {
	TitleEN    *string     `json:"title_en" default:""`
	TitleVI    *string     `json:"title_vi" default:""`
	SummaryEN  *string     `json:"summary_en" default:""`
	SummaryVI  *string     `json:"summary_vi" default:""`
	ImageURL   *string     `json:"image_url"`
	ImageAltEN *string     `json:"image_alt_en"`
	ImageAltVI *string     `json:"image_alt_vi"`
	Items      *[]itemBody `json:"items"`
}

func items(in []itemBody) ([]NewItem, error) {
	if len(in) > MaxItems {
		return nil, httpx.Validation("items")
	}
	out := make([]NewItem, 0, len(in))
	for _, item := range in {
		if !Kinds[item.Kind] {
			return nil, httpx.Validation("kind")
		}
		en, err := httpx.Text(item.TextEN, 400, 1600, "text_en")
		if err != nil {
			return nil, err
		}
		vi, err := httpx.Bounded(item.TextVI, 400, 1600, "text_vi")
		if err != nil {
			return nil, err
		}
		out = append(out, NewItem{Kind: item.Kind, TextEN: en, TextVI: vi})
	}
	return out, nil
}

// optional is a checked edit field: nil stays nil.
func optional(value *string, maxChars int, field string) (*string, error) {
	if value == nil {
		return nil, nil
	}
	text, err := httpx.Bounded(*value, maxChars, maxChars*4, field)
	return &text, err
}

func (h *routes) list(c *httpx.Ctx) error {
	_, projectID, _, err := h.scope(c)
	if err != nil {
		return err
	}
	notes, err := h.store.ListNotes(c.Context(), projectID)
	if err != nil {
		return problem(err)
	}
	return c.OK(map[string]any{"items": notes})
}

func (h *routes) create(c *httpx.Ctx) error {
	workspaceID, projectID, actorID, err := h.scope(c)
	if err != nil {
		return err
	}
	var body createBody
	if err := c.DecodeJSON(&body); err != nil {
		return err
	}
	version, err := httpx.Text(body.Version, 40, 160, "version")
	if err != nil {
		return err
	}
	if Slug(version) == "" {
		return httpx.Validation("version")
	}
	note := NewNote{ReleaseID: body.ReleaseID, Version: version}
	if note.TitleEN, err = httpx.Text(body.TitleEN, 160, 640, "title_en"); err != nil {
		return err
	}
	if note.TitleVI, err = httpx.Bounded(body.TitleVI, 160, 640, "title_vi"); err != nil {
		return err
	}
	if note.SummaryEN, err = httpx.Bounded(body.SummaryEN, 600, 2400, "summary_en"); err != nil {
		return err
	}
	if note.SummaryVI, err = httpx.Bounded(body.SummaryVI, 600, 2400, "summary_vi"); err != nil {
		return err
	}
	if note.Items, err = items(body.Items); err != nil {
		return err
	}
	created, err := h.store.Create(c.Context(), workspaceID, projectID, actorID, note, c.RequestID(), timestamp.Now())
	if err != nil {
		return problem(err)
	}
	return c.Created(created)
}

func (h *routes) update(c *httpx.Ctx) error {
	workspaceID, projectID, _, err := h.scope(c)
	if err != nil {
		return err
	}
	var body patchBody
	if err := c.DecodeJSON(&body); err != nil {
		return err
	}
	noteID, err := httpx.ParseID(c.Path("noteId"), notFound())
	if err != nil {
		return err
	}
	var p Patch
	if p.TitleEN, err = optional(body.TitleEN, 160, "title_en"); err != nil {
		return err
	}
	if p.TitleEN != nil && *p.TitleEN == "" {
		return httpx.Validation("title_en")
	}
	if p.TitleVI, err = optional(body.TitleVI, 160, "title_vi"); err != nil {
		return err
	}
	if p.SummaryEN, err = optional(body.SummaryEN, 600, "summary_en"); err != nil {
		return err
	}
	if p.SummaryVI, err = optional(body.SummaryVI, 600, "summary_vi"); err != nil {
		return err
	}
	if p.ImageAltEN, err = optional(body.ImageAltEN, 240, "image_alt_en"); err != nil {
		return err
	}
	if p.ImageAltVI, err = optional(body.ImageAltVI, 240, "image_alt_vi"); err != nil {
		return err
	}
	if p.ImageURL, err = optional(body.ImageURL, 2048, "image_url"); err != nil {
		return err
	}
	if u := p.ImageURL; u != nil && *u != "" && !strings.HasPrefix(*u, "https://") && !strings.HasPrefix(*u, "/changelog/img/") {
		return httpx.Validation("image_url")
	}
	if body.Items != nil {
		list, err := items(*body.Items)
		if err != nil {
			return err
		}
		p.Items = &list
	}
	note, err := h.store.Update(c.Context(), workspaceID, projectID, noteID, p, timestamp.Now())
	if err != nil {
		return problem(err)
	}
	return c.OK(note)
}

func (h *routes) publish(publish bool) httpx.Handler {
	return func(c *httpx.Ctx) error {
		workspaceID, projectID, actorID, err := h.scope(c)
		if err != nil {
			return err
		}
		noteID, err := httpx.ParseID(c.Path("noteId"), notFound())
		if err != nil {
			return err
		}
		note, err := h.store.SetPublished(c.Context(), workspaceID, projectID, noteID, actorID, publish, c.RequestID(), timestamp.Now())
		if err != nil {
			return problem(err)
		}
		return c.OK(note)
	}
}

func lang(value string) string {
	if value == "vi" {
		return "vi"
	}
	return "en"
}

func number(value string, fallback, most int) int {
	n, err := strconv.Atoi(value)
	if err != nil || n < 0 {
		return fallback
	}
	return min(n, most)
}

func (h *routes) whatsNew(c *httpx.Ctx) error {
	s, err := h.auth.Require(c)
	if err != nil {
		return err
	}
	result, err := h.store.WhatsNew(c.Context(), s.User.ID, lang(c.R.URL.Query().Get("lang")))
	if err != nil {
		return problem(err)
	}
	return c.OK(result)
}

func (h *routes) markSeen(c *httpx.Ctx) error {
	s, err := h.auth.Require(c)
	if err != nil {
		return err
	}
	if err := h.store.MarkSeen(c.Context(), s.User.ID, timestamp.Now()); err != nil {
		return problem(err)
	}
	return c.NoContent()
}

func (h *routes) publicJSON(c *httpx.Ctx) error {
	if !h.opts.Public {
		return notFound()
	}
	q := c.R.URL.Query()
	entries, err := h.store.ListPublished(c.Context(), lang(q.Get("lang")), number(q.Get("limit"), 20, 50), number(q.Get("offset"), 0, 10000))
	if err != nil {
		return problem(err)
	}
	c.W.Header().Set("Cache-Control", "public, max-age=60")
	return c.OK(map[string]any{"items": entries})
}

// page serves a public document from render: the body, its content type or an error.
func (h *routes) page(render func(h *routes, w http.ResponseWriter, req *http.Request, lang string) ([]byte, string, error)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		if !h.opts.Public {
			http.NotFound(w, req)
			return
		}
		body, contentType, err := render(h, w, req, lang(req.URL.Query().Get("lang")))
		if errors.Is(err, ErrNotFound) {
			http.NotFound(w, req)
			return
		}
		if err != nil {
			http.Error(w, "Something went wrong.", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", contentType)
		w.Header().Set("Cache-Control", "public, max-age=60")
		_, _ = w.Write(body)
	})
}
