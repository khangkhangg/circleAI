from gen_wlgaps import *
def sel(t, w=160):
    return '<span style="display:inline-flex;align-items:center;justify-content:space-between;gap:8px;height:32px;box-sizing:border-box;padding:0 12px;border:1px solid #85857F;border-radius:6px;background:#fff;font-size:14px;font-weight:500;min-width:%dpx">%s<span style="color:%s">&#9662;</span></span>'%(w,t,MUT)
def lbl(t): return '<div style="font-size:12px;line-height:16px;font-weight:500;color:%s;margin:12px 0 4px">%s</div>'%(MUT,t)
# ---------- B2 capacity, leave, holidays
days=['Mon 21','Tue 22','Wed 23','Thu 24','Fri 25','Sat 26','Sun 27']
def cell(t,k):
    c={'w':('#F5F5F2',INK),'l':(TINT,BLUE),'h':('#EEEEEA',MUT),'p':(AMBBG,AMB),'o':('transparent','#8E8E88')}[k]
    return '<span style="width:56px;height:28px;border-radius:6px;background:%s;color:%s;font-size:12px;line-height:28px;text-align:center;display:inline-block;font-weight:500">%s</span>'%(c[0],c[1],t)
def rw(n,vals):
    return '<div style="display:flex;align-items:center;gap:8px;min-height:40px;border-bottom:1px solid %s"><span style="width:168px;display:flex;align-items:center;gap:8px;font-size:14px">%s%s</span>%s<span style="width:88px;text-align:right;white-space:nowrap;font-size:13px;font-variant-numeric:tabular-nums"><b style="font-weight:500">%s</b></span></div>'%(LINE,av(n),n,''.join(cell(a,b) for a,b in vals),CAPS[n])
CAPS={'Priya Nair':'6 of 6 pts','Tomas Silva':'0 of 0 pts','Hana Kimura':'6 of 6 pts','Clara Novak':'3 of 3 pts'}
def sum_(v): return '%s pts'%sum({'8':2,'4':1,'6':1.2}.get(a.replace('h',''),0) if False else 0 for a,b in v) if False else ''
grid=''.join(rw(n,v) for n,v in [
 ('Priya Nair',[('2','w'),('2','w'),('2','w'),('Holiday','h'),('Holiday','h'),('Rest','o'),('Rest','o')]),
 ('Tomas Silva',[('Leave','l'),('Leave','l'),('Leave','l'),('Holiday','h'),('Holiday','h'),('Rest','o'),('Rest','o')]),
 ('Hana Kimura',[('2','w'),('2','w'),('2','w'),('Holiday','h'),('Holiday','h'),('Rest','o'),('Rest','o')]),
 ('Clara Novak',[('1','w'),('1','w'),('1','w'),('Holiday','h'),('Holiday','h'),('Rest','o'),('Rest','o')])])
hd='<div style="display:flex;gap:8px;padding-left:176px;height:32px;align-items:center">'+''.join('<span style="width:56px;text-align:center;font-size:12px;color:%s">%s</span>'%(MUT,d) for d in days)+'<span style="width:88px;text-align:right;font-size:12px;color:%s">Capacity</span></div>'%MUT
left = card(h('Capacity for 21 to 27 Dec',16,600,INK,4)+'<div style="font-size:12px;color:%s;margin-bottom:8px">Capacity is points per working day times days at work. Holidays and leave take days out, so a short week is not a red week.</div>'%MUT+hd+grid.replace('></div><div',' ></div><div'),16,'flex:1;min-width:0')
def rowc(a,b): return '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid %s"><div style="flex:1"><div style="font-size:14px;font-weight:500;line-height:20px">%s</div><div style="font-size:12px;color:%s;line-height:16px">%s</div></div></div>'%(LINE,a,MUT,b)
right = '<div style="width:372px;flex:none;display:flex;flex-direction:column;gap:16px">'+card(h('Tomas Silva',16,600,INK,8)+lbl('Hours per week')+sel('32 hours (part time)',200)+lbl('Working days')+'<div style="display:flex;gap:6px">'+''.join('<span style="width:36px;height:32px;border-radius:6px;border:1px solid %s;background:%s;color:%s;font-size:13px;line-height:30px;text-align:center">%s</span>'%(BLUE if i<4 else LINE,TINT if i<4 else '#fff',BLUE if i<4 else MUT,d) for i,d in enumerate(['M','T','W','T','F','S','S']))+'</div>'+lbl('Time off')+rowc('Mon 21 to Wed 23 Dec','Annual leave, 3 days. Added by Tomas, no approval needed')+rowc('Mon 11 to Fri 15 Jan','Planned. Capacity that week is 0 pts')+'<div style="padding-top:12px">'+btn('Add time off')+'</div>')+card(h('Workspace holidays',16,600,INK,4)+'<div style="font-size:12px;color:%s;margin-bottom:8px">Pick a country once. Everyone gets those days off unless set otherwise.</div>'%MUT+sel('Vietnam, 2026 and 2027',240)+rowc('Thu 24 and Fri 25 Dec','Christmas, 2 days')+rowc('Thu 1 Jan 2027','New Year, 1 day')+rowc('Tet, 5 to 11 Feb 2027','7 days'))+'</div>'
body=title('Capacity and time off',btn('Cancel')+btn('Save',True))+'<div style="display:flex;gap:16px;align-items:flex-start">'+left+right+'</div>'+note('Proposal G02 Time off, holidays and part-time capacity. Today capacity is one number per person per week and a week off has to be typed by hand. Here the week is built from days at work, so the load bar, Rebalance and the strain chips all read the same capacity. Time off a member adds shows on the Team load strip and is never asked about by reason.')
write('Workload-gap-timeoff-1440.dc.html',body,960)
