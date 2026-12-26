window.__msgs=[];window.__logs=[];window.ReactNativeWebView={postMessage:m=>window.__msgs.push(JSON.parse(m))};
window.addEventListener('error',e=>__logs.push('error:'+e.message));
for(const k of ['warn','error']){const f=console[k];console[k]=(...a)=>{__logs.push(k+':'+a.join(' '));f.apply(console,a)}}
window.__terms=[];window.__pages={add:0,remove:0};window.__gl={};
{let T;Object.defineProperty(window,'Terminal',{configurable:true,get:()=>T,set(v){T=class extends v{constructor(o){super(o);__terms.push(this)}}}})}
{let A;Object.defineProperty(window,'WebglAddon',{configurable:true,get:()=>A,set(v){A={WebglAddon:class extends v.WebglAddon{constructor(...a){super(...a);window.__addon=this;this.onAddTextureAtlasCanvas?.(()=>__pages.add++);this.onRemoveTextureAtlasCanvas?.(()=>__pages.remove++)}}}}})}
for(const k of ['bufferSubData','bufferData','texImage2D','texSubImage2D','drawElementsInstanced']){const p=WebGL2RenderingContext.prototype,f=p[k];p[k]=function(...a){__gl[k]=(__gl[k]||0)+1;return f.apply(this,a)}}
window.__raf={ms:0,n:0};{const r=window.requestAnimationFrame.bind(window);window.__rawRaf=r;window.requestAnimationFrame=cb=>r(t=>{const s=performance.now();try{cb(t)}finally{__raf.ms+=performance.now()-s;__raf.n++}})}
