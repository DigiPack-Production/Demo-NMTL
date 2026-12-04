/* ---------------- HERO：天色、光芒、書封跑馬燈（沿用 v2） ---------------- */
if(params.get('bye')){setTimeout(()=>toast('已登出。下次可從右上角「教師登入/註冊」再登入。'),300);history.replaceState(null,'',location.pathname+location.hash)}
if(params.get('vh'))document.documentElement.style.setProperty('--stage-h',(+params.get('vh')).toFixed(0)+'px');
const SKY=[
 {name:'青嵐 · Meadow', a:'#C3DE96',b:'#C3DE96',c:'#FFFFFF'},
 {name:'朝陽 · Morning',a:'#FFE07D',b:'#FFE9A6',c:'#FFFFFF'},
 {name:'晴空 · Clear',  a:'#94CCF0',b:'#B9DDF5',c:'#FFFFFF'},
 {name:'暮紫 · Twilight',a:'#BEAEEC',b:'#D3C8F2',c:'#FFFFFF'},
 {name:'晚霞 · Sunset', a:'#FFAE96',b:'#FFC9B8',c:'#FFFFFF'}
];
const stage=document.getElementById('stage');
const hex2=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
const mix=(a,b,t)=>'#'+hex2(a).map((v,k)=>Math.round(v+(hex2(b)[k]-v)*t).toString(16).padStart(2,'0')).join('');
function setSky(p){
  const n=SKY.length-1,f=Math.min(n-.0001,Math.max(0,p*n)),i=Math.floor(f),t=f-i,A=SKY[i],B=SKY[i+1];
  stage.style.background=`linear-gradient(180deg,${mix(A.a,B.a,t)} 0%,${mix(A.b,B.b,t)} 74%,${mix(A.c,B.c,t)} 100%)`;
}
/* rays */
(function(){const r=document.getElementById('rays');[6.22,15,23.63,36.22,45,53.63,66.22,75,83.63,96.22,105,113.63,126.22,135,143.63,156.22,165,173.63].forEach(a=>{const e=document.createElement('i');e.style.setProperty('--a',a+'deg');r.appendChild(e)})})();

/* ---------------- BOOK MARQUEE：座標、尺寸、角度、上下層取自 Figma「主視覺」1440×900；每 2316px 循環一次 ---------------- */
const strip=document.getElementById('strip');const tag=document.getElementById('hoverTag');const art=document.getElementById('art');
const HERO_LOOP=2316;
/* [檔案, 書號, 外框x, 外框y, 外框寬, 外框高, 書寬, 書高, 角度]；陣列順序＝圖層由下到上 */
const HERO_ITEMS=[
 ['hero/15_新神.png',15,1355,93,324,459,324,459,0],
 ['hero/19_進烤箱的好日子.png',19,979,497,263,334,205,298,12.08],
 ['hero/11_以下證言將被全面否認.png',11,864,162,204,289,204,289,0],
 ['hero/17_再生.png',17,276,121,262,351,246,340,-2.65],
 ['hero/13_等路.png',13,647,178,194,256,163,236,-7.83],
 ['hero/07_臺灣漫遊錄.png',7,432,332,449,537,312,459,-19.83],
 ['hero/06_成為真正的人.png',6,-148,208,355,464,304,429,7.15],
 ['hero/08_花開時節.png',8,1296,456,221,270,186,245,-8.81],
 ['books/01_賴香吟_白色畫像.png',1,1701,117,439,528,322,454,-16.76],
 ['hero/04_單車失竊記.png',4,1591,387,205,310,205,310,0],
 ['hero/21_大腿山.png',21,234,472,227,293,191,268,-8.25],
 ['hero/20_鬼地方.png',20,1086,121,312,378,266,344,8]
];
/* 捲動速度（畫布 px／秒） */
const HERO_SPEED={d:165,m:120};
function fitArt(){
  /* 桌機：依高度縮放、上下不裁切；手機：縮到能看見約 700px 寬的構圖，垂直置中 */
  const H=stage.clientHeight,mobile=innerWidth<768,S=mobile?Math.min(H/900,stage.clientWidth/700):H/900;
  art.style.setProperty('--S',S.toFixed(4));stage.style.setProperty('--S',S.toFixed(4));
  art.style.setProperty('--dx',(mobile?80:0)+'px');const aTop=mobile?Math.round((H-900*S)/2):0;art.style.top=aTop+'px';
  /* 手機：TAIWAN 字底（畫布約 tt+209）要停在館徽上方 14px，必要時往上移；桌機維持設計稿 699 */
  const logoTop=H-14-36-14;art.style.setProperty('--tt',(mobile?Math.min(699,Math.floor((logoTop-aTop)/S-209)):699)+'px');
  strip.style.setProperty('--dur',(HERO_LOOP/HERO_SPEED[mobile?'m':'d']).toFixed(2)+'s');
}
function buildMarquee(){
  strip.innerHTML='';strip.style.setProperty('--loop',HERO_LOOP+'px');
  for(let c=0;c<3;c++)HERO_ITEMS.forEach(([f,n,bx,by,bw,bh,w,h,r],i)=>{
    const b=BOOKS.find(k=>k.file.startsWith(String(n).padStart(2,'0')+'_'))||BOOKS[0];
    const a=document.createElement('a');a.className='book';a.href='#book';
    a.style.left=(c*HERO_LOOP+bx+(bw-w)/2)+'px';a.style.top=(by+(bh-h)/2)+'px';a.style.width=w+'px';a.style.height=h+'px';a.style.setProperty('--rot',r+'deg');a.style.zIndex=10+i;
    a.innerHTML=`<img src="./images/${f.split('/').map(encodeURIComponent).join('/')}" alt="《${b.title}》${b.author}" draggable="false" loading="eager">`;
    a.addEventListener('mouseenter',e=>{document.getElementById('hoverTitle').textContent='《'+b.title+'》';document.getElementById('hoverMeta').textContent=b.author+'・'+b.pub;tag.classList.add('visible');moveTag(e)});
    a.addEventListener('mousemove',moveTag);a.addEventListener('mouseleave',()=>tag.classList.remove('visible'));
    a.addEventListener('click',e=>{e.preventDefault();openModal(b,'./images/books/'+encodeURIComponent(b.file))});
    strip.appendChild(a);
  });
  fitArt();
}
function moveTag(e){tag.style.left=Math.min(Math.max(e.clientX,120),innerWidth-120)+'px';tag.style.top=Math.max(e.clientY,70)+'px'}
buildMarquee();addEventListener('resize',fitArt);


