// node pages.mjs <out> <new repo> <old repo> <mid repo>: one page, three engines
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
const [out,neu,old,mid]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true})
const G='/mobile/src/terminal/document/terminal-webview-engine.generated.ts',M=neu+'/mobile/',esbuild=createRequire(M+'package.json')('esbuild')
const entry=`import { Terminal } from '@xterm/xterm';import { Unicode11Addon } from '@xterm/addon-unicode11';import { WebglAddon } from '@xterm/addon-webgl';window.Terminal=Terminal;window.Unicode11Addon={Unicode11Addon};window.WebglAddon={WebglAddon}`
// p*: the served page's engine, from the packages' built lib files with that build's options
const served=async (repo,tag)=>{const r=await esbuild.build({stdin:{contents:entry,resolveDir:repo+'/mobile'},bundle:true,format:'iife',minify:true,target:'es2022',write:false,metafile:true});console.log(tag,Object.keys(r.metafile.inputs).filter(f=>/xterm/.test(f)).join(' '));if(/Buffer\.(from|alloc)|HEADLESS/.test(r.outputFiles[0].text))throw new Error('fast path in served engine');const f=`${process.cwd()}/engine-${tag}.tmp.ts`;fs.writeFileSync(f,'export const XTERM_ENGINE_JS = '+JSON.stringify(r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')));return f}
for(const [name,file] of [['old',old+G],['mid',mid+G],['new',neu+G],['pold',await served(old,'old')],['pnew',await served(neu,'new')]]){
 const r=await esbuild.build({stdin:{contents:`export {xtermWebViewSource} from './src/terminal/document/native-terminal-html'`,resolveDir:M,loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'p',setup(b){b.onResolve({filter:/mobile-i18n$/},()=>({path:'i18n',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const translate=(k,d)=>d'}));b.onResolve({filter:/terminal-webview-engine\.generated$/},()=>({path:file}))}}]})
 const m=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'))
 fs.writeFileSync(`${out}/${name}.html`,m.xtermWebViewSource({textScale:1,fontStyle:{font:'system',weight:300,lineHeight:1},shown:true}).html)
 const g=fs.readFileSync(file);console.log(name,g.length,createHash('sha256').update(g).digest('hex'))}
fs.copyFileSync(out+'/pold.html',out+'/pold2.html')
fs.copyFileSync(out+'/old.html',out+'/old2.html')
