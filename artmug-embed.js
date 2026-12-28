// 아트머그 부모 문서에서 실행합니다. iframe과 동일한 배포에 함께 게시됩니다.
(() => {
  const script = document.currentScript;
  if (!script?.src) return;
  const siteBase = new URL(".", script.src);
  const siteOrigin = siteBase.origin;
  // 편집기가 감싼 문단이 있어도 스크립트 앞의 같은 사이트 iframe을 찾습니다.
  const frame = Array.from(document.getElementsByTagName('iframe')).reverse().find(candidate => {
    if (!(script.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_PRECEDING)) return false;
    try { const url = new URL(candidate.src); return url.origin === siteOrigin && url.pathname.startsWith(siteBase.pathname); } catch (_) { return false; }
  });
  const attached = Symbol.for('artmug.embed.bridge');
  if (!frame || frame[attached]) return;
  frame[attached] = true;
  const frameURL = new URL(frame.src);
  const origin = frameURL.origin;
  const fullHeight = frameURL.searchParams.get('embed') === 'full';
  const channel = 'artmug-embed-v1';
  const query = new URLSearchParams(location.search);
  const themeTarget = ['https://artmug.kr','https://www.artmug.kr','https://m.artmug.kr'].includes(location.origin)
    && query.get('channel')==='view'
    && frameURL.origin===siteBase.origin
    && frameURL.pathname.replace(/index\.html$/,'')===siteBase.pathname;
  const mobilePage=themeTarget && (location.pathname.startsWith('/m/') || location.hostname==='m.artmug.kr');
  let themeVersion=0;
  async function receiveTheme(value){
    const version=++themeVersion;
    try {
      const {applyTheme,themeForDevice}=await import(new URL('theme-engine.js?v=outer1',siteBase).href);
      value=themeForDevice(value,location);
      if(version!==themeVersion || (!mobilePage && !frame.isConnected) || !applyTheme(value,'artmug')) return;
      // The native logo has an orange matte. Keep the original image, alt text and link.
      // These rules share the theme's lifetime and disappear together on OFF/reset.
      const style=document.getElementById('artmug-commission-theme');
      const {accent,end,angle,gradient,onAccent,line,surface,ink,muted}=value.settings;
      if(![accent,end,onAccent,line,surface,ink,muted].every(c=>typeof c==='string' && /^#[0-9a-f]{6}$/i.test(c)) || !Number.isInteger(angle))return;
      const paint=gradient?'linear-gradient('+angle+'deg,'+accent+','+end+')':accent;
      style.textContent+=`
        #topUtil,body.sub #top_menu{isolation:isolate}
        #topUtil #logo img,body.sub #top_menu>div>ul>a>img{
          filter:grayscale(1) brightness(.68) contrast(3.1)!important;
          mix-blend-mode:screen!important
        }
        #topUtil #topbtn1,#topUtil #topbtn2{background:rgba(0,0,0,.14)!important;color:${onAccent}!important}
        #topUtil #topbtn2{background:rgba(0,0,0,.07)!important}
        #topUtil :is(#topbtn1,#topbtn2):hover{background:rgba(0,0,0,.24)!important}
        #wrapBody #goods_head{background:transparent!important}
        #goodsOrder .head,#goodsInfo .head{background:${paint}!important;color:${onAccent}!important}
        #goodsOrder .btn_qna{box-shadow:inset 0 0 0 1.5px currentColor}
        #goodsOrder .btn_qna,#goodsOrder .btn_order{border-radius:12px}
        #goodsOrder .btn_qna:hover,#goodsOrder .btn_order:hover{filter:brightness(.94)}

        /* The mobile header has its own solid layer and three orange-backed icons. */
        body.sub #top_menu>div{background:transparent!important}
        body.sub #header .badge_top{background:${surface}!important;color:${accent}!important}
        body.sub #goodsName .left,body.sub #goodsDetail .copyr,body.sub #goodsOpQty .vat_guide{color:${muted}!important}
        body.sub #writerInfo #wrInfo_detail .orange b,body.sub #goodsOpQty .tPrice span{color:${accent}!important}
        body.sub #writerInfo #receive_Y:has(>img[src$="/icon_receive_y.png"]){
          isolation:isolate;background:${paint}!important;border-radius:6px;overflow:hidden
        }
        body.sub #writerInfo #receive_Y>img[src$="/icon_receive_y.png"]{
          display:block;filter:grayscale(1) brightness(.68) contrast(3.1) invert(1)!important;mix-blend-mode:screen!important
        }
        body.sub #select_option .folder_open,body.sub #goodsMoreInfo .folder_link,
        body.sub #goodsOpQty .add_price dl:nth-child(2),body.sub #writerInfo .bill_mark{
          background-color:color-mix(in srgb,${accent} 8%,${surface})!important;
          color:${accent}!important;border-color:${line}!important
        }
        body.sub #goodsMoreInfo .folder_link :is(a,span,em){color:${accent}!important}
        body.sub #goodsOpQty :is(select,input,.add_price),body.sub #goodsDetail .btn_open{
          background-color:${surface}!important;border-color:${line}!important;color:${ink}!important
        }
        body.sub #goodsOpQty .goodsOpListDiv,body.sub #goodsInfo ol{border-color:${line}!important}
        body.sub #goodsOpQty .goodsOpListDiv div,body.sub #goodsInfo dl{color:${ink}!important}
        body.sub #goodsOpQty :is(.btn1,.btn2,.add_price,select),body.sub #goodsDetail .btn_open_btn{
          border-radius:10px;overflow:hidden
        }
        body.sub #goodsDetail .btn_open_btn{
          background:${paint}!important;color:${onAccent}!important;border-color:${accent}!important
        }
        body.sub #goodsOpQty :is(.btn1,.btn2):active,body.sub #goodsMoreInfo .folder_link:active{filter:brightness(.94)}
        body.sub :is(#goodsName,#writerInfo,#select_option){
          margin:10px 2.5%;border-radius:14px;box-shadow:0 0 0 1px ${line}
        }
        body.sub #writerInfo :is(#wrInfo,#wrInfo_detail),body.sub #select_option .folder_open{border-radius:inherit}
        body.sub #select_option .folder_open{border-bottom-left-radius:0;border-bottom-right-radius:0}
        body.sub #goodsName,body.sub #writerInfo #wrInfo_detail{border-bottom:0}
        body.sub #goodsDetail{border-radius:14px}
      `;
    }catch{ console.warn('아트머그 테마를 불러오지 못했습니다.'); }
  }
  if(mobilePage){
    // 모바일 외부 화면은 iframe 로딩 여부와 무관하게 공개 테마를 읽습니다.
    // 이후 들어온 실시간 변경(OFF/초기화 포함)을 느린 응답이 덮어쓰지 않도록 합니다.
    let request=0;
    async function readMobileTheme(){
      const turn=++request, before=themeVersion;
      try{
        const response=await fetch('https://syan-1a87f-default-rtdb.firebaseio.com/theme.json',{
          cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'
        });
        if(!response.ok)return;
        const value=await response.json();
        if(turn===request && before===themeVersion)await receiveTheme(value);
      }catch{ /* The iframe can still supply the live theme. */ }
    }
    readMobileTheme();
    window.addEventListener('pageshow',event=>{if(event.persisted)readMobileTheme()});
    window.addEventListener('online',readMobileTheme);
  }
  // 자식 페이지가 아직 로드되지 않았어도 PC→모바일 이동의 표식을 이어갑니다.
  let boardEntry=false;
  try{const u=new URL(location.href),uid=u.searchParams.get('uid');if(uid&&/(^|\.)artmug\.kr$/.test(u.hostname)){const key='artmug-board:'+uid,old=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);if(u.searchParams.get('no_vcnt')==='1'){sessionStorage.setItem(key,JSON.stringify({at:Date.now()}));boardEntry=true;}else if(old&&Date.now()-old.at<=15000){sessionStorage.setItem(key,JSON.stringify(old));boardEntry=true;}}}catch{boardEntry=new URL(location.href).searchParams.get('no_vcnt')==='1';}

  let inquiryLoader;
  function loadInquiry(){
    if(window.HanxinInquiry)return Promise.resolve();
    if(!inquiryLoader)inquiryLoader=new Promise((resolve,reject)=>{
      const el=document.createElement('script');el.src=new URL('./inquiry-ui.js',script.src).href;
      el.onload=()=>window.HanxinInquiry?resolve():reject(new Error('문의 UI 로드 실패'));
      el.onerror=reject;document.head.append(el);
    }).catch(error=>{inquiryLoader=null;throw error;});
    return inquiryLoader;
  }
  let scheduled = false, overlay = null, oldOverflow = '', previousFocus = null;
  function post(type, data = {}) {
    frame.contentWindow?.postMessage({channel, type, ...data}, origin);
  }
  // 읽기 전용. PC는 커스텀 선택 상자, 모바일은 기본 select를 사용합니다.
  function readPriceOptions() {
    const groups = new Map();
    const seen = new Set();
    function add(value) {
      const parts = /^(\d+)::(.+)::(-?\d+)::\d+$/.exec(value);
      if (!parts || seen.has(parts[1])) return;
      const split = parts[2].indexOf(' / ');
      if (split < 1) return;
      const category = parts[2].slice(0,split).trim();
      const name = parts[2].slice(split+3).trim();
      const amount = Number(parts[3]);
      if (!category || !name || !Number.isSafeInteger(amount)) return;
      seen.add(parts[1]);
      if (!groups.has(category)) groups.set(category,[]);
      groups.get(category).push([name, amount]);
    }
    for (const option of document.querySelectorAll('#select_option select.opSelect option, #goodsOrder select.opSelect option')) {
      add(option.value);
    }
    for (const script of document.querySelectorAll('#goodsOrder #optionDiv script')) {
      // addItem의 두 번째 인수만 읽고 페이지의 스크립트는 실행하지 않습니다.
      for (const match of script.textContent.matchAll(/\.addItem\([^\r\n]*?,\s*(['"])(\d+::[^\r\n]*?::-?\d+::\d+)\1\s*\)/g)) {
        add(match[2].replace(/\\(['"\\])/g,'$1'));
      }
    }
    return Array.from(groups);
  }
  function sendPrices() {
    if (document.readyState === 'loading') return;
    post('price-options', {groups:readPriceOptions()});
  }
  document.addEventListener('DOMContentLoaded',sendPrices,{once:true});
  frame.addEventListener('load',sendPrices);
  function report() {
    scheduled = false;
    if (!fullHeight) {
      const height = Math.max(320, Math.min(900, window.innerHeight - 24));
      frame.style.height = height + 'px';
      frame.style.minHeight = '0';
    }
    const rect = frame.getBoundingClientRect();
    post('context',{url:location.href,boardEntry});
    post('viewport', {
      fullHeight,
      frameTop:rect.top,
      top: Math.max(0, -rect.top),
      visibleHeight: Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(0, rect.top))
    });
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(report); }
  }
  function closeOverlay() {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    document.documentElement.style.overflow = oldOverflow;
    previousFocus?.focus?.({preventScroll:true});
    post('lightbox-closed');
  }
  function openOverlay(src, alt) {
    let url;
    try { url = new URL(src); if (url.protocol !== 'https:') return; } catch (_) { return; }
    closeOverlay();
    previousFocus = document.activeElement;
    oldOverflow = document.documentElement.style.overflow;
    overlay = document.createElement('div');
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label', '포트폴리오 이미지 확대');
    overlay.style.cssText = 'position:fixed!important;inset:0!important;z-index:2147483647!important;background:rgba(0,0,0,.94)!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:24px!important;box-sizing:border-box!important;';
    const image = document.createElement('img');
    image.src = url.href; image.alt = String(alt || '포트폴리오');
    image.style.cssText = 'display:block!important;max-width:94vw!important;max-height:90dvh!important;width:auto!important;height:auto!important;object-fit:contain!important;';
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = '✕'; close.setAttribute('aria-label','이미지 닫기');
    close.style.cssText = 'position:absolute!important;top:16px!important;right:20px!important;width:44px!important;height:44px!important;border:0!important;border-radius:50%!important;background:#f5268d!important;color:#181b4e!important;font:24px sans-serif!important;cursor:pointer!important;';
    close.onclick = closeOverlay;
    overlay.onclick = event => { if (event.target === overlay) closeOverlay(); };
    overlay.addEventListener('keydown',event=>{
      if(event.key === 'Tab') {event.preventDefault();close.focus();}
    });
    
    let zoom=1;
    const zoomHint=document.createElement('p');zoomHint.textContent='마우스 스크롤로 이미지 크기를 조절할 수 있습니다';
    zoomHint.style.cssText='position:absolute;top:16px;left:50%;transform:translateX(-50%);color:white;font:13px sans-serif;text-align:center;z-index:3;pointer-events:none';
    if(matchMedia('(hover:hover) and (pointer:fine)').matches)overlay.append(zoomHint);
    overlay.addEventListener('wheel',event=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;event.preventDefault();zoom=Math.max(.5,Math.min(4,zoom*Math.exp(-event.deltaY*.0015)));image.style.transform='scale('+zoom+')';},{passive:false});
    overlay.append(image,close); document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';
    close.focus({preventScroll:true});
  }
  window.addEventListener('message',event=>{
    if(event.source !== frame.contentWindow || event.origin !== origin || event.data?.channel !== channel) return;
    if(themeTarget && event.data.type==='commission-theme') {
      receiveTheme(event.data.theme);
      return;
    }
    if(event.data.type === 'request-prices') sendPrices();
    if(event.data.type === 'ready') schedule();
    if (fullHeight && event.data.type === 'content-height') {
      const {height} = event.data;
      if (Number.isSafeInteger(height) && height > 0) frame.style.height = height + 'px';
      return;
    }
    if (fullHeight && event.data.type === 'navigate') {
      const {top} = event.data;
      const rect = frame.getBoundingClientRect();
      if (Number.isFinite(top) && top >= 0 && top <= rect.height) {
        window.scrollTo({top:Math.max(0, window.scrollY + rect.top + top - 70),behavior:'smooth'});
      }
      return;
    }
    if(event.data.type === 'video-open' && /^[\w-]{11}$/.test(event.data.id || '')){
      const play=()=>window.openVideoDialog(event.data.id);
      if(window.openVideoDialog)play();else{const el=document.createElement('script');el.src=new URL('./video-dialog.js',script.src).href;el.onload=play;document.head.append(el);}
    }
    if(event.data.type === 'lightbox-open') openOverlay(event.data.src,event.data.alt);
    if(event.data.type === 'lightbox-close') closeOverlay();
    if(event.data.type === 'inquiry-open' && typeof event.data.text==='string' && event.data.text.length<=50000){
      const data=event.data;
      loadInquiry().then(()=>{post('inquiry-accepted');window.HanxinInquiry.prompt(data.text,data.copied===true,()=>window.HanxinInquiry.openOnArtmug(data.text));}).catch(()=>{});
    }
    if(event.data.type === 'align') {
      const rect = frame.getBoundingClientRect();
      if(rect.top < 0 || rect.top > window.innerHeight / 2) {
        window.scrollTo({top:window.scrollY + rect.top - 8,behavior:'smooth'});
      }
    }
  });
  document.addEventListener('keydown',event=>{if(event.key === 'Escape')closeOverlay();});
  window.addEventListener('scroll',schedule,{capture:true,passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  frame.addEventListener('load',schedule);
  new ResizeObserver(schedule).observe(frame);
  sendPrices();
  frame.scrolling = fullHeight ? 'no' : 'auto';
  schedule();
})();
