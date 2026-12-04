/* ---------------- 狀態（由網址帶入：b=書號 t=主題 q=提問方式 plan=1） ---------------- */
const fileByNo=no=>DEMO_FILES.find(f=>f.startsWith(String(no).padStart(2,'0')+'_'));
const S={file:fileByNo(params.get('b')||'01')||DEMO_FILES[0],theme:+params.get('t')||null,k:params.get('q')||'sample'};
if(!QTYPES.some(q=>q.k===S.k)&&!(S.k==='sample'&&S.file.startsWith('01_')))S.k='issue';
S.theme=liveThemeOf(S.file,S.theme);
let src='1';
const card=document.getElementById('answer');

function syncURL(){const u=new URL(location.href);u.searchParams.set('b',S.file.slice(0,2));u.searchParams.set('t',S.theme);u.searchParams.set('q',S.k);history.replaceState(null,'',u)}

/* 頁頭 */
const sel=document.getElementById('bookSel');
sel.innerHTML=LIVE_THEMES.map(n=>`<optgroup label="${THEME_META[n].name}">${THEME_BOOKS[n].map(f=>`<option value="${n}|${f}">《${esc(bookOf(f).title)}》${esc(bookOf(f).author)}</option>`).join('')}</optgroup>`).join('');
sel.addEventListener('change',()=>{const [n,f]=sel.value.split('|');S.file=f;S.theme=+n;if(S.k==='sample')S.k='issue';renderAll(true)});
function renderHead(){
  const b=bookOf(S.file),T=THEME_META[S.theme];
  document.title=`《${b.title}》｜臺灣文學知識平台 結果頁原型`;
  document.getElementById('crumbBook').textContent='《'+b.title+'》';
  const img=document.getElementById('bookImg');img.src=bookSrc(S.file);img.alt='《'+b.title+'》封面';
  document.getElementById('bookKick').textContent=`${T.name}・模擬結果`;
  document.getElementById('bookTitle').textContent='《'+b.title+'》';
  document.getElementById('bookBy').textContent=`${b.author}・${b.pub}`;
  document.getElementById('bookDesc').textContent=b.desc;
  document.getElementById('bookTags').innerHTML=b.tags.map(t=>`<span class="chip"># ${esc(t)}</span>`).join('');
  document.getElementById('bookIssue').textContent='108 課綱：'+T.issue;
  sel.value=`${S.theme}|${S.file}`;
  /* 同主題的書 */
  const rel=THEME_BOOKS[S.theme].filter(f=>f!==S.file).slice(0,6);
  document.getElementById('relLb').textContent=`同在${T.name}的書`;
  const row=document.getElementById('relRow');
  row.innerHTML=rel.map(f=>`<a href="?b=${f.slice(0,2)}&t=${S.theme}&q=${S.k==='sample'?'issue':S.k}" data-f="${esc(f)}"><img src="${bookSrc(f)}" alt="" loading="lazy">《${esc(bookOf(f).title)}》</a>`).join('');
  row.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();S.file=a.dataset.f;if(S.k==='sample')S.k='issue';renderAll(true);document.getElementById('head').scrollIntoView({behavior:motionOff?'auto':'smooth'})}));
  document.getElementById('fixedTags').innerHTML=`<span class="pill">${T.name}</span><span class="pill">${T.issue}</span>`;
}

/* 提問方式 */
const qlist=document.getElementById('qlist');
function renderQ(){
  const qs=(S.file.startsWith('01_')?[{k:'sample',label:'範例：戒嚴時期的日常'}]:[]).concat(QTYPES);
  qlist.innerHTML=qs.map(q=>`<button type="button" data-k="${q.k}" aria-pressed="${q.k===S.k}">${q.label}</button>`).join('');
  qlist.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{S.k=b.dataset.k;src='1';renderAnswerPart(true);renderQ();syncURL()}));
}

