import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { getDatabase, onValue, ref } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';

if (!new URLSearchParams(location.search).has('artmug-verify')) {
  const config = window.SAN_FIREBASE_CONFIG;
  const database = getDatabase(initializeApp(config));
  const stopTheme=subscribeTheme(database,ref,onValue);
  window.addEventListener('pagehide',event=>{if(!event.persisted)stopTheme()});
  const roots = new Map();
  const supportedStatuses = new Set(['available', 'deadline', 'holiday', 'closed']);

  function watch(path, apply) {
    onValue(ref(database, path), snapshot => apply(snapshot.val()), error => {
      console.warn('샨 Firebase 데이터 읽기 실패', path, error.code);
    });
  }

  watch('callendar-setting', data => {
    const dates = Object.fromEntries(Object.entries(data?.dates || {}).filter(([date, status]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) && supportedStatuses.has(status)));
    window.SanPage.update({calendar: {defaultStatus: 'available', dates}});
  });

  for (const path of ['image-category', 'youtube-category']) {
    watch(path, data => {
      roots.set(path, data);
      const image = roots.get('image-category');
      const video = roots.get('youtube-category');
      if (image?.portfolioV2?.version !== 2 && roots.size < 2) return;
      const portfolio = image || video ? ArtmugPortfolio.read(video, image, 'image') : window.SAN_PAGE_DATA.portfolio;
      window.SanPage.update({portfolio});
    });
  }

  watch('main-page/artmugUrl', value => {
    window.SAN_PAGE_DATA.artmugUrl = typeof value === 'string' ? value : '';
  });
}

function subscribeTheme(db, ref, onValue) {
  let parentOrigin, route, latest, last, revision=0, stopped=false;
  try { parentOrigin=new URL(document.referrer).origin; } catch {}
  const canPost=parent!==window && ['https://artmug.kr','https://www.artmug.kr','https://m.artmug.kr'].includes(parentOrigin);
  function send(){
    if(canPost && last!==undefined)parent.postMessage({channel:'artmug-embed-v1',type:'commission-theme',theme:last},parentOrigin);
  }
  // The outer script can attach after the first database response.
  function handshake(event){
    if(event.source===parent && event.origin===parentOrigin && event.data?.channel==='artmug-embed-v1' && event.data.type==='context'){
      try{
        const url=new URL(event.data.url);
        if(url.origin!==parentOrigin)return;
        route=url;
      }catch{return;}
      window.removeEventListener('message',handshake);
      if(latest!==undefined)render(latest);
    }
  }
  if(canPost){
    window.addEventListener('message',handshake);
    parent.postMessage({channel:'artmug-embed-v1',type:'ready'},parentOrigin);
  }
  async function render(value){
    const turn=++revision;
    try {
      latest=value;
      const {applyTheme,themeForDevice}=await import('./theme-engine.js?v=2');
      if(stopped || turn!==revision)return;
      const selected=themeForDevice(value,route);
      last=applyTheme(selected,'main')?selected:null;
      send();
    } catch { console.warn('테마 모듈을 불러오지 못했습니다.'); }
  }
  const off=onValue(ref(db,'theme'),snap=>render(snap.val()),()=>render(null));
  return ()=>{ stopped=true; off(); window.removeEventListener('message',handshake); };
}
