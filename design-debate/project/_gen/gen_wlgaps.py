# Builds the workload gap boards from the Workload team board shell (sidebar + header). Run from the project folder.
import re
src = open('Workload-team-1440.dc.html', encoding='utf8').read()
i = src.index('<main'); k = src.index('>', i) + 1
PRE, POST = src[:k], src[src.index('</main>'):]
H = 900
INK, MUT, LINE, BLUE, TINT = '#1B1B18', '#5C5C56', '#E4E4DF', '#2F56C8', '#EAF0FD'
RED, REDBG, AMB, AMBBG, GRN, GRNBG = '#B42318', '#FCEBE9', '#8A5300', '#FBF0DC', '#1E7445', '#E6F3EB'
F = "font-family:inherit;"
def tabs(active):
    t = ['Team load', 'Objectives', 'My week']
    return '<nav aria-label="Workload views" style="display:flex;gap:16px;height:40px;margin:0 -24px;padding:0 24px;border-bottom:1px solid %s">' % LINE + ''.join(
        '<a href="#" %sstyle="display:inline-flex;align-items:center;padding:0 4px;border-bottom:2px solid %s;color:%s;font-size:14px;font-weight:500;text-decoration:none">%s</a>' % (
            'aria-current="page" ' if x == active else '', INK if x == active else 'transparent', INK if x == active else MUT, x) for x in t) + '</nav>'
def btn(label, primary=False, w=None):
    st = 'height:32px;padding:0 12px;border-radius:6px;font-size:14px;font-weight:500;cursor:pointer;%s' % F
    st += ('background:%s;color:#fff;border:1px solid %s;' % (BLUE, BLUE)) if primary else ('background:#fff;color:%s;border:1px solid #85857F;' % INK)
    return '<button type="button" style="%s">%s</button>' % (st, label)
def chip(text, kind='n'):
    c = {'n': ('#F5F5F2', INK), 'r': (REDBG, RED), 'a': (AMBBG, AMB), 'g': (GRNBG, GRN), 'b': (TINT, BLUE)}[kind]
    return '<span style="display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:6px;background:%s;color:%s;font-size:12px;font-weight:500;white-space:nowrap">%s</span>' % (c[0], c[1], text)
def av(n):
    return '<span role="img" aria-label="%s" style="width:24px;height:24px;border-radius:999px;background:#EEEEEA;color:%s;font-size:11px;line-height:24px;font-weight:500;text-align:center;display:inline-block;flex:none">%s</span>' % (n, INK, ''.join(w[0] for w in n.split()[:2]))
def bar(done, todo, over, cap=10, w='100%'):
    p = lambda v: '%.2f%%' % (v / (cap * 1.5) * 100)
    return ('<span style="position:relative;display:flex;flex:1;min-width:0;height:8px;border-radius:999px;background:#F5F5F2;box-shadow:inset 0 0 0 1px %s;width:%s">'
            '<span style="display:flex;width:100%%;height:100%%;border-radius:999px;overflow:hidden"><span style="width:%s;background:%s"></span><span style="width:%s;background:#A8A8A2"></span><span style="width:%s;background:%s"></span></span>'
            '<span style="position:absolute;left:66.67%%;top:-3px;bottom:-3px;width:2px;background:%s"></span></span>') % (LINE, w, p(done), BLUE, p(todo), p(over), RED, INK)
def h(t, s=14, wt=600, c=INK, mb=0):
    return '<div style="font-size:%dpx;line-height:%dpx;font-weight:%d;color:%s;margin-bottom:%dpx">%s</div>' % (s, s + 8 if s < 20 else 28, wt, c, mb, t)
def card(inner, pad=16, extra=''):
    return '<div style="border:1px solid %s;border-radius:8px;background:#fff;padding:%dpx;%s">%s</div>' % (LINE, pad, extra, inner)
def title(t, right=''):
    return '<div style="display:flex;align-items:center;gap:16px;padding:22px 0 14px"><h1 style="margin:0;font-size:20px;line-height:28px;font-weight:600;color:%s">%s</h1><span style="margin-left:auto;display:flex;gap:8px">%s</span></div>' % (INK, t, right)
def note(t):
    return '<div style="font-size:12px;line-height:16px;color:%s;padding-top:12px">%s</div>' % (MUT, t)
def proj_header(active='Work', right=''):
    t = ''.join('<a href="#" %sstyle="padding:0 4px;display:inline-flex;align-items:center;border-bottom:2px solid %s;color:%s;font-size:14px;line-height:20px;font-weight:500;text-decoration:none">%s</a>' % ('aria-current="page" ' if x == active else '', INK if x == active else 'transparent', INK if x == active else MUT, x) for x in ['Home','Work','Roadmap','Notes','Decisions','Context','Activity','Ask'])
    return '<header style="height:56px;box-sizing:border-box;padding:0 24px;border-bottom:1px solid %s;display:flex;align-items:stretch;gap:16px;flex:none"><nav aria-label="Project pages" style="display:flex;gap:16px;align-items:stretch">%s</nav><span style="margin-left:auto;display:flex;align-items:center">%s</span></header>' % (LINE, t, right)
def write(name, body, hh=900, tabs_active='Team load', with_tabs=True, header=None):
    pre = PRE
    if header:
        pre = re.sub(r'<header.*?</header>', lambda m: header, PRE, count=1, flags=re.S)
    out = pre + (tabs(tabs_active) if with_tabs else '') + body + POST
    out = out.replace('height: 900px', 'height: %dpx' % hh, 1).replace('"height":900', '"height":%d' % hh)
    open(name, 'w', encoding='utf8').write(out)
    print('wrote', name, len(out))
