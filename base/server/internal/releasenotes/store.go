// Package releasenotes is the public changelog: release notes that a project manager writes, edits and
// publishes, and that anyone can read at /changelog without a login. The public reads only the note rows,
// never tasks or projects, so nothing private can leak through them.
package releasenotes

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/coollabsio/orbit/server/internal/access"
	"github.com/coollabsio/orbit/server/internal/audit"
	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/platform/id"
	"github.com/coollabsio/orbit/server/internal/platform/timestamp"
)

// MaxItems is the most lines one note has.
const MaxItems = 40

// Note statuses. Only published notes reach the public.
const (
	StatusDraft     = "draft"
	StatusPublished = "published"
)

var (
	ErrNotFound   = errors.New("release note was not found")
	ErrSlugTaken  = errors.New("another release note has this address")
	ErrIncomplete = errors.New("a release note needs a title and one line to be published")
)

// Kinds are the tags of a line.
var Kinds = map[string]bool{"new": true, "improved": true, "fixed": true, "security": true}

// Image is the picture of a public entry.
type Image struct {
	URL string `json:"url"`
	Alt string `json:"alt"`
}

// Item is one line in the editor.
type Item struct {
	ID        id.ID  `json:"id"`
	Kind      string `json:"kind"`
	TextEN    string `json:"text_en"`
	TextVI    string `json:"text_vi"`
	AIDrafted bool   `json:"ai_drafted"`
}

// NoteImage is the picture of a note in the editor.
type NoteImage struct {
	URL   string `json:"url"`
	AltEN string `json:"alt_en"`
	AltVI string `json:"alt_vi"`
}

// Note is a release note in the editor.
type Note struct {
	ID          id.ID             `json:"id"`
	ReleaseID   *string           `json:"release_id"`
	Slug        string            `json:"slug"`
	Version     string            `json:"version"`
	Status      string            `json:"status"`
	TitleEN     string            `json:"title_en"`
	TitleVI     string            `json:"title_vi"`
	SummaryEN   string            `json:"summary_en"`
	SummaryVI   string            `json:"summary_vi"`
	Items       []Item            `json:"items"`
	Image       *NoteImage        `json:"image"`
	PublishedAt *timestamp.Millis `json:"published_at"`
	UpdatedAt   timestamp.Millis  `json:"updated_at"`
	MissingVI   bool              `json:"missing_vi"`
}

// NewItem is a line of a new note or of an edit.
type NewItem struct {
	Kind   string
	TextEN string
	TextVI string
}

// NewNote is a new draft.
type NewNote struct {
	ReleaseID *string
	Version   string
	TitleEN   string
	TitleVI   string
	SummaryEN string
	SummaryVI string
	Items     []NewItem
}

// Patch is an edit: nil leaves a field as it is, and an empty ImageURL removes the picture. Items, when set,
// replace all lines.
type Patch struct {
	TitleEN    *string
	TitleVI    *string
	SummaryEN  *string
	SummaryVI  *string
	ImageURL   *string
	ImageAltEN *string
	ImageAltVI *string
	Items      *[]NewItem
}

// WhatsNewEntry is a public entry with whether the person has seen it.
type WhatsNewEntry struct {
	PublicEntry
	Seen bool `json:"seen"`
}

// WhatsNew is what the in-app button shows.
type WhatsNew struct {
	Unread  int             `json:"unread"`
	Entries []WhatsNewEntry `json:"entries"`
}

// Store reads and writes release notes. publicWorkspace is the one workspace whose published notes are public;
// without it the public list is empty.
type Store struct {
	db              *db.Database
	publicWorkspace string
}

func NewStore(database *db.Database, publicWorkspace string) *Store {
	return &Store{db: database, publicWorkspace: publicWorkspace}
}

// Slug turns a version such as "v1.4" into its address "v1-4"; it is empty when nothing is left.
func Slug(version string) string {
	var out strings.Builder
	dash := false
	for _, r := range strings.ToLower(version) {
		if r >= 'a' && r <= 'z' || r >= '0' && r <= '9' {
			if dash && out.Len() > 0 {
				out.WriteByte('-')
			}
			dash = false
			out.WriteRune(r)
		} else {
			dash = true
		}
	}
	return out.String()
}

