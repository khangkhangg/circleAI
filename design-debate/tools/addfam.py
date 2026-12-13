import json,io,re,os,sys
# usage: addfam.py <Prefix> "<Row title>" "<note id>"
pre,title,nid=sys.argv[1:4]
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','project'))
d=json.load(io.open('canvas.json',encoding='utf-8'))
b=d['boards']
scr=[k for k,v in b.items() if v.get('page')=='screens']
y=max(b[k]['y']+b[k]['h'] for k in scr)+500 if scr else 0
files=sorted(f for f in os.listdir('.') if f.startswith(pre+'-') and f.endswith('.dc.html'))
files.sort(key=lambda f:(0 if f.endswith('-rivals.dc.html') else 1,f))
x=0;first=True;new=[]
for f in files:
    t=io.open(f,encoding='utf-8').read()
    m=re.search(r'"\$preview"\s*:\s*\{\s*"width"\s*:\s*(\d+)\s*,\s*"height"\s*:\s*(\d+)',t)
    w,h=int(m.group(1)),int(m.group(2))
    ti=re.search(r'<title>(.*?)</title>',t).group(1)
    if f not in b: new.append(f)
    b[f]={'x':x,'y':y,'w':w,'h':h,'title':ti,'page':'screens'}
    if f not in d['order']: d['order'].append(f)
    x+=w+(80 if first else 80); first=False
    if f.endswith('-rivals.dc.html'): x=2080
d['notes'][nid]={'x':0,'y':y-300,'text':title,'kind':'title1','maxW':max(x,2000),'page':'screens'}
json.dump(d,io.open('canvas.json','w',encoding='utf-8'),indent=1,ensure_ascii=False)
print(json.dumps(['project/'+f for f in files]))
