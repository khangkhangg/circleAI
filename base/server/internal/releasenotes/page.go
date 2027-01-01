// Package releasenotes holds the public changelog: the page, its feeds and (in store.go and api.go) the
// release notes the owner writes. This file is pure: it renders entries and touches no database.
package releasenotes

import (
	"bytes"
	"encoding/json"
	"encoding/xml"
	"html/template"
	"strings"
	"time"
)

// PublicImage is an entry's picture, with the alt text the page needs.
type PublicImage struct {
	URL string `json:"url"`
	Alt string `json:"alt"`
}

// PublicItem is one line of an entry: kind is new, improved, fixed or security.
type PublicItem struct {
	Kind string `json:"kind"`
	Text string `json:"text"`
}

// PublicEntry is the only shape that leaves the server. It never holds a project name, task id,
// person, count or workspace id.
type PublicEntry struct {
	Slug        string       `json:"slug"`
	Version     string       `json:"version"`
	PublishedAt time.Time    `json:"published_at"`
	UpdatedAt   *time.Time   `json:"updated_at"`
	Title       string       `json:"title"`
	Summary     string       `json:"summary"`
	Image       *PublicImage `json:"image"`
	Items       []PublicItem `json:"items"`
	Lang        string       `json:"lang"`
	Fallback    bool         `json:"fallback"`
}

// PageOptions: Lang is "en" or "vi", BaseURL has no trailing slash, MeURL is the signed-in endpoint the
// page script calls to tell a signed-in reader from a visitor (a 401 means signed out).
type PageOptions struct {
	Lang    string
	BaseURL string
	MeURL   string
}

var words = map[string]map[string]string{
	"en": {
		"title": "Changelog", "lead": "New features, improvements and fixes in CircleAI. Newest first.",
		"signin": "Sign in", "create": "Create account", "open": "Open CircleAI", "language": "Language",
		"kind": "Filter by kind", "all": "All", "new": "New", "improved": "Improved", "fixed": "Fixed", "security": "Security",
		"permalink": "Link to this entry", "fallback": "Not translated yet", "back": "All entries",
		"unread": "{n} new since your last visit", "markread": "Mark all as read", "feed": "Atom feed", "json": "JSON feed",
		"foot": "CircleAI is open source. Self-host it from GitHub.", "empty": "No entries yet.", "updated": "Updated",
	},
	"vi": {
		"title": "Nhật ký thay đổi", "lead": "Tính năng mới, cải tiến và sửa lỗi trong CircleAI. Mới nhất ở trên.",
		"signin": "Đăng nhập", "create": "Tạo tài khoản", "open": "Mở CircleAI", "language": "Ngôn ngữ",
		"kind": "Lọc theo loại", "all": "Tất cả", "new": "Mới", "improved": "Cải tiến", "fixed": "Đã sửa", "security": "Bảo mật",
		"permalink": "Liên kết tới mục này", "fallback": "Chưa có bản tiếng Việt", "back": "Tất cả mục",
		"unread": "{n} mục mới từ lần truy cập trước", "markread": "Đánh dấu đã đọc", "feed": "Nguồn Atom", "json": "Nguồn JSON",
		"foot": "CircleAI là mã nguồn mở. Tự lưu trữ từ GitHub.", "empty": "Chưa có mục nào.", "updated": "Cập nhật",
	},
}

type itemView struct{ Kind, Label, Text string }

type entryView struct {
	Slug, Version, Date, Title, Summary, Updated string
	Image                                        *PublicImage
	Items                                        []itemView
	Fallback                                     bool
}

type pageView struct {
	Lang, Title, Desc, Canonical, OGImage, MeURL, Path, Other, OtherName, Base string
	Login                                                                      template.URL
	W                                                                          map[string]string
	Entries                                                                    []entryView
	Single                                                                     bool
}

func (o PageOptions) lang() string {
	if o.Lang == "vi" {
		return "vi"
	}
	return "en"
}

func day(t time.Time, lang string) string {
	if lang == "vi" {
		return t.Format("2") + " thg " + t.Format("1") + ", " + t.Format("2006")
	}
	return t.Format("2 Jan 2006")
}