/* ---------------- MODAL ---------------- */
const modal=document.getElementById('modal');let modalBook=null;
function openModal(b,src){tag.classList.remove('visible');strip.classList.add('hold');modalBook=b;mImg.src=src;mImg.alt='《'+b.title+'》';mPub.textContent=b.pub+' ・ 臺灣文學推薦書單';mTitle.textContent='《'+b.title+'》';mBy.textContent='作者：'+b.author;mDesc.textContent=b.desc;mTags.innerHTML=b.tags.map(t=>`<span class="chip"># ${esc(t)}</span>`).join('');
  const ok=DEMO_FILES.includes(b.file);mGo.textContent=ok?'用這本書試試看 →':'這本書所屬主題陸續開放';mGo.disabled=!ok;mGo.style.opacity=ok?1:.5;
  modal.classList.add('open');mClose.focus()}
const closeModal=()=>{modal.classList.remove('open');strip.classList.remove('hold')};
mClose.addEventListener('click',closeModal);
mGo.addEventListener('click',()=>{closeModal();if(modalBook)selectBook(modalBook.file,true)});
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

/* ---------------- 簡介：三張步驟卡進場 ---------------- */
(function(){const s=document.getElementById('stack');if(isStatic||motionOff){s.classList.add('in');return}
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){s.classList.add('in');o.disconnect()}}),{threshold:.4}).observe(s)})();

/* ---------------- 模擬體驗：狀態 ---------------- */
const FEATURED=['01_賴香吟_白色畫像.png','02_張亦絢_永別書.png','03_吳明益_複眼人.png','04_吳明益_單車失竊記.png','05_郭強生_尋琴者.png','06_甘耀明_成為真正的人.png'];
const state={file:FEATURED[0],theme:null,k:'sample'};
const themeName=n=>THEME_META[n].name;
const card=document.getElementById('answer');

/* 主題列 */
const tlist=document.getElementById('tlist');
tlist.innerHTML=LIVE_THEMES.map(n=>{const bs=THEME_BOOKS[n];
  return `<li class="trow" data-n="${n}"><button type="button" aria-pressed="false"><span class="n">0${n}<i></i></span><h3>${themeName(n)}<small>${THEME_SUB[n]}</small></h3><span class="bk">${bs.map(f=>'《'+esc(bookOf(f).title)+'》').join(' · ')}</span><span class="cnt">${bs.length}<small>本</small></span></button></li>`}).join('');
