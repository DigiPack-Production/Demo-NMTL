const $=id=>document.getElementById(id);
let U=getUser();
const save=()=>setUser(U);
const DAY=864e5;
const themeOf=f=>liveThemeOf(f,(U&&U.themes||[])[0]);
const bookOpts=LIVE_THEMES.map(n=>`<optgroup label="${THEME_META[n].name}">${THEME_BOOKS[n].map(f=>`<option value="${esc(f)}">《${esc(bookOf(f).title)}》${esc(bookOf(f).author)}</option>`).join('')}</optgroup>`).join('');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ago=t=>{const d=Math.round((Date.now()-t)/6e4);return d<1?'剛剛':d<60?`${d} 分鐘前`:d<1440?`${Math.round(d/60)} 小時前`:roc(t,false)};

/* ---------------- 使用期間 ---------------- */
function period(){const s=new Date(U.start),e=new Date(+s+U.weeks*7*DAY-DAY),today=new Date();today.setHours(0,0,0,0);
  const wk=Math.min(U.weeks,Math.max(1,Math.floor((today-s)/(7*DAY))+1)),left=Math.max(0,Math.round((e-today)/DAY)+1);
  return{s,e,wk,left,notStarted:today<s}}
function usageHTML(){const P=period();
  return `<div class="u-flex u-items-baseline u-gap-10 u-mb-12 u-wrap"><b class="u-fs-15 u-fw-500">使用期間</b><span class="muted u-fs-13">${roc(P.s)}–${roc(P.e,false)}</span><button type="button" class="link u-ml-auto u-fs-13" data-extend>申請展延</button></div>
  <div class="segs">${Array.from({length:U.weeks},(_,i)=>`<i class="${i+1<P.wk?'d':i+1===P.wk?'n':''}"></i>`).join('')}</div>
  <div class="u-flex u-justify-between u-gap-10 u-fs-13 u-mt-10 u-wrap"><span>${P.notStarted?'尚未開始':`第 ${P.wk} 週，還有 ${P.left} 天`}</span><span class="muted">本期：提問 ${U.history.reduce((a,h)=>a+h.turns.length,0)} 次・教案 ${U.plans.length} 份</span></div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-extend]'))extend()});
function extend(){toast(`模擬畫面：正式平台會開啟展延申請，填寫需要延長的週數與原因，館方審核後更新使用期間。`)}

/* ---------------- 三步上手 ---------------- */
const STEPS=[['asked','問第一個備課問題'],['cite','點回答裡的畫線，看原文出處'],['plan','把回答整理成教案']];
function mark(k){if(!U.done[k]){U.done[k]=1;save()}}

/* ---------------- 工作台 ---------------- */
function renderHome(){
  const first=!U.history.length;
  $('hi').textContent=`${U.name.slice(0,1)}老師，${first?'歡迎。':'歡迎回來。'}`;
  const last=U.history[0];
  $('hiLead').textContent=first?'從一個備課問題開始，或點下方的建議問題試試。':`上次問到《${bookOf(last.file).title}》，要接著追問，還是整理成教案？`;
  $('usage').innerHTML=usageHTML();
  /* 建議問題：依申請時勾選的主題 */
  const ths=(U.themes&&U.themes.length?U.themes:[2]).slice(0,3);
  const sug=ths.flatMap((n,i)=>{const fs=THEME_BOOKS[n];return[{f:fs[0],k:['issue','len','pair'][i%3]},{f:fs[1],k:['len','pair','place'][i%3]}]}).slice(0,3);
  $('sugg').innerHTML=sug.map(s=>`<button type="button" class="chip" data-f="${esc(s.f)}" data-k="${s.k}">${esc(buildAnswer(s.f,themeOf(s.f),s.k).q)}</button>`).join('');
  $('sugg').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{newSession();ask({file:b.dataset.f,k:b.dataset.k});nav('explore')}));
  $('recent').innerHTML=U.history.length?U.history.slice(0,4).map(h=>`<button type="button" data-h="${h.id}"><b>${esc(h.title)}</b><span class="go">繼續追問 →</span><small>${THEME_META[h.theme].name}・${h.turns.length} 則提問・${ago(h.ts)}</small></button>`).join(''):`<p class="empty">還沒有探索紀錄。從上方問第一個問題吧。</p>`;
  $('recent').querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.h;nav('explore')}));
  $('plansMini').innerHTML=U.plans.length?U.plans.slice(0,3).map(p=>`<button type="button" data-p="${p.id}"><b>${esc(p.title)}</b><span class="go">${p.exported?'已匯出':'繼續編修'} →</span><small>${LEVELS[p.level]}・${p.periods} 節・${THEME_META[p.theme].issue}・編修於 ${ago(p.ts)}</small></button>`).join(''):`<p class="empty">還沒有教案。在知識探索的回答下方按「轉成教案」，就會出現在這裡。</p>`;
  $('plansMini').querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{curPlan=b.dataset.p;nav('plans')}));
  const n=STEPS.filter(([k])=>U.done[k]).length;$('ckN').textContent=`${n} / 3`;
  $('ck').innerHTML=STEPS.map(([k,t])=>`<div class="${U.done[k]?'on':''}"><i>${U.done[k]?'✓':''}</i><span>${t}</span></div>`).join('');
  const P=period(),due=new Date(+P.e+14*DAY);
  $('resultTxt').textContent=`使用期間結束後 14 天內上傳即可（${roc(due,false)} 前）。平台上的教案可以直接勾選，不必另外存檔。`;
}
$('homeAsk').addEventListener('submit',e=>{e.preventDefault();const q=$('homeQ').value.trim();if(!q){$('homeQ').focus();return}$('homeQ').value='';newSession();ask(interpret(q));nav('explore')});

/* ---------------- 知識探索 ---------------- */
let cur=null;      // 目前的探索 id
let pendingAnim=false;
let current=null;  // 最近一則回答（來源面板用）
const sess=()=>U.history.find(h=>h.id===cur);
function newSession(){cur=null;$('srcPanel').innerHTML='<p class="empty u-p-0">點回答裡的畫線或來源卡，這裡會顯示出處與授權等級。</p>'}
/* 把打字的問題對應到書與提問方式（原型用關鍵字） */
function interpret(text,fallback){
  const t=text.replace(/\s/g,'');
  let file=DEMO_FILES.find(f=>t.includes(bookOf(f).title))||DEMO_FILES.find(f=>t.includes(bookOf(f).author));
  if(!file){const n=LIVE_THEMES.find(n=>t.includes(THEME_META[n].name.replace('文學',''))); if(n)file=THEME_BOOKS[n][0]}
  file=file||fallback||THEME_BOOKS[(U.themes&&U.themes[0])||2][0];
  const k=/地景|地方|場景|在地|地點|哪裡/.test(t)?'place':/對讀|比較|作家|作者|年代|同主題|還有哪些/.test(t)?'pair':/一節|篇幅|短篇|段落|讀完|節錄|多長/.test(t)?'len':'issue';
  return{file,k,text}}
function ask({file,k,text}){
  const theme=themeOf(file);
  if(!sess()){const h={id:uid(),file,theme,title:text||buildAnswer(file,theme,k).q,turns:[],ts:Date.now()};U.history.unshift(h);cur=h.id}
  const h=sess();h.turns.push({file,k,text:text||null});h.file=file;h.theme=theme;h.ts=Date.now();
  U.history=[h,...U.history.filter(x=>x.id!==h.id)];mark('asked');save();
  if($('v-explore').classList.contains('on'))renderExplore(true);else pendingAnim=true;
}
function answerFor(t){const a=buildAnswer(t.file,themeOf(t.file),t.k);return t.text?{...a,q:t.text}:a}
function renderExplore(animateLast){
  const h=sess();
  $('xhist').innerHTML=U.history.length?U.history.map(x=>`<button type="button" class="${x.id===cur?'on':''}" data-h="${x.id}">${esc(x.title)}<small>${THEME_META[x.theme].name}・${ago(x.ts)}</small></button>`).join(''):'<p class="empty u-fs-13">還沒有紀錄</p>';
  $('xhist').querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.h;renderExplore(false)}));
  $('xTitle').textContent=h?h.title:'新的探索';
  $('xChips').innerHTML=h?`<span class="chip">${THEME_META[h.theme].name}</span><span class="chip">${esc(LEVELS[U.level]||'')}</span>`:'';
  $('toPlan').hidden=!h;$('xstart').hidden=!!h;$('xapp').classList.toggle('empty',!h);
  /* 手機、平板：上方一列可左右滑的探索紀錄 */
  $('xmhist').innerHTML=`<button type="button" class="new" data-new>＋ 新的探索</button>`+U.history.map(x=>`<button type="button" class="${x.id===cur?'on':''}" data-h="${x.id}">${esc(x.title)}</button>`).join('');
  $('xmhist').querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.h;renderExplore(false);scrollTo({top:0})}));
  $('xmhist').hidden=!U.history.length;
  $('xmhist').querySelector('[data-new]').addEventListener('click',()=>{newSession();renderExplore(false);$('xQ').focus()});
  const th=$('thread');th.innerHTML='';
  (h?h.turns:[]).forEach((t,i)=>{
    const a=answerFor(t),card=document.createElement('article');card.className='answer';th.appendChild(card);
    const last=i===h.turns.length-1;
    if(last&&animateLast){card.innerHTML='<div class="skel" aria-hidden="true"><span>正在檢索館藏與授權資料…</span><i></i><i></i><i></i></div>';card.classList.add('loading')}
    renderAnswer(card,a,kind=>follow(kind,t.file),{animate:last&&animateLast});
    card.addEventListener('source',e=>showSrc(a,e.detail));
    card.addEventListener('click',e=>{const m=e.target.closest('mark.cite');if(m)showSrc(a,m.dataset.src)});
    if(last){current=a;if(animateLast)setTimeout(()=>card.scrollIntoView({behavior:motionOff?'auto':'smooth',block:'start'}),60)}
  });
  if(h){$('xBook').value=h.file}
  renderQK();
}
function follow(kind,file){if(kind==='plan'){makePlan(file);return}ask({file,k:kind})}
function renderQK(){const f=$('xBook').value;$('qk').innerHTML=QTYPES.map(q=>`<button type="button" data-k="${q.k}">${q.label}</button>`).join('');
  $('qk').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>ask({file:$('xBook').value,k:b.dataset.k})))}
$('xBook').innerHTML=bookOpts;$('npBook').innerHTML=bookOpts;
$('xBook').addEventListener('change',renderQK);
$('composer').addEventListener('submit',e=>{e.preventDefault();const q=$('xQ').value.trim();if(!q){$('xQ').focus();return}$('xQ').value='';ask(interpret(q,$('xBook').value))});
$('newX').addEventListener('click',()=>{newSession();renderExplore(false);$('xQ').focus()});
$('toPlan').addEventListener('click',()=>{const h=sess();if(h)makePlan(h.file)});
const LV_NOTE={'L1':'館藏開放資料。教師可以查閱全文並引用，引用時請標示出處。','L2':'依授權清冊取得的作品。平台只提供授權範圍內的節錄，限核准教師帳號閱讀，不提供全文下載。'};
function showSrc(a,n){
  const s=a.sources.find(x=>String(x.n)===String(n))||a.sources[0];const lv=s.lvl.slice(0,2);mark('cite');
  const ex=lv==='L2'?`<div class="ex"><b>授權節錄段落（示意）</b>〔此處呈現授權清冊所列段落的原文。原型不放書中原句，正式平台依授權範圍顯示。〕</div>`:`<div class="ex"><b>${s.n===1?'館藏書目':'策展文字'}（示意）</b>〔此處呈現館藏原始頁面的摘要與連結。〕</div>`;
  $('srcPanel').innerHTML=`<span class="lvl">${s.lvl}</span><h4>${esc(s.t)}</h4><div class="m">${esc(s.m)}</div>${ex}<p class="m u-mb-12">${LV_NOTE[lv]}</p><button class="btn btn--line" type="button" id="openSrc">開啟館藏原始頁面</button>`;
  $('openSrc').addEventListener('click',()=>toast('模擬畫面：正式平台會在新分頁開啟臺文館原始資料。'));
  if(innerWidth<1180)$('xsrc').scrollIntoView({behavior:motionOff?'auto':'smooth',block:'start'});
  if(innerWidth<1180)$('srcPanel').scrollIntoView({behavior:motionOff?'auto':'smooth',block:'center'});
}

/* ---------------- 我的教案 ---------------- */
let curPlan=null;
function makePlan(file,level){
  const theme=themeOf(file),lv=level||U.level||'sh',P=buildPlan(file,theme,lv,2);
  const p={id:uid(),file,theme,level:lv,periods:2,title:P.title,rows:P.rows,ts:Date.now(),exported:false};
  U.plans.unshift(p);curPlan=p.id;mark('plan');save();nav('plans');toast('已建立教案草稿，可以直接在畫面上編修。');
}
function renderPlans(){
  if(!U.plans.some(p=>p.id===curPlan))curPlan=U.plans[0]&&U.plans[0].id;
  $('planList').innerHTML=U.plans.length?U.plans.map(p=>`<button type="button" data-p="${p.id}" class="${p.id===curPlan?'u-fw-600':''}"><b>${esc(p.title)}</b><span class="go">${p.id===curPlan?'編修中':'開啟'}</span><small>${LEVELS[p.level]}・${p.periods} 節・${ago(p.ts)}</small></button>`).join(''):'<p class="empty">還沒有教案。</p>';
  $('planList').querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{curPlan=b.dataset.p;renderPlans()}));
  const p=U.plans.find(x=>x.id===curPlan);
  if(!p){$('planEd').innerHTML=`<div class="card"><p class="empty">從左邊選一本書建立教案，或在知識探索的回答下方按「轉成教案」。</p></div>`;return}
  const T=THEME_META[p.theme];
  $('planEd').innerHTML=`<div class="plan">
    <div class="u-grid u-gap-12 u-mb-16">
      <div><div class="lb">對象</div><div class="seg">${Object.entries(LEVELS).map(([k,v])=>`<label><input type="radio" name="plv" value="${k}"${k===p.level?' checked':''}><span>${v.replace('年級','')}</span></label>`).join('')}</div></div>
      <div><div class="lb">節數</div><div class="seg">${[1,2,3].map(n=>`<label><input type="radio" name="ppd" value="${n}"${n===p.periods?' checked':''}><span>${n} 節</span></label>`).join('')}</div></div>
    </div>
    <h3 contenteditable="true" id="pTitleEd" spellcheck="false">${esc(p.title)}</h3>
    <div class="sub">由《${esc(bookOf(p.file).title)}》的探索整理而成・可直接點文字編修</div>
    <div class="opts"><span class="chip"><b>對象</b>${LEVELS[p.level]}</span><span class="chip"><b>節數</b>${p.periods} 節（${p.periods*50} 分鐘）</span><span class="chip"><b>議題</b>${T.issue}</span><span class="chip"><b>主題</b>${T.name}</span></div>
    <div class="rows">${p.rows.map((r,i)=>`<div class="prow"><em>${r.p}</em><div><strong>${r.t}</strong><span class="txt" contenteditable="true" spellcheck="false" data-i="${i}">${esc(r.d)}</span></div><span class="tag ${r.k==='src'?'tag--src':'tag--ai'}">${r.k==='src'?'館藏依據':'AI 建議'}</span></div>`).join('')}</div>
    <div class="plan__acts"><button class="btn btn--ink" type="button" data-x="Word">匯出 Word</button><button class="btn btn--line" type="button" data-x="PDF">匯出 PDF</button><span class="saved u-self-center u-ml-auto" id="saved">${p.exported?'已匯出過・':''}自動儲存</span></div>
  </div>
  <div class="note u-mt-14 u-flex u-wrap u-gap-10-18 u-items-center"><span class="tag tag--src">館藏依據</span>來自館藏或授權資料<span class="tag tag--ai">AI 建議</span>生成的教學建議，請依班級調整</div>`;
  const touch=()=>{p.ts=Date.now();save();$('saved').textContent='已儲存・'+roc(p.ts,false)+' '+pad2(new Date().getHours())+':'+pad2(new Date().getMinutes())};
  $('pTitleEd').addEventListener('input',()=>{p.title=$('pTitleEd').textContent.trim()||p.title;touch()});
  $('pTitleEd').addEventListener('blur',renderPlansListOnly);
  $('planEd').querySelectorAll('.txt').forEach(el=>el.addEventListener('input',()=>{p.rows[+el.dataset.i].d=el.textContent;touch()}));
  $('planEd').querySelectorAll('[name=plv],[name=ppd]').forEach(r=>r.addEventListener('change',()=>{
    const lv=$('planEd').querySelector('[name=plv]:checked').value,pd=+$('planEd').querySelector('[name=ppd]:checked').value;
    const P=buildPlan(p.file,p.theme,lv,pd);Object.assign(p,{level:lv,periods:pd,rows:P.rows});touch();renderPlans();toast('已依新的對象與節數重新整理教案。')}));
  $('planEd').querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{p.exported=true;touch();toast(`模擬畫面：正式平台會匯出 ${b.dataset.x} 檔，引用與授權標示一併帶出。`)}));
}
function renderPlansListOnly(){const id=curPlan;renderPlans();curPlan=id}
$('newPlan').addEventListener('submit',e=>{e.preventDefault();makePlan($('npBook').value)});

/* ---------------- 帳號 ---------------- */
function renderAccount(){
  $('profile').innerHTML=[['姓名',U.name+' 老師'],['電子信箱',U.email],['學制',{jh:'國中',sh:'高中（含技高）',uni:'大專院校'}[U.level]],['服務學校',U.school],['任教科目',U.subject],['申請編號',U.appNo],['帳號狀態',U.demo?'已啟用（示範帳號）':'已啟用（原型略過審核）']].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v||'—')}</dd>`).join('');
  $('usage2').innerHTML=usageHTML();
  const P=period(),due=new Date(+P.e+14*DAY);
  $('resultTxt2').textContent=`使用期間（至 ${roc(P.e)}）結束後 14 天內上傳，也就是 ${roc(due)} 前。上傳時可以直接勾選平台上的教案，並逐項選擇同意的用途。`;
}
$('extend').addEventListener('click',extend);
/* 登出：頭像選單與帳號頁都有 */
document.querySelectorAll('[data-logout]').forEach(b=>b.addEventListener('click',()=>{U.session=false;save();location.href='./index.html?bye=1'}));
const whoBtn=$('whoBtn'),whoMenu=$('whoMenu');
const setMenu=o=>{whoMenu.hidden=!o;whoBtn.setAttribute('aria-expanded',o)};
whoBtn.addEventListener('click',e=>{e.stopPropagation();setMenu(whoMenu.hidden)});
whoMenu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.who'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!whoMenu.hidden){setMenu(false);whoBtn.focus()}});
$('reset').addEventListener('click',()=>{if(confirm('確定要清除這台瀏覽器裡的原型帳號、探索紀錄與教案嗎？')){clearUser();location.href='./index.html'}});