func view(entries []PublicEntry, o PageOptions) pageView {
	lang := o.lang()
	w := words[lang]
	v := pageView{Lang: lang, W: w, MeURL: o.MeURL, Base: o.BaseURL}
	for _, e := range entries {
		ev := entryView{Slug: e.Slug, Version: e.Version, Date: day(e.PublishedAt, lang), Title: e.Title, Summary: e.Summary, Image: e.Image, Fallback: e.Fallback && lang == "vi"}
		if e.UpdatedAt != nil {
			ev.Updated = day(*e.UpdatedAt, lang)
		}
		for _, it := range e.Items {
			label := w[it.Kind]
			if label == "" {
				label = it.Kind
			}
			ev.Items = append(ev.Items, itemView{Kind: it.Kind, Label: label, Text: it.Text})
		}
		v.Entries = append(v.Entries, ev)
	}
	v.Other, v.OtherName = "vi", "Tiếng Việt"
	if lang == "vi" {
		v.Other, v.OtherName = "en", "English"
	}
	return v
}

// RenderPage is /changelog: every entry, newest first, as one self-contained HTML document.
func RenderPage(entries []PublicEntry, o PageOptions) []byte {
	v := view(entries, o)
	v.Title, v.Desc = v.W["title"]+" - CircleAI", v.W["lead"]
	v.Path, v.Login = "/changelog", "/login?next=/changelog"
	v.Canonical = o.BaseURL + v.Path
	return execute(v)
}

// RenderEntry is /changelog/{slug}: one entry with its own link, title and image for sharing.
func RenderEntry(e PublicEntry, o PageOptions) []byte {
	v := view([]PublicEntry{e}, o)
	v.Single = true
	v.Title, v.Desc = e.Title+" - CircleAI", e.Summary
	if v.Desc == "" {
		v.Desc = v.W["lead"]
	}
	v.Path = "/changelog/" + e.Slug
	v.Login, v.Canonical = template.URL("/login?next="+v.Path), o.BaseURL+v.Path
	if e.Image != nil {
		v.OGImage = e.Image.URL
		if strings.HasPrefix(v.OGImage, "/") {
			v.OGImage = o.BaseURL + v.OGImage
		}
	}
	return execute(v)
}

func execute(v pageView) []byte {
	var b bytes.Buffer
	if err := pageTemplate.Execute(&b, v); err != nil {
		return []byte("changelog unavailable")
	}
	return b.Bytes()
}

type atomLink struct {
	Href string `xml:"href,attr"`
	Rel  string `xml:"rel,attr,omitempty"`
}

type atomEntry struct {
	ID      string   `xml:"id"`
	Title   string   `xml:"title"`
	Link    atomLink `xml:"link"`
	Updated string   `xml:"updated"`
	Summary string   `xml:"summary"`
	Content string   `xml:"content"`
}

type atomFeed struct {
	XMLName xml.Name    `xml:"http://www.w3.org/2005/Atom feed"`
	Title   string      `xml:"title"`
	ID      string      `xml:"id"`
	Updated string      `xml:"updated"`
	Links   []atomLink  `xml:"link"`
	Entries []atomEntry `xml:"entry"`
}

func stamp(e PublicEntry) time.Time {
	if e.UpdatedAt != nil {
		return *e.UpdatedAt
	}
	return e.PublishedAt
}

func plain(e PublicEntry) string {
	var b strings.Builder
	for _, it := range e.Items {
		b.WriteString("- " + it.Kind + ": " + it.Text + "\n")
	}
	return b.String()
}

// RenderAtom is /changelog/feed.xml.
func RenderAtom(entries []PublicEntry, baseURL string) []byte {
	f := atomFeed{Title: "CircleAI changelog", ID: baseURL + "/changelog", Updated: time.Unix(0, 0).UTC().Format(time.RFC3339),
		Links: []atomLink{{Href: baseURL + "/changelog"}, {Href: baseURL + "/changelog/feed.xml", Rel: "self"}}}
	for i, e := range entries {
		if i == 0 {
			f.Updated = stamp(e).UTC().Format(time.RFC3339)
		}
		f.Entries = append(f.Entries, atomEntry{ID: baseURL + "/changelog/" + e.Slug, Title: e.Title, Link: atomLink{Href: baseURL + "/changelog/" + e.Slug},
			Updated: stamp(e).UTC().Format(time.RFC3339), Summary: e.Summary, Content: plain(e)})
	}
	out, _ := xml.Marshal(f)
	return append([]byte(xml.Header), out...)
}

