import json,io,re,os,sys
SKIP=set(sys.argv[1:])
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','project'))
d=json.load(io.open('canvas.json',encoding='utf-8')); b=d['boards']
ALIAS={'Ask':'Memory'}
TITLES={'Roadmap':'Project roadmap and blockers','Scope':'Scope section options','Components':'Common components','Decisions':'Decisions','Context':'Project context and rules','Connect':'Connect your own AI (MCP)','Memory':'Project memory and the assistant','Work':'Work list, board and timeline','Create':'Create, presets and templates','Portfolio':'Projects as a portfolio','Objectives':'Objectives and key results','Insights':'Insights across projects'}
NOTE={'Shell':'t-shell','Record':'t-record','Inbox':'t-inbox','Home':'t-home','Setup':'t-setup','Note':'t-note','Notes':'t-notes','Tasks':'t-tasks','TaskPage':'t-taskpage','Feature':'t-feature'}
def size(f):
    t=io.open(f,encoding='utf-8').read()
    m=re.search(r'"\$preview"\s*:\s*\{\s*"width"\s*:\s*(\d+)\s*,\s*"height"\s*:\s*(\d+)',t)
    return int(m.group(1)),int(m.group(2)),re.search(r'<title>(.*?)</title>',t).group(1)
for f in sorted(os.listdir('.')):
    if not f.endswith('.dc.html') or f=='Main.dc.html': continue
    fam=ALIAS.get(f.split('-')[0],f.split('-')[0])
    if fam in('People','Flow') or fam in SKIP or f.split('-')[0] in SKIP: continue
    w,h,ti=size(f)
    if f in b: b[f]['w']=w; b[f]['h']=h
    else:
        row=[k for k in b if ALIAS.get(k.split('-')[0],k.split('-')[0])==fam and b[k].get('page')=='screens']
        x=max(b[k]['x']+b[k]['w'] for k in row)+80 if row else 0
        y=b[row[0]]['y'] if row else 10**9
        b[f]={'x':x,'y':y,'w':w,'h':h,'title':ti,'page':'screens'}
        d['order'].append(f); print('new',f)
fams={}
for k,v in b.items():
    if v.get('page')=='screens': fams.setdefault(ALIAS.get(k.split('-')[0],k.split('-')[0]),[]).append(k)
order=sorted(fams,key=lambda f:min(b[k]['y'] for k in fams[f]))
y=0
for f in order:
    for k in fams[f]: b[k]['y']=y
    nid=NOTE.get(f,'t-'+f.lower())
    if nid not in d['notes']: d['notes'][nid]={'x':0,'y':0,'text':TITLES.get(f,f),'kind':'title1','maxW':3000,'page':'screens'}
    d['notes'][nid]['y']=y-300
    d['notes'][nid]['maxW']=max(b[k]['x']+b[k]['w'] for k in fams[f])
    y+=max(b[k]['h'] for k in fams[f])+500
json.dump(d,io.open('canvas.json','w',encoding='utf-8'),indent=1,ensure_ascii=False)
print(order)
