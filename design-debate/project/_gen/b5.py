from gen_wlgaps import *
days = [('Mon 21', 'Mon'), ('Tue 22', 'Tue'), ('Wed 23', 'Wed'), ('Thu 24', 'Thu'), ('Fri 25', 'Fri')]
def t(title_, pts, kr=None, od=False):
    k = ('<span style="font-size:12px;line-height:16px;color:%s;display:block;padding-top:4px">%s</span>' % (BLUE, kr)) if kr else ''
    return '<div style="border:1px solid %s;border-radius:8px;background:#fff;padding:8px 12px"><div style="font-size:14px;line-height:20px">%s</div><div style="display:flex;gap:8px;align-items:center;padding-top:6px">%s%s</div>%s</div>' % (LINE, title_, chip('%d pts' % pts), chip('Overdue 3 days', 'r') if od else '', k)
def dcol(d, load, items, dim=False):
    c = RED if load > 2 else (MUT)
    return '<div style="min-width:0"><div style="display:flex;justify-content:space-between;height:28px;align-items:center;font-size:12px;font-weight:500;color:%s"><span>%s</span><span style="color:%s;font-variant-numeric:tabular-nums">%s</span></div><div style="display:flex;flex-direction:column;gap:8px;background:#F5F5F2;border-radius:8px;padding:8px;min-height:220px">%s</div></div>' % (MUT, d, c, ('%d of 2 pts' % load) if not dim else 'Holiday', items)
week = ('<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">'
  + dcol('Mon 21', 5, t('Build it: Rate plans', 3, 'Key result: Cut booking errors to 2%') + t('Fix overbooking guard', 2, 'Key result: Cut booking errors to 2%', True))
  + dcol('Tue 22', 3, t('Review and fix: Seasonal rates', 3))
  + dcol('Wed 23', 2, t('Update the docs: Rate plans', 2))
  + dcol('Thu 24', 0, '<div style="font-size:12px;color:%s;padding:4px">Holiday. Nothing planned.</div>' % MUT, True)
  + dcol('Fri 25', 0, '<div style="font-size:12px;color:%s;padding:4px">Holiday. Nothing planned.</div>' % MUT, True) + '</div>')
mine = card(
  '<div style="display:flex;align-items:center;gap:12px"><span style="font-size:14px;font-weight:600">Your week</span>' + bar(4, 5, 3, 10, '220px') + '<span style="font-size:14px;font-variant-numeric:tabular-nums"><b style="font-weight:500">13</b> <span style="color:%s">of 6 pts after the holiday</span></span>%s<span style="flex:1"></span>%s%s</div>' % (MUT, chip('Over by 7', 'r'), btn('Ask for help'), btn('Plan my week', True))
  + '<div style="padding-top:8px;font-size:12px;line-height:16px;color:%s">Capacity is 10 pts, 6 after Thu 24 and Fri 25 Dec. This is the third week in a row over capacity. Only you and your manager see this card.</div>' % MUT, 16, 'margin-bottom:16px')
sugg = card(h('3 ways to fit the week', 14, 600, INK, 8)
  + ''.join('<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid %s"><span style="flex:1;font-size:14px;line-height:20px">%s</span>%s</div>' % (LINE, a, btn(b)) for a, b in [
    ('Move 2 tasks (4 pts) with no date pressure to next week', 'Move to next week'),
    ('Ask Tomas Silva (60% load) to take Fix overbooking guard', 'Ask for help'),
    ('Tell Maya the Rate plans key result will slip about 3 days', 'Write a note')]), 16, 'width:340px;flex:none')
digest = card(
  '<div style="font-size:12px;color:%s;margin-bottom:8px">Email, every Friday 16:00 (you can turn it off). Same text in your Inbox.</div>' % MUT
  + h('Your week ahead, 28 Dec to 3 Jan', 16, 600, INK, 8)
  + '<div style="font-size:14px;line-height:20px">You have 9 pts due against 10. No holiday, no leave.</div>'
  + '<div style="font-size:14px;line-height:20px;padding-top:8px">Last week you finished 11 pts, 1 task late. You were over capacity 3 weeks in a row, so we moved 2 tasks to Tomas with your note.</div>'
  + '<div style="font-size:14px;line-height:20px;padding-top:8px">Your key result "Cut booking errors to 2%%" is at 64%%, on track.</div><div style="padding-top:12px">%s</div>' % btn('Open my week'), 16, 'width:340px;flex:none')
mgr = card(
  '<div style="font-size:12px;color:%s;margin-bottom:8px">Manager digest, every Monday 08:30 (owner and admin)</div>' % MUT
  + h('Team load, 28 Dec to 3 Jan', 16, 600, INK, 8)
  + ''.join('<div style="display:flex;gap:8px;padding:6px 0;border-top:1px solid %s;font-size:14px;line-height:20px"><span style="flex:1">%s</span>%s</div>' % (LINE, a, chip(b, k)) for a, b, k in [('Priya Nair, over capacity 3 weeks', 'Act', 'r'), ('Maya Okafor, over 2 weeks', 'Watch', 'a'), ('Tomas Silva, 40% free', 'Has room', 'g')]), 16, 'width:340px;flex:none')
body = title('My week', '') + mine + '<div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:1;min-width:0">' + week + '</div><div style="display:flex;flex-direction:column;gap:16px">' + sugg + '</div></div><div style="display:flex;gap:16px;padding-top:16px">' + digest + mgr + '<div style="flex:1;font-size:12px;line-height:16px;color:%s;padding-top:4px">Proposal G05 and G07. My week turns the load card into a plan: tasks by day against the days you work, each task linked to the key result it moves, and 3 moves that fit the week. The two digests are the only new notifications. Both are opt out and carry one action.</div></div>' % MUT
write('Workload-gap-myweek-1440.dc.html', body, 940, 'My week')