// Authorize returns the workspace of the project when the user manages it: outsiders get ErrNotFound and
// members who cannot manage it get access.ErrForbidden.
func (s *Store) Authorize(ctx context.Context, projectID, userID id.ID) (id.ID, error) {
	var workspaceID id.ID
	err := s.db.Pool().QueryRowContext(ctx, "SELECT workspace_id FROM projects WHERE id = $1 AND deleted_at IS NULL",
		projectID).Scan(&workspaceID)
	if errors.Is(err, sql.ErrNoRows) {
		return id.ID{}, access.ErrNotFound
	}
	if err != nil {
		return id.ID{}, err
	}
	if _, err := access.RequireManager(ctx, s.db.Pool(), workspaceID, projectID, userID); err != nil {
		return id.ID{}, err
	}
	return workspaceID, nil
}

const noteColumns = "id, release_id, slug, version, status, title_en, title_vi, summary_en, summary_vi, " +
	"image_url, image_alt_en, image_alt_vi, published_at, updated_at"

func (s *Store) load(ctx context.Context, q db.Querier, projectID, noteID id.ID) (Note, error) {
	rows, err := q.QueryContext(ctx, "SELECT "+noteColumns+" FROM release_notes WHERE id = $1 AND project_id = $2",
		noteID, projectID)
	if err != nil {
		return Note{}, err
	}
	notes, err := s.scanNotes(ctx, q, rows)
	if err != nil {
		return Note{}, err
	}
	if len(notes) == 0 {
		return Note{}, ErrNotFound
	}
	return notes[0], nil
}

// ListNotes are the notes of the project, newest first.
func (s *Store) ListNotes(ctx context.Context, projectID id.ID) ([]Note, error) {
	q := s.db.Pool()
	rows, err := q.QueryContext(ctx, "SELECT "+noteColumns+" FROM release_notes WHERE project_id = $1 "+
		"ORDER BY created_at DESC, id LIMIT 200", projectID)
	if err != nil {
		return nil, err
	}
	return s.scanNotes(ctx, q, rows)
}