/* 回答＋來源檢視 */
let current=null;
function renderAnswerPart(animate){
  current=S.k==='sample'?SAMPLE_ANSWER:buildAnswer(S.file,S.theme,S.k);
  renderAnswer(card,current,kind=>{if(kind==='plan'){document.getElementById('plan').scrollIntoView({behavior:motionOff?'auto':'smooth'});return}S.k=kind;src='1';renderQ();renderAnswerPart(true);syncURL()},{animate});
  if(!current.sources.some(s=>String(s.n)===src))src=String(current.sources[0].n);
  renderSource();
}
card.addEventListener('source',e=>{src=e.detail;renderSource()});
card.addEventListener('click',e=>{const m=e.target.closest('mark.cite');if(m){src=m.dataset.src;renderSource()}});
const LV_NOTE={
  'L1':'館藏開放資料。教師可以查閱全文並引用，引用時請標示出處。',
  'L2':'依授權清冊取得的作品。平台只提供授權範圍內的節錄，限核准教師帳號閱讀，不提供全文下載。'
};
function renderSource(){
  const s=current.sources.find(x=>String(x.n)===src)||current.sources[0];const lv=s.lvl.slice(0,2);
  const ex=lv==='L2'
    ?`<div class="ex"><b>授權節錄段落（示意）</b>〔此處呈現授權清冊所列段落的原文。原型不放書中原句，正式平台依授權範圍顯示。〕</div>`
    :`<div class="ex"><b>${s.n===1?'館藏書目':'策展文字'}（示意）</b>〔此處呈現館藏原始頁面的摘要與連結。原型為示意，正式平台連到臺文館原始資料。〕</div>`;
  document.getElementById('srcPanel').innerHTML=`<span class="lvl">${s.lvl}</span><h4>${esc(s.t)}</h4><div class="m">${esc(s.m)}</div>${ex}<p class="m u-mb-12">${LV_NOTE[lv]}</p><button class="btn btn--line" type="button" id="openSrc">開啟館藏原始頁面</button>`;
  document.getElementById('openSrc').addEventListener('click',()=>toast('模擬畫面：正式平台會在新分頁開啟臺文館原始資料。'));
  card.querySelectorAll('mark.cite,.src').forEach(el=>el.classList.toggle('on',el.dataset.src===String(s.n)));
}

/* 教案 */
const form=document.getElementById('pform'),out=document.getElementById('planOut');
function renderPlan(animate){
  const lv=form.lv.value,pd=+form.pd.value;const P=buildPlan(S.file,S.theme,lv,pd);
  const draw=()=>{
    out.innerHTML=`<h3>${esc(P.title)}</h3><div class="sub">教案草稿・由上方的回答整理而成</div>
      <div class="opts"><span class="chip"><b>對象</b>${P.level}</span><span class="chip"><b>節數</b>${P.periods} 節（${P.periods*50} 分鐘）</span><span class="chip"><b>議題</b>${P.issue}</span><span class="chip"><b>主題</b>${P.theme}</span></div>
      <div class="rows">${P.rows.map(r=>`<div class="prow"><em>${r.p}</em><div><strong>${r.t}</strong><span class="txt">${esc(r.d)}</span></div><span class="tag ${r.k==='src'?'tag--src':'tag--ai'}">${r.k==='src'?'館藏依據':'AI 建議'}</span></div>`).join('')}</div>
      <div class="plan__acts"><button class="btn btn--ink" type="button" id="editBtn">線上編修</button><button class="btn btn--line" type="button" data-x="Word">匯出 Word</button><button class="btn btn--line" type="button" data-x="PDF">匯出 PDF</button><button class="btn btn--line" type="button" id="shareBtn">分享回館方</button></div>`;
    out.classList.remove('loading');
    const edit=document.getElementById('editBtn');
    edit.addEventListener('click',()=>{const on=edit.textContent==='線上編修';out.querySelectorAll('.prow .txt').forEach(t=>t.contentEditable=on);edit.textContent=on?'完成編修':'線上編修';if(on){out.querySelector('.prow .txt').focus();toast('可以直接點文字修改；標示會保留在每一列。')}});
    out.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>toast(`模擬畫面：正式平台會匯出 ${b.dataset.x} 檔，引用與授權標示一併帶出。`)));
    document.getElementById('shareBtn').addEventListener('click',()=>toast('模擬畫面：正式平台會開啟成果上傳，可逐項勾選同意的用途。'));
  };
  if(!animate||motionOff||isStatic){draw();return}
  out.classList.add('loading');setTimeout(draw,550);
}
form.addEventListener('submit',e=>{e.preventDefault();renderPlan(true)});
form.addEventListener('change',()=>renderPlan(true));

function renderAll(animate){renderHead();renderQ();renderAnswerPart(animate);renderPlan(animate);syncURL()}
renderAll(false);
if(params.get('plan')==='1'||location.hash==='#plan')setTimeout(()=>document.getElementById('plan').scrollIntoView({behavior:'auto'}),60);

/* 捲動：頂欄、底部導覽 */
bindTopBar({clearUntil:0});
dockProgress([['head',1],['answerSec',2],['plan',3],['.cta',4]].map(([q,i])=>[document.querySelector(q[0]==='.'?q:'#'+q),i]));
