/* 臺灣文學知識平台｜原型 v3 共用互動（首頁、結果頁） */
const params=new URLSearchParams(location.search);
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStatic=params.get('static')==='1';
if(isStatic)document.documentElement.dataset.static='1';
let motionOff=reduce;
try{motionOff=localStorage.getItem('twlit2-motion')==='off'||reduce}catch(e){}

/* 動態開關 */
function applyMotion(){
  document.documentElement.dataset.motion=motionOff?'off':'on';
  document.querySelectorAll('[data-motion-toggle]').forEach(b=>{b.setAttribute('aria-pressed',String(motionOff));b.querySelector('span').textContent=motionOff?'動態效果：關閉':'動態效果：開啟'});
}
applyMotion();
document.querySelectorAll('[data-motion-toggle]').forEach(b=>b.addEventListener('click',()=>{motionOff=!motionOff;try{localStorage.setItem('twlit2-motion',motionOff?'off':'on')}catch(e){}applyMotion();dispatchEvent(new Event('scroll'))}));

/* 提示訊息 */
function toast(msg){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600);
}

/* 回答卡：依 buildAnswer() 的結果繪製；畫線與來源卡互相對應 */
function answerHTML(a){
  const srcCards=a.sources.map(s=>`<button type="button" class="src" data-src="${s.n}"><span class="lvl">${s.lvl}</span><b>${esc(s.t)}${s.n===3?'<i class="mk">3</i>':''}</b><span>${esc(s.m)}</span></button>`).join('');
  const aiPart=a.empty
    ?`<div class="note">查不到資料時，平台會直接說沒有，不會臆測或補寫內容。</div>`
    :`<div class="zone">AI 教學方法與活動建議<i class="mk">2</i></div><p class="ai">${esc(a.ai)}</p>`;
  return `<div class="answer__q"><span>問</span><h3>${esc(a.q)}</h3></div>
  <div class="ai-flag"><i></i>本內容由人工智慧生成，請以館藏原文為準</div>
  <div class="skel" aria-hidden="true"><span>正在檢索館藏與授權資料…</span><i></i><i></i><i></i></div>
  <div class="answer__body">
    <div class="zone">館藏與研究資料依據<i class="mk">1</i></div>
    <p>${a.body}</p>
    ${aiPart}
  </div>
  <div class="sources">${srcCards}</div>
  <div class="followups">
    <button class="chip" type="button" data-follow="pair">＋ 同主題還有哪些作家？</button>
    <button class="chip" type="button" data-follow="plan">＋ 轉成兩節課教案</button>
    <button class="chip" type="button" data-follow="place">＋ 相關的文學地景</button>
    <div class="fb"><button type="button" aria-pressed="false" data-fb="up">有幫助</button><button type="button" aria-pressed="false" data-fb="report">回報</button></div>
  </div>
  <div class="ai-flag ai-flag--bottom"><i></i>本內容由人工智慧生成，可能有疏漏；引用前請查證來源</div>`;
}
/* 繪製並綁定互動；onFollow(kind) 交給各頁處理 */
function renderAnswer(card,a,onFollow,{animate=true}={}){
  const draw=()=>{
    card.innerHTML=answerHTML(a);
    const setOn=id=>card.querySelectorAll('mark.cite,.src').forEach(el=>el.classList.toggle('on',el.dataset.src===id));
    card.querySelectorAll('mark.cite,.src').forEach(el=>{
      el.addEventListener('mouseenter',()=>setOn(el.dataset.src));
      el.addEventListener('focus',()=>setOn(el.dataset.src));
      el.addEventListener('click',()=>{setOn(el.dataset.src);if(el.classList.contains('src'))card.dispatchEvent(new CustomEvent('source',{detail:el.dataset.src}))});
    });
    if(!card._bound){card._bound=1;card.addEventListener('mouseleave',()=>card.querySelectorAll('mark.cite,.src').forEach(el=>el.classList.remove('on')))}
    card.querySelectorAll('[data-follow]').forEach(b=>b.addEventListener('click',()=>onFollow&&onFollow(b.dataset.follow)));
    card.querySelectorAll('[data-fb]').forEach(b=>b.addEventListener('click',()=>{
      const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));
      if(on)toast(b.dataset.fb==='up'?'謝謝回饋。正式平台會記錄哪些回答對老師有幫助。':'正式平台會開啟回報表單，分類為內容有誤、來源有誤、內容不適當或功能異常。');
    }));
  };
  if(!animate||motionOff||isStatic||!card.querySelector('.skel')){draw();return}
  /* 模擬「檢索中」：舊內容淡出、顯示骨架，再淡入新回答 */
  card.classList.add('loading');
  clearTimeout(card._t);
  card._t=setTimeout(()=>{draw();requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.remove('loading')))},650);
}

