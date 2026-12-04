const $=id=>document.getElementById(id);
const DRAFT='twlit-proto-draft';
/* 主題選項（本期開放三個） */
$('themeOpt').innerHTML=LIVE_THEMES.map(n=>`<label><input type="checkbox" name="th" value="${n}"${n===2?' checked':''}><span>${THEME_META[n].name}</span></label>`).join('');
/* 預設起算日：下週一 */
const st=$('st');{const d=new Date();d.setDate(d.getDate()+((8-d.getDay())%7||7));st.value=`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`}
function periodText(){const s=new Date(st.value);if(isNaN(s))return'';const e=new Date(s);e.setDate(e.getDate()+(+$('wk').value)*7-1);return`使用期間 ${roc(s)} 至 ${roc(e)}，共 ${$('wk').value} 週。還沒確定也沒關係，啟用後可以申請調整。`}
const upd=()=>{$('periodHint').textContent=periodText()};st.addEventListener('change',upd);$('wk').addEventListener('change',upd);upd();
$('em').addEventListener('input',()=>{const edu=/\.edu\.tw$/i.test($('em').value.trim());$('emHint').textContent=edu?'已偵測到學校信箱，免上傳身分文件。':'使用學校信箱（edu.tw）可加快身分確認。'});

/* 讀回草稿／已送出的申請 */
function collect(){return{name:$('nm').value.trim(),email:$('em').value.trim(),level:document.querySelector('[name=lv]:checked').value,school:$('sc').value.trim(),subject:$('sj').value.trim(),idv:document.querySelector('[name=idv]:checked').value,start:+new Date(st.value+'T00:00'),weeks:+$('wk').value,themes:[...document.querySelectorAll('[name=th]:checked')].map(i=>+i.value),use:$('use').value.trim()}}
function fill(d){if(!d)return;$('nm').value=d.name||'';$('em').value=d.email||'';$('sc').value=d.school||'';$('sj').value=d.subject||'';$('use').value=d.use||'';
  const lv=document.querySelector(`[name=lv][value="${d.level}"]`);if(lv)lv.checked=true;
  const iv=document.querySelector(`[name=idv][value="${d.idv}"]`);if(iv)iv.checked=true;
  if(d.start){const s=new Date(d.start);st.value=`${s.getFullYear()}-${pad2(s.getMonth()+1)}-${pad2(s.getDate())}`}
  if(d.weeks)$('wk').value=d.weeks;
  if(d.themes)document.querySelectorAll('[name=th]').forEach(i=>i.checked=d.themes.includes(+i.value));
  upd();$('em').dispatchEvent(new Event('input'))}
/* 原型：一律帶入示範資料，欄位鎖定不能改 */
fill({name:'陳〇〇',email:'chen.demo@kh.edu.tw',level:'sh',school:'高雄市立〇〇高級中學',subject:'國語文',idv:'mail',weeks:8,themes:[2],use:'高二「白色恐怖文學」選讀單元，想找適合兩節課的短篇與背景資料。'});
document.querySelectorAll('#s1 .in, #s1 textarea').forEach(i=>i.readOnly=true);
document.querySelectorAll('#s1 input[type=radio], #s1 input[type=checkbox], #s1 select, #s1 input[type=date]').forEach(i=>i.disabled=true);

/* 步驟切換（網址 #s1 #s2 #s3 #done，可用瀏覽器上一頁） */
const LEAD={
  1:'給國中、高中與大專院校老師使用。館方審核通過後啟用，依課程需要開放 4 到 8 週。',
  2:'先看懂五個重點再同意。完整條文可以展開閱讀。',
  3:'最後一步：確認這個信箱是你的，之後就用它登入。',
  done:''};
function show(s,focus=true){
  document.querySelectorAll('.stp').forEach(x=>x.classList.toggle('on',x.dataset.step===String(s)));
  document.querySelectorAll('#stepper div').forEach(d=>{const n=+d.dataset.s,cur=s==='done'?4:+s;d.className=n<cur?'ok':n===cur?'on':'';d.querySelector('b').textContent=n<cur?'✓':n});
  const u=getUser();
  if(s==='done'&&u){
    $('aTitle').textContent='申請已送出';
    $('aLead').textContent=`館方正在確認你的教師身分。結果會寄到 ${u.email}，也可以隨時回到這一頁查看。`;
    $('aNote').innerHTML=`申請編號　<b>${u.appNo}</b><br>若需要補件，信中會說明原因，回到這一頁就能直接補上。`;
    renderDone(u);
  }else{$('aTitle').textContent='申請教師帳號';$('aLead').textContent=LEAD[s];$('aNote').innerHTML='審核約〔N〕個工作天。等待期間仍可瀏覽主題、書單與<a class="link" href="./index.html#demo">教學應用模擬</a>。'}
  if(s==3)$('mailTo').textContent=collect().email;
  if(focus){scrollTo({top:0,behavior:motionOff?'auto':'smooth'});document.querySelector('.stp.on').focus({preventScroll:true})}
}
function go(s){if(location.hash!=='#'+(s==='done'?'done':'s'+s))location.hash=s==='done'?'done':'s'+s;else show(s)}
function fromHash(){const h=location.hash.slice(1);const u=getUser();
  if(h==='done'&&u)return show('done');
  if(h==='s2'&&valid1(false))return show(2);
  if(h==='s3'&&valid1(false)&&agreed())return show(3);
  show(1,!!h)}