tlist.querySelectorAll('.trow').forEach(r=>r.querySelector('button').addEventListener('click',()=>{
  const n=+r.dataset.n;state.theme=state.theme===n?null:n;renderShelf();
  shelfRow.classList.remove('swap');void shelfRow.offsetWidth;shelfRow.classList.add('swap');
  /* 往下捲一點，讓書架完整出現在畫面裡（底部導覽上方），提醒使用者書單已經換了 */
  const sh=document.getElementById('shelf').getBoundingClientRect(),rb=shelfRow.getBoundingClientRect().bottom;
  const nav=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))||64;
  const dy=Math.min(rb-(innerHeight-110),sh.top-nav-16);
  if(dy>8)scrollBy({top:dy,behavior:motionOff?'auto':'smooth'});
  if(state.theme&&!THEME_BOOKS[n].includes(state.file)){/* 篩選後保留目前的書以外，不自動換書 */}
}));
/* 滑過主題：書封跟著游標，每次換一本 */
(function(){
  const peek=document.getElementById('peek'),pimg=peek.querySelector('img');const last={};const pk={x:0,y:0,tx:0,ty:0};let raf=null;
  const hoverMode=()=>matchMedia('(hover:hover) and (min-width:1024px)').matches;
  function tick(){pk.x+=(pk.tx-pk.x)*.16;pk.y+=(pk.ty-pk.y)*.16;peek.style.left=pk.x+'px';peek.style.top=pk.y+'px';raf=peek.classList.contains('on')||Math.abs(pk.tx-pk.x)>.5?requestAnimationFrame(tick):null}
  addEventListener('pointermove',e=>{pk.tx=e.clientX+190;pk.ty=e.clientY-10;if(!raf&&peek.classList.contains('on'))raf=requestAnimationFrame(tick)},{passive:true});
  tlist.querySelectorAll('.trow').forEach(r=>{const n=+r.dataset.n,b=r.querySelector('button');
    b.addEventListener('pointerenter',e=>{if(!hoverMode()||motionOff)return;const bs=THEME_BOOKS[n];let i=Math.floor(Math.random()*bs.length);if(bs.length>1&&i===last[n])i=(i+1)%bs.length;last[n]=i;pimg.src=bookSrc(bs[i]);peek.style.setProperty('--tilt',(i%2?1:-1)*(2+n)+'deg');pk.x=pk.tx=e.clientX+190;pk.y=pk.ty=e.clientY-10;peek.classList.add('on');if(!raf)raf=requestAnimationFrame(tick)});
    b.addEventListener('pointerleave',()=>peek.classList.remove('on'));
  });
  DEMO_FILES.forEach(f=>{const i=new Image();i.src=bookSrc(f)});
})();

/* 書架 */
const shelfRow=document.getElementById('shelfRow');
function renderShelf(){
  const files=state.theme?THEME_BOOKS[state.theme]:FEATURED;
  tlist.querySelectorAll('.trow').forEach(r=>{const on=+r.dataset.n===state.theme;r.classList.toggle('on',on);r.querySelector('button').setAttribute('aria-pressed',String(on))});
  shelfRow.innerHTML=files.map((f,i)=>{const b=bookOf(f),tn=liveThemeOf(f,state.theme);
    return `<button type="button" class="bk-card" role="listitem" data-f="${esc(f)}" aria-pressed="${f===state.file}"><div class="cv"><img src="${bookSrc(f)}" alt="《${esc(b.title)}》封面" loading="lazy"><span class="on-badge">示範中</span></div><h4>${esc(b.title)}</h4><div class="by">${esc(b.author)}</div><span class="tg">${themeName(tn)}</span><span class="go">示範回答在下方 ↓</span></button>`}).join('');
  /* --i 以 CSSOM 設定而非寫在模板的 style 屬性：CSP 的 style-src 會擋掉 innerHTML 產生的 inline style */
  shelfRow.querySelectorAll('.bk-card').forEach((c,i)=>{c.style.setProperty('--i',i);c.addEventListener('click',()=>selectBook(c.dataset.f,true))});
  shelfRow.scrollTo({left:0,behavior:motionOff?'auto':'smooth'});
  document.getElementById('shelfSel').textContent=(state.theme?`目前只顯示${themeName(state.theme)}的 ${files.length} 本書`:`精選 ${files.length} 本，點上方主題可看更多`)+'；左右拖曳書架可瀏覽。';
}
/* 書架滑鼠拖曳（觸控用原生滑動）：拖超過 6px 視為拖曳，放開後不觸發點書 */
(function(){
  let x0=0,s0=0,down=false,moved=false;
  shelfRow.addEventListener('dragstart',e=>e.preventDefault());
  shelfRow.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;x0=e.clientX;s0=shelfRow.scrollLeft});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-x0;if(!moved&&Math.abs(dx)>6){moved=true;shelfRow.classList.add('dragging')}if(moved)shelfRow.scrollLeft=s0-dx});
  const end=()=>{if(!down)return;down=false;if(!moved)return;
    /* 放開後依最近的卡片吸附 */
    const cards=[...shelfRow.querySelectorAll('.bk-card')],pl=parseFloat(getComputedStyle(shelfRow).paddingLeft)||0;
    const near=cards.reduce((a,c)=>Math.abs(c.offsetLeft-pl-shelfRow.scrollLeft)<Math.abs(a.offsetLeft-pl-shelfRow.scrollLeft)?c:a,cards[0]);
    shelfRow.scrollTo({left:near?near.offsetLeft-pl:shelfRow.scrollLeft,behavior:motionOff?'auto':'smooth'});
    setTimeout(()=>shelfRow.classList.remove('dragging'),motionOff?0:350)};
  ['pointerup','pointercancel','mouseup','blur'].forEach(t=>addEventListener(t,end));
})();
function selectBook(f,go){
  state.file=f;if(state.k==='sample')state.k='issue';
  shelfRow.querySelectorAll('.bk-card').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.f===f)));
  renderDemo(true);
  if(go)document.getElementById('demo').scrollIntoView({behavior:motionOff?'auto':'smooth',block:'start'});
}

