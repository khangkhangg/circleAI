from gen_wlgaps import *
def spark(vals, cap=10, color=BLUE):
    w=6; out=''
    for v in vals:
        hh=max(2,int(v/cap*20)); c = RED if v>cap else color
        out += '<span style="display:inline-block;width:%dpx;height:%dpx;background:%s;border-radius:2px;margin-right:3px;vertical-align:bottom"></span>'%(w,hh if hh<32 else 32,c)
    return '<span style="display:inline-block;height:32px;line-height:32px;white-space:nowrap">%s</span>'%out
def row(n, role, load, cap, od, signals, vals):
    kind = 'r' if load>cap else ('a' if load>=cap*0.8 else 'g')
    lab = {'r':'Over by %d'%(load-cap),'a':'Near capacity','g':'%d%% free'%round((cap-load)/cap*100)}[kind]
    sig = ''.join(chip(s,k) for s,k in signals) or '<span style="font-size:12px;color:%s">None</span>'%MUT
    sel = 'background:%s;box-shadow:inset 2px 0 0 %s;'%(TINT,BLUE) if n=='Priya Nair' else ''
    return ('<div role="row" style="min-height:56px;padding:4px 12px;display:grid;grid-template-columns:160px 150px 84px minmax(0,1fr) 72px;gap:0 16px;align-items:center;border-bottom:1px solid %s;%s">'
      '<span style="display:flex;align-items:center;gap:8px">%s<span><span style="display:block;font-size:14px;line-height:20px;font-weight:500">%s</span><span style="display:block;font-size:12px;line-height:16px;color:%s">%s</span></span></span>'
      '<span style="display:flex;align-items:center;gap:8px">%s</span><span style="font-size:14px;font-variant-numeric:tabular-nums"><b style="font-weight:500">%d</b> <span style="color:%s">of %d pts</span></span>'
      '<span style="display:flex;gap:6px;flex-wrap:wrap">%s</span><span style="display:flex;gap:8px;align-items:center;justify-content:flex-end">%s</span></div>')%(LINE,sel,av(n),n,MUT,role,bar(load*0.3,load*0.7 if load<=cap else cap*0.7,max(0,load-cap)*0.0+max(0,load-cap)*1.0 if False else 0,cap) if False else bar(min(load,cap)*0.3,min(load,cap)*0.7,max(0,load-cap),cap),load,MUT,cap,sig,spark(vals))
hdr = ''.join('<span role="columnheader" style="font-size:12px;line-height:16px;font-weight:500;color:%s">%s</span>'%(MUT,x) for x in ['Member','Load this week','Open','Strain signals','Last 8 weeks'])
table = ('<div role="grid" aria-label="Team load" style="flex:1;min-width:0;border-top:1px solid %s"><div role="row" style="height:40px;padding:0 12px;display:grid;grid-template-columns:160px 150px 84px minmax(0,1fr) 72px;gap:0 16px;align-items:center;border-bottom:1px solid %s">%s</div>'%(LINE,LINE,hdr)
  + row('Priya Nair','Engineer',13,10,3,[('Over 3 weeks running','r'),('No day off in 18 days','r'),('11 overdue','a')],[8,9,11,12,13,12,13,13])
  + row('Maya Okafor','Project lead',11,10,1,[('Over 2 weeks running','r'),('1 overdue','n')],[7,8,8,9,9,10,11,11])
  + row('Daniel Reyes','Product designer',8,10,0,[('Near capacity','a')],[6,7,8,8,7,8,8,8])
  + row('Emeka Obi','Engineer',7,10,0,[],[5,6,6,7,6,7,7,7])
  + row('Tomas Silva','Engineer',6,10,0,[('Back from leave 22 Dec','b')],[5,5,0,0,6,6,6,6])
  + row('Hana Kimura','Operations',3,10,0,[],[3,3,4,3,3,3,3,3]) + '</div>')
def line(label,val,kind='n',sub=''):
    return '<div style="display:flex;align-items:flex-start;gap:12px;padding:12px 0;border-bottom:1px solid %s"><div style="flex:1"><div style="font-size:14px;line-height:20px;font-weight:500">%s</div><div style="font-size:12px;line-height:16px;color:%s">%s</div></div>%s</div>'%(LINE,label,MUT,sub,chip(val,kind))
panel = ('<aside aria-label="Priya Nair" style="width:372px;flex:none;border:1px solid %s;border-radius:8px;background:#fff;padding:16px;align-self:flex-start">'%LINE
  + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">%s<span style="font-size:16px;font-weight:600">Priya Nair</span><span style="margin-left:auto;font-size:12px;color:%s">Visible to Priya and managers</span></div>'%(av('Priya Nair'),MUT)
  + '<div style="display:flex;gap:16px;border-bottom:1px solid %s;height:40px;margin:0 -16px 0;padding:0 16px"><span style="border-bottom:2px solid transparent;color:%s;font-size:14px;font-weight:500;line-height:38px">Workload</span><span style="border-bottom:2px solid %s;font-size:14px;font-weight:500;line-height:38px">Wellbeing</span><span style="border-bottom:2px solid transparent;color:%s;font-size:14px;font-weight:500;line-height:38px">Objectives</span></div>'%(LINE,MUT,INK,MUT)
  + line('Over capacity 3 weeks in a row','Streak 3','r','13, 12, 13 pts against 10. The target is no more than 1 week in a row.')
  + line('No day without due work since 8 Dec','18 days','r','Nothing is due on Sat 13, Sun 14, Sat 20, Sun 21 only because the owner moved them. Suggest a rest day.')
  + line('Overdue pile','11 tasks','a','Oldest is 14 days late. 8 of 11 are in Meridian patient portal.')
  + line('Work logged after 20:00 (opt in by Priya)','6 of 10 days','a','Shown only if Priya turned it on. Never used in a score.')
  + '<div style="padding:12px 0;font-size:14px;font-weight:500">What would help</div>'
  + '<div style="display:flex;flex-direction:column;gap:8px">'
  + '<div style="display:flex;align-items:center;gap:8px;border:1px solid %s;border-radius:6px;padding:8px 12px"><span style="flex:1;font-size:14px;line-height:20px">Move 3 tasks (8 pts) to Tomas Silva, who is at 60%%</span>%s</div>'%(LINE,btn('Review'))
  + '<div style="display:flex;align-items:center;gap:8px;border:1px solid %s;border-radius:6px;padding:8px 12px"><span style="flex:1;font-size:14px;line-height:20px">Block Fri 8 Jan as a rest day, move 2 tasks due then</span>%s</div>'%(LINE,btn('Plan'))
  + '<div style="display:flex;align-items:center;gap:8px;border:1px solid %s;border-radius:6px;padding:8px 12px"><span style="flex:1;font-size:14px;line-height:20px">Start a 1:1 note about workload with Priya</span>%s</div></div>'%(LINE,btn('Open note'))
  + '</aside>')
body = title('2 members over capacity, one for 3 weeks', btn('Set capacity')+btn('Rebalance',True)) + \
  '<div style="display:flex;gap:16px;align-items:flex-start">'+table+panel+'</div>'+ \
  note('Proposal G01 Strain signals. Streak, no-rest and overdue pile come from data the app already has (due dates, capacity per week). After-hours needs an opt in per person and is off by default. Signals are chips, not scores, and every chip says why.')
write('Workload-gap-strain-1440.dc.html', body, 900)