func (s *Store) scanNotes(ctx context.Context, q db.Querier, rows *sql.Rows) ([]Note, error) {
	defer rows.Close()
	notes := []Note{}
	for rows.Next() {
		var n Note
		var release, imageURL sql.NullString
		var published sql.NullInt64
		var altEN, altVI string
		if err := rows.Scan(&n.ID, &release, &n.Slug, &n.Version, &n.Status, &n.TitleEN, &n.TitleVI, &n.SummaryEN,
			&n.SummaryVI, &imageURL, &altEN, &altVI, &published, &n.UpdatedAt); err != nil {
			return nil, err
		}
		if release.Valid {
			n.ReleaseID = &release.String
		}
		if imageURL.Valid && imageURL.String != "" {
			n.Image = &NoteImage{URL: imageURL.String, AltEN: altEN, AltVI: altVI}
		}
		if published.Valid {
			at := timestamp.FromMillis(published.Int64)
			n.PublishedAt = &at
		}
		notes = append(notes, n)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	for i := range notes {
		items, err := s.items(ctx, q, notes[i].ID)
		if err != nil {
			return nil, err
		}
		notes[i].Items = items
		notes[i].MissingVI = notes[i].TitleVI == ""
		for _, item := range items {
			if item.TextVI == "" {
				notes[i].MissingVI = true
			}
		}
	}
	return notes, nil
}

func (s *Store) items(ctx context.Context, q db.Querier, noteID id.ID) ([]Item, error) {
	rows, err := q.QueryContext(ctx, "SELECT id, kind, text_en, text_vi, ai_drafted FROM release_note_items "+
		"WHERE note_id = $1 ORDER BY position, id", noteID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []Item{}
	for rows.Next() {
		var item Item
		var ai db.Flag
		if err := rows.Scan(&item.ID, &item.Kind, &item.TextEN, &item.TextVI, &ai); err != nil {
			return nil, err
		}
		item.AIDrafted = bool(ai)
		items = append(items, item)
	}
	return items, rows.Err()
}

// Create adds a draft.
func (s *Store) Create(ctx context.Context, workspaceID, projectID, actorID id.ID, n NewNote, requestID string,
	now timestamp.Millis) (Note, error) {
	tx, err := s.db.WorkspaceTransaction(ctx, workspaceID.String())
	if err != nil {
		return Note{}, err
	}
	defer tx.Rollback()
	slug := Slug(n.Version)
	var taken db.Flag
	if err := tx.QueryRowContext(ctx, "SELECT EXISTS(SELECT 1 FROM release_notes WHERE slug = $1)", slug).Scan(&taken); err != nil {
		return Note{}, err
	}
	if taken {
		return Note{}, ErrSlugTaken
	}
	noteID := id.New()
	if _, err := tx.ExecContext(ctx, "INSERT INTO release_notes (id, workspace_id, project_id, release_id, slug, version, "+
		"title_en, title_vi, summary_en, summary_vi, status, created_at, updated_at) "+
		"VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'draft', $11, $12)",
		noteID, workspaceID, projectID, n.ReleaseID, slug, n.Version, n.TitleEN, n.TitleVI, n.SummaryEN, n.SummaryVI, now, now); err != nil {
		return Note{}, err
	}
	if err := insertItems(ctx, tx, noteID, n.Items); err != nil {
		return Note{}, err
	}
	if err := audit.RecordMutation(ctx, tx, workspaceID, actorID, "release_note.created", "release_note", noteID, requestID, now); err != nil {
		return Note{}, err
	}
	if err := tx.Commit(); err != nil {
		return Note{}, err
	}
	return s.load(ctx, s.db.Pool(), projectID, noteID)
}

func insertItems(ctx context.Context, tx *sql.Tx, noteID id.ID, items []NewItem) error {
	for i, item := range items {
		if _, err := tx.ExecContext(ctx, "INSERT INTO release_note_items (id, note_id, position, kind, text_en, text_vi) "+
			"VALUES ($1, $2, $3, $4, $5, $6)", id.New(), noteID, i, item.Kind, item.TextEN, item.TextVI); err != nil {
			return err
		}
	}
	return nil
}

// Update applies an edit. An edit to a published note shows as "Updated <date>" on the public page.
func (s *Store) Update(ctx context.Context, workspaceID, projectID, noteID id.ID, p Patch, now timestamp.Millis) (Note, error) {
	tx, err := s.db.WorkspaceTransaction(ctx, workspaceID.String())
	if err != nil {
		return Note{}, err
	}
	defer tx.Rollback()
	n, err := s.load(ctx, tx, projectID, noteID)
	if err != nil {
		return Note{}, err
	}
	set := func(dst *string, src *string) {
		if src != nil {
			*dst = *src
		}
	}
	set(&n.TitleEN, p.TitleEN)
	set(&n.TitleVI, p.TitleVI)
	set(&n.SummaryEN, p.SummaryEN)
	set(&n.SummaryVI, p.SummaryVI)
	var image NoteImage
	if n.Image != nil {
		image = *n.Image
	}
	set(&image.URL, p.ImageURL)
	set(&image.AltEN, p.ImageAltEN)
	set(&image.AltVI, p.ImageAltVI)
	var imageURL any
	if image.URL != "" {
		imageURL = image.URL
	}
	if _, err := tx.ExecContext(ctx, "UPDATE release_notes SET title_en = $1, title_vi = $2, summary_en = $3, summary_vi = $4, "+
		"image_url = $5, image_alt_en = $6, image_alt_vi = $7, updated_at = $8, "+
		"public_updated_at = CASE WHEN status = 'published' THEN $9 ELSE public_updated_at END WHERE id = $10",
		n.TitleEN, n.TitleVI, n.SummaryEN, n.SummaryVI, imageURL, image.AltEN, image.AltVI, now, now, noteID); err != nil {
		return Note{}, err
	}
	if p.Items != nil {
		if _, err := tx.ExecContext(ctx, "DELETE FROM release_note_items WHERE note_id = $1", noteID); err != nil {
			return Note{}, err
		}
		if err := insertItems(ctx, tx, noteID, *p.Items); err != nil {
			return Note{}, err
		}
	}
	if err := tx.Commit(); err != nil {
		return Note{}, err
	}
	return s.load(ctx, s.db.Pool(), projectID, noteID)
}

// SetPublished publishes a note or takes it back to a draft; repeating it changes nothing.
func (s *Store) SetPublished(ctx context.Context, workspaceID, projectID, noteID, actorID id.ID, publish bool,
	requestID string, now timestamp.Millis) (Note, error) {
	tx, err := s.db.WorkspaceTransaction(ctx, workspaceID.String())
	if err != nil {
		return Note{}, err
	}
	defer tx.Rollback()
	n, err := s.load(ctx, tx, projectID, noteID)
	if err != nil {
		return Note{}, err
	}
	if publish && n.Status != StatusPublished {
		if strings.TrimSpace(n.TitleEN) == "" || len(n.Items) == 0 {
			return Note{}, ErrIncomplete
		}
		if _, err := tx.ExecContext(ctx, "UPDATE release_notes SET status = 'published', published_by = $1, "+
			"published_at = COALESCE(published_at, $2), updated_at = $3 WHERE id = $4", actorID, now, now, noteID); err != nil {
			return Note{}, err
		}
		if err := audit.RecordMutation(ctx, tx, workspaceID, actorID, "release_note.published", "release_note", noteID, requestID, now); err != nil {
			return Note{}, err
		}
	}
	if !publish && n.Status == StatusPublished {
		if _, err := tx.ExecContext(ctx, "UPDATE release_notes SET status = 'draft', updated_at = $1 WHERE id = $2", now, noteID); err != nil {
			return Note{}, err
		}
		if err := audit.RecordMutation(ctx, tx, workspaceID, actorID, "release_note.unpublished", "release_note", noteID, requestID, now); err != nil {
			return Note{}, err
		}
	}
	if err := tx.Commit(); err != nil {
		return Note{}, err
	}
	return s.load(ctx, s.db.Pool(), projectID, noteID)
}

const publicColumns = "id, slug, version, title_en, title_vi, summary_en, summary_vi, image_url, image_alt_en, image_alt_vi, " +
	"published_at, public_updated_at"

// pick is the text in the language asked for; it falls back to English when the Vietnamese is empty.
func pick(lang, en, vi string) (text, used string, fallback bool) {
	if lang == "vi" {
		if vi != "" {
			return vi, "vi", false
		}
		return en, "en", true
	}
	return en, "en", false
}

// ListPublished are the published notes of the public workspace, newest first.
func (s *Store) ListPublished(ctx context.Context, lang string, limit, offset int) ([]PublicEntry, error) {
	if s.publicWorkspace == "" {
		return []PublicEntry{}, nil
	}
	rows, err := s.db.Pool().QueryContext(ctx, "SELECT "+publicColumns+" FROM release_notes "+
		"WHERE workspace_id = $1 AND status = 'published' ORDER BY published_at DESC, id LIMIT $2 OFFSET $3",
		s.publicWorkspace, limit, offset)
	if err != nil {
		return nil, err
	}
	return s.scanPublic(ctx, rows, lang)
}

// GetPublished is one published note by its address, or ErrNotFound.
func (s *Store) GetPublished(ctx context.Context, slug, lang string) (*PublicEntry, error) {
	if s.publicWorkspace == "" {
		return nil, ErrNotFound
	}
	rows, err := s.db.Pool().QueryContext(ctx, "SELECT "+publicColumns+" FROM release_notes "+
		"WHERE workspace_id = $1 AND status = 'published' AND slug = $2", s.publicWorkspace, slug)
	if err != nil {
		return nil, err
	}
	entries, err := s.scanPublic(ctx, rows, lang)
	if err != nil {
		return nil, err
	}
	if len(entries) == 0 {
		return nil, ErrNotFound
	}
	return &entries[0], nil
}

func (s *Store) scanPublic(ctx context.Context, rows *sql.Rows, lang string) ([]PublicEntry, error) {
	defer rows.Close()
	entries := []PublicEntry{}
	ids := []id.ID{}
	for rows.Next() {
		var noteID id.ID
		var slug, version, titleEN, titleVI, summaryEN, summaryVI, altEN, altVI string
		var imageURL sql.NullString
		var published, updated sql.NullInt64
		if err := rows.Scan(&noteID, &slug, &version, &titleEN, &titleVI, &summaryEN, &summaryVI, &imageURL, &altEN, &altVI,
			&published, &updated); err != nil {
			return nil, err
		}
		entry := PublicEntry{Slug: slug, Version: version, Lang: lang,
			PublishedAt: time.UnixMilli(published.Int64).UTC(), Items: []PublicItem{}}
		var fbTitle bool
		entry.Title, _, fbTitle = pick(lang, titleEN, titleVI)
		entry.Summary, _, _ = pick(lang, summaryEN, summaryVI)
		entry.Fallback = fbTitle
		if updated.Valid {
			at := time.UnixMilli(updated.Int64).UTC()
			entry.UpdatedAt = &at
		}
		if imageURL.Valid && imageURL.String != "" {
			alt, _, _ := pick(lang, altEN, altVI)
			entry.Image = &PublicImage{URL: imageURL.String, Alt: alt}
		}
		entries = append(entries, entry)
		ids = append(ids, noteID)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	for i, noteID := range ids {
		items, err := s.items(ctx, s.db.Pool(), noteID)
		if err != nil {
			return nil, err
		}
		for _, item := range items {
			text, _, fallback := pick(lang, item.TextEN, item.TextVI)
			entries[i].Items = append(entries[i].Items, PublicItem{Kind: item.Kind, Text: text})
			entries[i].Fallback = entries[i].Fallback || fallback
		}
	}
	return entries, nil
}

// WhatsNew is the latest 5 published notes and how many the person has not seen.
func (s *Store) WhatsNew(ctx context.Context, userID id.ID, lang string) (WhatsNew, error) {
	result := WhatsNew{Entries: []WhatsNewEntry{}}
	if s.publicWorkspace == "" {
		return result, nil
	}
	var seenAt int64 = -1
	err := s.db.Pool().QueryRowContext(ctx, "SELECT n.published_at FROM release_note_seen s "+
		"JOIN release_notes n ON n.id = s.note_id WHERE s.user_id = $1 AND n.published_at IS NOT NULL", userID).Scan(&seenAt)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return result, err
	}
	if err := s.db.Pool().QueryRowContext(ctx, "SELECT COUNT(*) FROM release_notes WHERE workspace_id = $1 "+
		"AND status = 'published' AND published_at > $2", s.publicWorkspace, seenAt).Scan(&result.Unread); err != nil {
		return result, err
	}
	entries, err := s.ListPublished(ctx, lang, 5, 0)
	if err != nil {
		return result, err
	}
	for _, entry := range entries {
		result.Entries = append(result.Entries, WhatsNewEntry{PublicEntry: entry, Seen: entry.PublishedAt.UnixMilli() <= seenAt})
	}
	return result, nil
}

// MarkSeen records that the person has seen the newest published note.
func (s *Store) MarkSeen(ctx context.Context, userID id.ID, now timestamp.Millis) error {
	if s.publicWorkspace == "" {
		return nil
	}
	var newest id.ID
	err := s.db.Pool().QueryRowContext(ctx, "SELECT id FROM release_notes WHERE workspace_id = $1 AND status = 'published' "+
		"ORDER BY published_at DESC, id LIMIT 1", s.publicWorkspace).Scan(&newest)
	if errors.Is(err, sql.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	_, err = s.db.Pool().ExecContext(ctx, "INSERT INTO release_note_seen (user_id, note_id, seen_at) VALUES ($1, $2, $3) "+
		"ON CONFLICT (user_id) DO UPDATE SET note_id = excluded.note_id, seen_at = excluded.seen_at", userID, newest, now)
	return err
}
