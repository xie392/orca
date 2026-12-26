(async()=>{
const host=m=>webkit.messageHandlers.host.postMessage(m),sleep=ms=>new Promise(r=>setTimeout(r,ms)),out={ua:navigator.userAgent,text:__TEXT,s:{}}
try{
const E='\x1b[',L=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('\r\n')+'\r\n',lorem='lorem ipsum dolor sit amet consectetur '
const block={mixed:()=>L(20000,i=>`${E}${31+i%6}mline ${i}${E}0m `+lorem.repeat(1+i%4)+(i%5?'':'日本語')),plain:()=>L(22000,i=>`line ${i} `+lorem.repeat(1+i%4)),emoji:()=>L(20000,i=>'e\u0301te\u0301 é ñ 😀🚀 👩‍💻 🇯🇵 ❤️ naïve '+i)}[__TEXT]()
for(let i=0;i<300&&!__msgs.some(m=>m.type==='web-ready');i++)await sleep(50)
if(!__msgs.some(m=>m.type==='web-ready'))throw new Error('no web-ready '+__logs.join())
window.postMessage(JSON.stringify({type:'init',id:1,cols:45,rows:38,initialData:'$ \r\n',scrollbackRows:5000,frame:{width:innerWidth,height:innerHeight}}),'*');await sleep(800)
const t=__terms.at(-1);t.options.cursorBlink=false;if(t.cols!==45)throw new Error('cols '+t.cols)
const foot=async k=>out.s[k]=await host({t:'foot'})
while(Date.now()<__AT-500)await sleep(100)
await foot('idle');const s=performance.now();let n=0
// 50M characters in 64K chunks, each a new string as a network message would be
while(n<50e6)for(let i=0;i<block.length&&n<50e6;i+=65536){const c=JSON.parse(JSON.stringify(block.slice(i,i+65536)));n+=c.length;await new Promise(r=>t.write(c,r))}
out.ms=performance.now()-s;const e=Date.now();await foot('end')
for(const k of [5,20,60,120,300]){while(Date.now()<e+k*1000)await sleep(Math.min(5000,Math.max(1,e+k*1000-Date.now())));await foot('s'+k)}
out.len=t.buffer.normal.length
}catch(e){out.err=String(e)+(e&&e.stack)}
await host({t:'done',data:JSON.stringify(out)})
})()
