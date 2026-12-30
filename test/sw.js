// Keep a coherent release until the last open game closes. Saves live in localStorage.
importScripts('./cache-map.js');
const prefix='payday-portrait-';
const name=prefix+release;
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href));
const isOptionalArt=url=>url.includes('banner-atlas')||url.includes('/film/');
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(name);
    // Bound downloads on slower phones. Previously viewed resources can use the HTTP cache.
    const queue=Array.from(urls).filter(url=>!isOptionalArt(url));
    // Revalidate styles when installing a release, even on a warm HTTP cache.
    for(let i=0;i<queue.length;i+=6){
      const batch=queue.slice(i,i+6).map(url=>url.endsWith('.css')?new Request(url,{cache:'no-cache'}):url);
      await cache.addAll(batch);
    }
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
async function respond(request,url){
  const cache=await caches.open(name);
  const response=await cache.match(url);
  if(!response){
    const live=await fetch(request);
    if(live.status===200&&isOptionalArt(url)){
      // A full device cache must not hide artwork already downloaded.
      try{await cache.put(url,live.clone())}catch{}
    }
    return live;
  }
  // Safari seeks even in short inline MP4 and M4A clips.
  const range=request.headers.get('Range');
  if(!range || !/\.(mp4|m4a)$/.test(url))return response;
  const m=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!m||(!m[1]&&!m[2]))return response;
  const bytes=await response.arrayBuffer(), size=bytes.byteLength;
  const first=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  const last=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
  if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(bytes.slice(first,last+1),{status:206,headers:{
    'Content-Type':response.headers.get('Content-Type'),'Accept-Ranges':'bytes',
    'Content-Length':String(last-first+1),'Content-Range':'bytes '+first+'-'+last+'/'+size
  }});
}
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET')return;
  const url=new URL(r.url);
  if(url.origin!==self.location.origin)return;
  if(r.mode==='navigate'||(url.pathname.endsWith('/ui.js')&&url.search==='?edition=personal'))url.search='';
  if(url.pathname.endsWith('/jy-games.js')&&['?release=100','?release=101'].includes(url.search))url.search='';
  for(const entry of ['/play','/play-100','/play-101']){
    if(url.pathname.endsWith(entry))url.pathname+='.html';
  }
  const target=url.href===self.registration.scope?new URL('index.html',url).href:url.href;
  if(urls.has(target))event.respondWith(respond(r,target));
});