/* ---------------- 畫面切換 ---------------- */
const VIEWS=['home','explore','plans','account'];
function nav(v){if(location.hash!=='#'+v)location.hash=v;else route()}
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.nav)));
function route(){
  U=getUser();
  const ok=U&&U.status==='active'&&U.session!==false;
  if(!ok){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-gate'));document.querySelector('.dock').hidden=true;document.querySelector('.app-top .who').hidden=true;return}
  U.history=U.history||[];U.plans=U.plans||[];U.done=U.done||{};
  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'home';
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  document.querySelectorAll('.top nav a[data-v]').forEach(a=>{a.classList.toggle('on',a.dataset.v===v);if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  setDock('#'+v);
  $('av').textContent=U.name.slice(0,1);$('nm').textContent=U.name+' 老師';$('whoName').textContent=U.name+' 老師';$('whoMail').textContent=U.email;
  document.title={home:'我的工作台',explore:'知識探索',plans:'我的教案',account:'我的帳號'}[v]+'｜臺灣文學知識平台 原型 v3';
  if(v==='home')renderHome();
  if(v==='explore'){if(!cur&&U.history[0])cur=U.history[0].id;renderExplore(pendingAnim);pendingAnim=false}
  if(v==='plans')renderPlans();
  if(v==='account')renderAccount();
  scrollTo({top:0,behavior:'auto'});
}
addEventListener('hashchange',route);

/* 第一次登入的歡迎訊息 */
if(params.get('welcome')==='1'&&U){
  const P=(()=>{U.history=U.history||[];U.plans=U.plans||[];U.done=U.done||{};return period()})();
  const w=$('welcome');w.hidden=false;
  w.innerHTML=`<span><b>帳號已啟用。</b>使用期間 ${roc(P.s)} 至 ${roc(P.e)}，共 ${U.weeks} 週。${U.demo?'（示範帳號）':'（原型已略過館方審核）'}</span><button type="button" class="link x" aria-label="關閉歡迎訊息">知道了</button>`;
  w.querySelector('.x').addEventListener('click',()=>w.hidden=true);
  history.replaceState(null,'',location.pathname+location.hash);
}
route();
bindTopBar({clearUntil:0});
