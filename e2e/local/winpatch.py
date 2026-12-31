"""Writes Windows-safe copies of Orbit files that call unix flock, plus an overlay.json for `go build -overlay`.
The repo is not edited. Usage: python winpatch.py <repo base dir> <out dir>"""
import json, os, sys
base, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(out, exist_ok=True)
FLOCK = 'syscall.Flock(int(%s.Fd()), syscall.LOCK_EX|syscall.LOCK_NB)'
edits = {
 'server/internal/platform/db/db.go': [
  ('if stat, ok := info.Sys().(*syscall.Stat_t); ok && stat.Nlink > 1 {', 'if _, ok := info.Sys().(interface{ NoSuch() }); ok {'),
  ('if err := ' + FLOCK % 'lockFile' + '; err != nil {', 'if err := error(nil); err != nil {')],
 'server/internal/platform/backup/backup.go': [('return ' + FLOCK % 'file', 'return nil')],
}
rep = {}
for rel, subs in edits.items():
    p = os.path.join(base, rel); s = open(p, encoding='utf8').read()
    for a, b in subs:
        if a not in s: sys.exit('pattern not found in %s: %s' % (rel, a))
        s = s.replace(a, b)
    if 'syscall.' not in s.replace('import "syscall"', ''): s = s.replace('\t"syscall"\n', '')
    o = os.path.join(out, rel.replace('/', '_')); open(o, 'w', encoding='utf8').write(s)
    rep[p] = o
json.dump({'Replace': rep}, open(os.path.join(out, 'overlay.json'), 'w'))