// RenderJSONFeed is /changelog/feed.json (JSON Feed 1.1).
func RenderJSONFeed(entries []PublicEntry, baseURL string) []byte {
	type item struct {
		ID            string `json:"id"`
		URL           string `json:"url"`
		Title         string `json:"title"`
		Summary       string `json:"summary,omitempty"`
		ContentText   string `json:"content_text"`
		DatePublished string `json:"date_published"`
		Image         string `json:"image,omitempty"`
	}
	items := []item{}
	for _, e := range entries {
		it := item{ID: e.Slug, URL: baseURL + "/changelog/" + e.Slug, Title: e.Title, Summary: e.Summary, ContentText: plain(e), DatePublished: e.PublishedAt.UTC().Format(time.RFC3339)}
		if e.Image != nil {
			it.Image = e.Image.URL
		}
		items = append(items, it)
	}
	out, _ := json.Marshal(map[string]any{"version": "https://jsonfeed.org/version/1.1", "title": "CircleAI changelog",
		"home_page_url": baseURL + "/changelog", "feed_url": baseURL + "/changelog/feed.json", "items": items})
	return out
}

var pageTemplate = template.Must(template.New("changelog").Parse(pageHTML))

const pageHTML = `<!DOCTYPE html>
<html lang="{{.Lang}}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{.Title}}</title>
<meta name="description" content="{{.Desc}}">
<link rel="canonical" href="{{.Canonical}}">
<link rel="alternate" type="application/atom+xml" href="/changelog/feed.xml">
<link rel="alternate" type="application/feed+json" href="/changelog/feed.json">
<meta property="og:type" content="website"><meta property="og:title" content="{{.Title}}"><meta property="og:description" content="{{.Desc}}"><meta property="og:url" content="{{.Canonical}}">
{{if .OGImage}}<meta property="og:image" content="{{.OGImage}}">{{end}}<meta name="twitter:card" content="summary">
<style>
:root{--bg:#FCFCFA;--surface:#fff;--sunken:#F5F5F2;--selected:#EAF0FD;--text:#1B1B18;--text-2:#5C5C56;--border:#E4E4DF;--border-strong:#85857F;--accent:#2F56EC;--ok:#1E7445;--ok-t:#E6F4EC;--warn:#8A5300;--warn-t:#FBF0DC;--info:#EAF0FD;--r:6px;--rl:10px}
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--bg);color:var(--text);font:14px/20px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
h1,h2,p{margin:0}a{color:var(--accent)}
.btn{height:32px;padding:0 12px;border-radius:var(--r);border:1px solid var(--border-strong);background:var(--surface);cursor:pointer;display:inline-flex;align-items:center;gap:6px;font:inherit;color:inherit;text-decoration:none}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:600}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
header{min-height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;border-bottom:1px solid var(--border);background:var(--surface)}
.brand{font-weight:600;display:flex;gap:8px;align-items:center}.logo{width:20px;height:20px;border-radius:50%;border:2px solid var(--accent)}
.nav{display:flex;gap:16px;align-items:center;color:var(--text-2)}.slot{display:flex;gap:8px;align-items:center;justify-content:flex-end;min-width:150px;height:32px}
.acct{width:28px;height:28px;border-radius:50%;background:var(--selected);color:var(--accent);display:inline-flex;align-items:center;justify-content:center;font-weight:600}
.wrap{max-width:1120px;margin:0 auto;padding:24px 16px 48px;display:grid;grid-template-columns:1fr;gap:24px}
h1{font-size:28px;line-height:36px;font-weight:600}.lead{color:var(--text-2);margin-top:8px}
.bar{margin-top:12px;min-height:32px;display:flex;align-items:center;gap:12px;color:var(--accent);visibility:hidden}.bar.on{visibility:visible}
.rail{display:flex;flex-direction:column;gap:16px}
.seg{display:inline-flex;border:1px solid var(--border-strong);border-radius:var(--r);overflow:hidden}.seg a{height:30px;padding:0 12px;display:inline-flex;align-items:center;color:inherit;text-decoration:none}.seg a[aria-current=true]{background:var(--selected);font-weight:600}
.filters{display:flex;gap:8px;flex-wrap:wrap}.filters button{height:36px;padding:0 14px;border-radius:18px;border:1px solid var(--border);background:var(--surface);cursor:pointer;font:inherit;color:inherit}.filters button[aria-pressed=true]{background:var(--selected);border-color:var(--accent);color:var(--accent);font-weight:500}
.entry{padding:24px 0;border-top:1px solid var(--border);display:grid;gap:8px}
.meta{color:var(--text-2);font-size:13px}.meta b{display:block;color:var(--text);font-size:16px;line-height:26px;font-weight:600}
h2{font-size:20px;line-height:28px;font-weight:600}h2 a{color:inherit;text-decoration:none}
.sum{color:var(--text-2);font-size:16px;line-height:26px;margin:4px 0 16px}
.shot{border:1px solid var(--border);border-radius:var(--rl);background:var(--sunken);margin-bottom:10px;overflow:hidden}.shot img{display:block;width:100%;height:auto}
ul.items{list-style:none;margin:0;padding:0;display:grid;gap:10px}ul.items li{display:flex;gap:8px;align-items:flex-start}
.chip{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:10px;font-size:12px;font-weight:500;min-width:72px;justify-content:center;flex:none;margin-top:0;background:var(--sunken);color:var(--text-2)}
.chip.new{background:var(--ok-t);color:var(--ok)}.chip.improved{background:var(--info);color:var(--accent)}.chip.fixed{background:var(--warn-t);color:var(--warn)}.chip.security{background:var(--text);color:#fff}
.dot{display:none;width:8px;height:8px;border-radius:50%;background:var(--accent);margin-right:6px}.entry.unread .dot{display:inline-block}
.perm{margin-top:16px;font-size:13px}.more{display:block;margin:16px auto;text-align:center}
footer{border-top:1px solid var(--border);padding:24px 16px;color:var(--text-2);font-size:13px;display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;max-width:1120px;margin:0 auto}
.hide-s{display:none}
@media (min-width:600px){header{padding:0 32px}.wrap{padding:32px 32px 64px}.hide-s{display:inline}.entry{grid-template-columns:120px 1fr;gap:24px}.shot img{max-height:220px;object-fit:cover}.rail{flex-direction:row;flex-wrap:wrap;align-items:center}.rail .filters{flex-basis:100%;order:3}}
@media (min-width:900px){.wrap{grid-template-columns:240px minmax(0,1fr);gap:40px;padding:48px 40px 80px}.head{grid-column:1/-1}.rail{flex-direction:column;align-items:stretch;position:sticky;top:24px;align-self:start}.rail .filters{flex-basis:auto;order:0}.rail .filters button{text-align:left;border-radius:var(--r)}.entry{grid-template-columns:110px 1fr}.shot img{max-height:260px}}
@media (min-width:1280px){.wrap{grid-template-columns:280px minmax(0,760px);gap:64px 96px;justify-content:center;padding:64px 48px 96px}.entry{grid-template-columns:130px 1fr;gap:32px}.shot img{max-height:340px}h1{font-size:32px;line-height:40px}}
@media (min-width:1680px){body{font-size:15px;line-height:22px}.wrap{max-width:1360px;grid-template-columns:320px minmax(0,860px)}.shot img{max-height:400px}.sum{font-size:17px;line-height:28px}h2{font-size:22px;line-height:30px}}
</style></head>
<body data-me="{{.MeURL}}" data-open="{{.W.open}}" data-unread="{{.W.unread}}">
<header><div class="brand"><span class="logo"></span>CircleAI</div>
<div class="nav"><a href="{{.Path}}" style="font-weight:600;color:var(--text);text-decoration:none">{{.W.title}}</a>
<div class="slot" id="slot"><a class="btn" href="{{.Login}}">{{.W.signin}}</a><a class="btn primary" href="/register">{{.W.create}}</a></div></div></header>
<div class="wrap">
<div class="head"><h1>{{.W.title}}</h1><p class="lead">{{.W.lead}}</p>
<p class="bar" id="bar" aria-live="polite"><span id="barText"></span><button class="btn" id="markAll" type="button">{{.W.markread}}</button></p></div>
<aside class="rail" aria-label="{{.W.title}}">
<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><a class="btn" href="/changelog/feed.xml">RSS</a>
<div class="seg" role="group" aria-label="{{.W.language}}"><a href="?lang=en" {{if eq .Lang "en"}}aria-current="true"{{end}}>English</a><a href="?lang=vi" {{if eq .Lang "vi"}}aria-current="true"{{end}}>Tiếng Việt</a></div></div>
{{if not .Single}}<div class="filters" role="group" aria-label="{{.W.kind}}">
<button type="button" data-filter="all" aria-pressed="true">{{.W.all}}</button><button type="button" data-filter="new" aria-pressed="false">{{.W.new}}</button><button type="button" data-filter="improved" aria-pressed="false">{{.W.improved}}</button><button type="button" data-filter="fixed" aria-pressed="false">{{.W.fixed}}</button><button type="button" data-filter="security" aria-pressed="false">{{.W.security}}</button></div>{{end}}
</aside>
<main>
{{range .Entries}}<article class="entry" data-slug="{{.Slug}}"><div class="meta"><b><span class="dot"></span>{{.Version}}</b><div>{{.Date}}</div></div>
<div><h2><a href="/changelog/{{.Slug}}">{{.Title}}</a></h2>{{if .Summary}}<p class="sum">{{.Summary}}</p>{{end}}
{{if .Fallback}}<p class="meta"><span class="chip">{{$.W.fallback}}</span></p>{{end}}
{{with .Image}}<div class="shot"><img src="{{.URL}}" alt="{{.Alt}}" loading="lazy"></div>{{end}}
<ul class="items">{{range .Items}}<li data-kind="{{.Kind}}"><span class="chip {{.Kind}}">{{.Label}}</span><span>{{.Text}}</span></li>{{end}}</ul>
<p class="perm"><a href="/changelog/{{.Slug}}">{{$.W.permalink}}</a></p></div></article>
{{else}}<p class="lead">{{.W.empty}}</p>{{end}}
{{if .Single}}<a class="more" href="/changelog">{{.W.back}}</a>{{end}}
</main></div>
<footer><span>{{.W.foot}}</span><span><a href="/changelog/feed.xml">{{.W.feed}}</a> / <a href="/changelog/feed.json">{{.W.json}}</a></span></footer>
<script>
(function(){
var d=document.body.dataset,bs=document.querySelectorAll(".filters button");
bs.forEach(function(b){b.onclick=function(){
bs.forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});
var k=b.dataset.filter;
document.querySelectorAll(".entry").forEach(function(e){var n=0;
e.querySelectorAll("li[data-kind]").forEach(function(li){var on=k==="all"||li.dataset.kind===k;li.hidden=!on;if(on)n++});
e.hidden=k!=="all"&&n===0})}});
if(!d.me)return;
var post=function(body){return fetch("/api/me/whats-new/seen",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})};
fetch(d.me,{credentials:"same-origin"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(u){
var s=document.getElementById("slot");s.textContent="";
var a=document.createElement("a");a.className="btn primary";a.href="/";a.textContent=d.open;
var c=document.createElement("span");c.className="acct";var n=String(u.name||u.email||"?").trim();c.textContent=n.charAt(0).toUpperCase();c.title=n;
s.append(a,c);
return fetch("/api/me/whats-new",{credentials:"same-origin"}).then(function(r){return r.json()})
}).then(function(w){
if(!w||!w.unread)return;
(w.entries||[]).forEach(function(e){if(!e.seen){var el=document.querySelector('.entry[data-slug="'+e.slug+'"]');if(el)el.classList.add("unread")}});
var bar=document.getElementById("bar");document.getElementById("barText").textContent=d.unread.replace("{n}",w.unread);bar.classList.add("on");
document.getElementById("markAll").onclick=function(){post({all:true}).then(function(){bar.classList.remove("on");document.querySelectorAll(".unread").forEach(function(e){e.classList.remove("unread")})})};
}).catch(function(){})
})();
</script></body></html>
`