addEventListener('hashchange',fromHash);
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.go)));

/* 1 → 2 */
function valid1(mark=true){
  let ok=true;
  document.querySelectorAll('#s1 [data-req]').forEach(fl=>{const i=fl.querySelector('input');let v=i.value.trim();let bad=!v||(i.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));if(mark)fl.classList.toggle('bad',bad);if(bad)ok=false});
  return ok}
$('s1').addEventListener('submit',e=>{e.preventDefault();if(!valid1()){const f=document.querySelector('#s1 .fl.bad input');f&&f.focus();return}try{localStorage.setItem(DRAFT,JSON.stringify(collect()))}catch(e){}go(2)});
document.querySelectorAll('#s1 [data-req] input').forEach(i=>i.addEventListener('input',()=>i.closest('.fl').classList.remove('bad')));

/* 2 → 3 */
const agreed=()=>$('ag1').checked&&$('ag2').checked;
['ag1','ag2'].forEach(id=>$(id).addEventListener('change',()=>{$('toS3').disabled=!agreed();$('agHint').hidden=agreed()}));
$('s2').addEventListener('submit',e=>{e.preventDefault();if(agreed())go(3)});

/* 3 → 送出 */
$('resend').addEventListener('click',()=>toast('模擬畫面：已重新寄送驗證碼。'));
$('code').addEventListener('input',()=>{$('code').value=$('code').value.replace(/\D/g,'').slice(0,6);$('fCode').classList.remove('bad')});
$('s3').addEventListener('submit',e=>{
  e.preventDefault();if($('code').value.length!==6){$('fCode').classList.add('bad');$('code').focus();return}
  const d=collect(),now=new Date();
  const prev=getUser();
  setUser({...d,status:'review',demo:false,submitted:+now,appNo:'TL-'+roc(now).replace(/\//g,'')+'-'+String(now.getMinutes()*60+now.getSeconds()).padStart(4,'0'),notify:$('ag3').checked,history:prev&&prev.history||[],plans:prev&&prev.plans||[],done:prev&&prev.done||{}});
  try{localStorage.removeItem(DRAFT)}catch(e){}
  go('done');
});

/* 完成頁 */
function renderDone(u){
  const sub=new Date(u.submitted||Date.now()),t=d=>`${roc(d)} ${pad2(new Date(d).getHours())}:${pad2(new Date(d).getMinutes())}`;
  const due=new Date(sub);due.setDate(due.getDate()+3);
  const s=new Date(u.start),edu=/\.edu\.tw$/i.test(u.email);
  $('appNo').textContent=u.appNo;
  $('tl').innerHTML=`
    <div class="ok"><i>✓</i><div><h4>送出申請<small>${t(sub)}</small></h4></div></div>
    <div class="ok"><i>✓</i><div><h4>信箱驗證完成<small>${t(sub)}</small></h4><p>${edu?'學校信箱已確認，不需上傳身分文件。':'已收到在職證明，館方會一併確認。'}</p></div></div>
    <div class="now"><i></i><div><h4>館方審核中<small>預計 ${roc(due)} 前完成</small></h4><p>國立臺灣文學館承辦人員確認教師身分與使用需求。</p></div></div>
    <div class="todo"><i></i><div><h4>帳號啟用</h4><p>依你填的授課期間，預計 ${roc(s)} 起算 ${u.weeks} 週。啟用當天會寄信通知。</p></div></div>`;
}
$('goApp').addEventListener('click',()=>{const u=getUser();if(!u)return;const s=new Date();s.setHours(0,0,0,0);setUser({...u,status:'active',session:true,start:+s,activated:+new Date()});location.href='./app.html?welcome=1'});
$('editApp').addEventListener('click',()=>go(1));
$('cancelApp').addEventListener('click',()=>{if(confirm('確定要取消這份申請嗎？（原型：會清除這台瀏覽器裡的申請資料）')){clearUser();location.href='./apply.html'}});

fromHash();
bindTopBar({clearUntil:0});
