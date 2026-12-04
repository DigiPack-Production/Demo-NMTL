const f=document.getElementById('loginForm'),msg=document.getElementById('loginMsg');
const say=html=>{msg.innerHTML=html;msg.hidden=false};
f.addEventListener('submit',e=>{
  e.preventDefault();
  const em=document.getElementById('em').value.trim(),pw=document.getElementById('pw').value;
  document.getElementById('fEmail').classList.toggle('bad',!em);document.getElementById('fPw').classList.toggle('bad',!pw);
  if(!em||!pw)return;
  const u=getUser();
  if(u&&u.email.toLowerCase()===em.toLowerCase()){
    if(u.status==='active'){setUser({...u,session:true});location.href='./app.html';return}
    say(`<b>你的申請還在審核中。</b>館方確認教師身分後會寄信通知。<a class="link" href="./apply.html#done">查看申請進度</a>`);return;
  }
  say(`這個信箱還沒有啟用的帳號。<a class="link" href="./apply.html">申請教師帳號</a>，或用下方的示範帳號體驗。`);
});
document.getElementById('forgot').addEventListener('click',()=>toast('模擬畫面：正式平台會寄送重設密碼信到你的學校信箱。'));
document.getElementById('demoBtn').addEventListener('click',()=>{const u=getUser();setUser({...(u&&u.status==='active'?u:demoUser()),session:true});location.href='./app.html?welcome=1'});
/* 已登入就直接帶去工作台的提示 */
const u0=getUser();if(u0&&u0.status==='active'&&u0.session!==false)say(`你已經以 <b>${esc(u0.name)} 老師</b>登入。<a class="link" href="./app.html">進入我的工作台</a>`);
bindTopBar({clearUntil:0});
