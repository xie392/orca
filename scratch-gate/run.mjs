import {chromium,webkit} from 'playwright';import fs from 'node:fs'
const {BR='chromium',COLS='45',N='20',V='old,old2,A,P,C',OUT='out.json'}=process.env,vs=V.split(','),R=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),work=R('w.js'),out=[]
const b=await({chromium,webkit})[BR].launch()
for(let i=-1;i<+N;i++){const o=vs.map((_,k)=>vs[(k+i+1)%vs.length]);if(i&1)o.reverse();const rec={}
for(const v of o){const p=await b.newPage({viewport:{width:1800,height:900}});await p.setContent('<div id=a></div>');await p.addScriptTag({content:R(v+'.js')});await p.addScriptTag({content:work})
rec[v]=await p.evaluate(async cols=>{const o={};for(const k in WORK){const d=WORK[k](),t=new Terminal({cols,rows:38,scrollback:5000,allowProposedApi:true});t.open(document.getElementById('a'));const U=Unicode11Addon.Unicode11Addon||Unicode11Addon;t.loadAddon(new U());t.unicode.activeVersion='11';const a=[];for(let i=0;i<8;i++){const s=performance.now();await new Promise(r=>t.write(d,r));a.push(performance.now()-s);await new Promise(r=>setTimeout(r,250))}a.splice(0,2);a.sort((x,y)=>x-y);o[k]=(a[2]+a[3])/2;t.dispose()}return o},+COLS);await p.close()}
if(i>=0)out.push(rec)}
fs.writeFileSync(OUT,JSON.stringify({BR,cols:COLS,version:b.version(),out}));await b.close()