/* 提問方式＋回答卡 */
const qlist=document.getElementById('qlist');
qlist.innerHTML=QTYPES.map(q=>`<button type="button" data-k="${q.k}" aria-pressed="false">${q.label}</button>`).join('');
qlist.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.k=b.dataset.k;renderDemo(true)}));
function resultURL(extra){const no=state.file.slice(0,2);return `./result.html?b=${no}&t=${liveThemeOf(state.file,state.theme)}&q=${state.k}${extra||''}`}
function renderDemo(animate){
  const b=bookOf(state.file);
  document.getElementById('cur').innerHTML=`<img src="${bookSrc(state.file)}" alt=""><div><b>《${esc(b.title)}》</b><span>${esc(b.author)}</span><a href="#shelf">換一本</a></div>`;
  qlist.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k===state.k)));
  const a=state.k==='sample'?SAMPLE_ANSWER:buildAnswer(state.file,state.theme,state.k);
  renderAnswer(card,a,kind=>{if(kind==='plan'){location.href=resultURL('&plan=1')+'#plan';return}state.k=kind;renderDemo(true)},{animate});
  document.getElementById('toResult').href=resultURL();
  document.getElementById('toPlan').href=resultURL('&plan=1')+'#plan';
}
renderShelf();renderDemo(false);

/* ---------------- 捲動：頂欄、首屏視差、天色 ---------------- */
bindTopBar();
(function(){
  const hero=document.querySelector('.hero');let tick=false;
  const dark=document.getElementById('themes');
  const clamp01=v=>Math.max(0,Math.min(1,v));
  function darkCircle(){
    if(motionOff||isStatic){dark.style.setProperty('--dp',1);dark.style.clipPath='';return}
    const r=dark.getBoundingClientRect(),vh=innerHeight,w=r.width,h=r.height;
    /* 進場：區塊頂端從畫面底部往上走 80% 畫面高；離場：區塊底部從畫面 80% 高往上走到頂 */
    const p=Math.min(clamp01((vh-r.top)/(vh*.8)),clamp01(r.bottom/(vh*.8)));
    const e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    /* 形狀：一開始是直徑 s0 的正圓，慢慢長成整個區塊大小的直角矩形。
       用 inset(… round …) 畫，形狀永遠在區塊範圍內，上下左右都不會被區塊邊緣切掉 */
    const vc=(Math.max(r.top,0)+Math.min(r.bottom,vh))/2-r.top;            /* 可見部分的中央（區塊座標） */
    const s0=Math.min(w,vh)*.34;
    const c0=Math.max(s0/2,Math.min(h-s0/2,vc));                            /* 起始圓心：盡量在畫面中，但整顆圓留在區塊內 */
    const W=s0+(w-s0)*e,H=s0+(h-s0)*e,cy=c0+(h/2-c0)*e;
    const top=Math.max(0,cy-H/2),bot=Math.max(0,h-(cy+H/2)),side=(w-W)/2;
    const rr=Math.min(W,H)/2*(1-e);                                          /* 圓角從正圓逐步收到 0 */
    dark.style.setProperty('--dp',p.toFixed(3));
    dark.style.clipPath=p>=.999?'':`inset(${top.toFixed(1)}px ${side.toFixed(1)}px ${bot.toFixed(1)}px round ${rr.toFixed(1)}px)`;
  }
  addEventListener('resize',darkCircle);
  function update(){tick=false;const y=scrollY,h=hero.offsetHeight;
    darkCircle();
   hero.style.setProperty('--sx',motionOff||isStatic?0:Math.min(y,h));setSky(isStatic?0:Math.min(1,y/Math.max(1,h)))}
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(update)}},{passive:true});update();
  /* 底部導覽兼閱讀進度：依區塊位置移動圓泡、延伸進度線；同步頂欄選中項 */
  const pts=[[hero,0],...['intro','start','themes','demo'].map((id,k)=>[document.getElementById(id),k+1])];
  dockProgress(pts,el=>{const id=el===hero?'top':el.id;document.querySelectorAll('.top nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id))});
})();