/* 頂欄：首屏透明；手機下捲隱藏；底部導覽離開首屏後出現 */
function bindTopBar({clearUntil=24}={}){
  const top=document.querySelector('.top'),dock=document.querySelector('.dock');
  let lastY=0,tick=false;
  function update(){
    tick=false;const y=scrollY;
    if(top){top.classList.toggle('clear',clearUntil>0&&y<clearUntil);if(innerWidth<1024&&!isStatic)top.classList.toggle('hide',y>lastY&&y>120);else top.classList.remove('hide')}
    if(dock)dock.classList.toggle('show',isStatic?params.get('dock')==='1':y>140);
    lastY=y;
  }
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(update)}},{passive:true});
  addEventListener('resize',update);update();
}

/* 底部導覽：選中項目（圓泡與缺口滑過去） */
function setDockIndex(i){
  const d=document.querySelector('.dock');if(!d)return;
  d.querySelectorAll('a').forEach((a,k)=>{a.classList.toggle('on',k===i);if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  d.style.setProperty('--i',i);
}
function setDock(href){
  const d=document.querySelector('.dock');if(!d)return;
  const i=[...d.querySelectorAll('a')].findIndex(a=>a.getAttribute('href')===href);if(i>=0)setDockIndex(i);
}
/* 底部導覽兼閱讀進度（取代頂部進度條）
   pts：依頁面順序的 [區塊元素, 對應導覽項目序號]。
   進度線沿底欄上緣延伸：讀到哪一區，線就走到那一項；兩區之間依捲動比例前進，讀完整頁延伸到底。 */
function dockProgress(pts,onSection){
  const d=document.querySelector('.dock');if(!d)return;
  const links=[...d.querySelectorAll('a')];pts=pts.filter(p=>p[0]);
  let cur=-1,tick=false;
  const cx=i=>links[i].offsetLeft+links[i].offsetWidth/2;
  const clamp=v=>Math.max(0,Math.min(1,v));
  function update(){
    tick=false;
    const vh=innerHeight,line=scrollY+vh*.4,end=Math.max(1,document.documentElement.scrollHeight-vh);
    const tops=pts.map(p=>p[0].getBoundingClientRect().top+scrollY);
    let k=0;tops.forEach((t,j)=>{if(line>=t-1)k=j});
    if(scrollY>=end-2)k=pts.length-1;
    let x;
    if(line<tops[0])x=cx(pts[0][1])*clamp(line/Math.max(1,tops[0]));
    else if(k<pts.length-1){const a=cx(pts[k][1]),b=cx(pts[k+1][1]);x=a+(b-a)*clamp((line-tops[k])/Math.max(1,tops[k+1]-tops[k]))}
    else{const a=cx(pts[k][1]),from=Math.min(tops[k]-vh*.4,end-1);x=a+(d.clientWidth-a)*clamp((scrollY-from)/Math.max(1,end-from))}
    d.style.setProperty('--p',Math.round(x)+'px');
    if(pts[k][1]!==cur){cur=pts[k][1];setDockIndex(cur);onSection&&onSection(pts[k][0])}
  }
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(update)}},{passive:true});
  addEventListener('resize',update);update();
}

/* ---------------- 原型帳號（只存在這台瀏覽器的 localStorage，不傳到任何伺服器） ---------------- */
const USER_KEY='twlit-proto-user';
function getUser(){try{return JSON.parse(localStorage.getItem(USER_KEY))||null}catch(e){return null}}
function setUser(u){try{localStorage.setItem(USER_KEY,JSON.stringify(u))}catch(e){}return u}
function clearUser(){try{localStorage.removeItem(USER_KEY)}catch(e){}}
/* 民國日期 */
const pad2=n=>String(n).padStart(2,'0');
function roc(d,withYear=true){d=new Date(d);return (withYear?(d.getFullYear()-1911)+'/':'')+pad2(d.getMonth()+1)+'/'+pad2(d.getDate())}
/* 示範帳號：沒有走申請流程時直接體驗用 */
function demoUser(){
  const start=new Date();start.setHours(0,0,0,0);
  return {name:'陳〇〇',email:'chen.demo@kh.edu.tw',level:'sh',school:'高雄市立〇〇高級中學',subject:'國語文',themes:[2],weeks:8,start:+start,status:'active',demo:true,appNo:'TL-'+roc(start).replace(/\//g,'')+'-0231',history:[],plans:[],done:{}};
}
/* 頂欄按鈕：未登入→登入/註冊頁；已登入→我的工作台 */
function syncLoginBtn(){
  const u=getUser();
  document.querySelectorAll('.top .login').forEach(a=>{
    if(u&&u.status==='active'&&u.session!==false){a.textContent=(u.name||'').slice(0,1)+'老師的工作台';a.href='./app.html'}
    else{a.textContent='教師登入/註冊';a.href='./login.html'}
  });
}
syncLoginBtn();
