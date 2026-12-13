const $=s=>document.querySelector(s), menus=['소떡소떡','회오리감자'], flavors=['일반맛','매운맛','뿌링클','치즈'], tabs=['주문 관리','완료 내역','판매 현황']
const paths={
ticket:'M2 5H22V9A3 3 0 0 0 22 15V19H2V15A3 3 0 0 0 2 9Z M9 11v1m6-1v1m-5 2q2 2 4 0',
list:'M5 4h14v17l-4-2-3 2-3-2-4 2z M9 9h6m-6 5h4',
ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
chart:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',
bag:'M5 7h14l2 14H3z M9 9V6a3 3 0 0 1 6 0v3',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
plus:'M12 4v16M4 12h16'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
function food(m){
return `<svg class="food" viewBox="0 0 80 90" aria-hidden="true"><g transform="rotate(27 40 45)" stroke="#65331c" stroke-width="2.4"><rect x="37" y="32" width="6" height="56" rx="3" fill="#e7aa5b"/>${Array.from({length:m?7:4},(_,i)=>`<rect x="17" y="${6+i*(m?8:14)}" width="46" height="${m?14:19}" rx="9" fill="${m?'#ffbf28':i%2?'#fff5dc':'#ff6141'}" transform="rotate(${m?-13:0} 40 ${14+i*8})"/>`).join('')}<rect x="17" y="26" width="46" height="21" rx="10" fill="${m?'#ffcf44':'#ff7350'}"/><path d="M30 32v3m20-3v3m-14 1q4 6 8 0" stroke-linecap="round" stroke-width="3" fill="none"/><path d="M24 39h5m22 0h5" stroke="#f78b78" stroke-width="4" stroke-linecap="round"/></g></svg>`}
const key='snack.v1', empty=()=>Array(8).fill(0),sum=a=>a.reduce((s,x)=>s+x,0)
let orders=shared?[]:JSON.parse(localStorage.getItem(key)||'[]'),page=0,query='',draft
const complete=o=>sum(o.q)===sum(o.d), active=()=>orders.filter(o=>!o.cancel), num=n=>'#'+String(n).padStart(3,'0')
const total=(list,m)=>list.reduce((s,o)=>s+sum(o.q.slice(m*4,m*4+4))-sum(o.d.slice(m*4,m*4+4)),0)
const option=i=>flavors[i>>1]+(i%2?' <span class="pack">'+icon('bag')+'포장</span>':' <span class="muted">/ 바로 먹기</span>')
const button=(a,t,c='',off=false)=>`<button type="button" data-a="${a}" class="${c}" ${off?'disabled':''}>${t}</button>`
const group=(row,show=()=>true)=>menus.map((name,m)=>show(m)?`<section><h3>${food(m)}${name}</h3>${[0,1,2,3].map(i=>row(i+m*4)).join('')}</section>`:'').join('')
function card(o){
const id=orders.indexOf(o),n=sum(o.q),d=sum(o.d)
return `<article><div class="row"><h2><span class="ticket">${num(o.n)}</span><small>${new Date(o.time).toTimeString().slice(0,5)}</small></h2><span class="badge">${page?'전달 완료':d?'부분 전달':'대기'}</span></div>`+
group(i=>{
let q=o.q[i],v=o.d[i],done=q===v
return q?`<div class="line ${done?'done':''}"><button class="check" role="checkbox" aria-checked="${done?'true':v?'mixed':'false'}" data-a="check ${id} ${i}"><span class="box ${v?'some':''}">${done?'✓':v?'−':''}</span>${option(i)}</button>${button('part '+id+' '+i,(v?v+'/':'')+q+'개 ⌄','qty')}</div>`:''},m=>sum(o.q.slice(m*4,m*4+4)))+
`<div class="row summary">총 ${n}개 <b>전달 ${d}/${n}개</b></div><div class="pair">${page?button('undo '+id,'전체 전달 취소'):button('edit '+id,'주문 수정')+button('all '+id,'전체 전달 완료','primary')}</div></article>`
}
function list(){
const rows=active().filter(o=>complete(o)===!!page&&num(o.n).includes(query))
$('h2 b').textContent=rows.length
$('#cards').innerHTML=rows.map(card).join('')||`<div class="empty">${query?'검색 결과가':page?'완료된 주문이':'대기 주문이'} 없습니다</div>`
}
function render(){
$('header').innerHTML='<h1>'+icon('ticket')+'Jesus Love &amp; 축복의 거리</h1>'+(page?'':`<div class="pair">${menus.map((n,m)=>`<div class="tile">${food(m)}${n} 대기<strong>${total(active(),m)}<small>개</small></strong></div>`).join('')}</div>`)
$('footer').innerHTML=(page?'':button('new',icon('plus')+'신규 주문 접수','primary'))+'<nav>'+tabs.map((t,i)=>button('tab '+i,icon(['list','ok','chart'][i])+t,page===i?'active':'')).join('')+'</nav>'
if(shared){
 $('header').insertAdjacentHTML('beforeend','<span class="sync" role="status"></span>')
 status()
}
if(page===2)return stats()
$('main').innerHTML=`<div class="row"><h2>${page?'완료 내역':'대기 주문'} <b></b></h2><label class="search">${icon('search')}<input type="search" inputmode="numeric" placeholder="번호표 검색"></label></div><div id="cards"></div>`
$('.search input').value=query
$('.search input').oninput=e=>{query=e.target.value.trim();list()}
list()
}
const modal=$('dialog'), form=$('form')
function closeForm(){modal.close();form.innerHTML='';draft=null}
function commit(next,op="replace",index=-1,base=baseAt(index)){
if(!valid(next)){alert("수량 또는 중복 번호표를 확인해 주세요. 같은 번호가 대기 중이면 먼저 번호를 변경해 주세요.");return false}
if(shared)return persist(op,op==='add'?next.at(-1):op==='edit'?next[index]:next,base)
try{localStorage.setItem(key,JSON.stringify(next))}catch{alert('저장 공간을 확인해 주세요. 변경 사항을 저장하지 못했습니다.');return false}
orders=next;closeForm();render();return true
}
function change(id,fn){
const base=draft?.base?.row?draft.base:baseAt(id)
if(shared&&base.row&&(base.row.id!==records[id]?.id||base.row.rev!==records[id]?.rev)){
 closeForm();alert('다른 기기가 변경한 주문입니다. 최신 내용을 확인해 주세요.');return false
}
const next=JSON.parse(JSON.stringify(orders))
fn(next[id])
return commit(next,'edit',id,base)
}
function popup(title,html,save){
form.innerHTML=`<div class="head"><h1>${title}</h1></div><div class="content">${html}</div><div class="bar"><div class="row summary"></div><div class="pair">${button('close','취소')}<button class="primary">${save}</button></div></div>`
draft.base=baseAt(draft.id)
if(shared){$('.bar').insertAdjacentHTML('afterbegin','<span class="sync"></span>');status()}
modal.showModal();modal.scrollTop=0
}
const step=i=>`<div class="step">${button('minus '+i,'−')}<b id="v${i}"></b>${button('plus '+i,'＋')}</div>`
function refresh(){
const {q,min,max}=draft
q.forEach((v,i)=>{
const el=$('#v'+i)
el.textContent=v
el.previousElementSibling.disabled=v<=min[i]
el.nextElementSibling.disabled=v>=max[i]
})
$('form .summary').innerHTML=(draft.part?'전달 수량':'총 주문 수량')+'<b>'+sum(q)+'개</b>'
$('form .primary').disabled=!draft.part&&!sum(q)
}
function edit(id){
const o=orders[id],n=o?o.n:(orders.at(-1)?.n||0)+1
draft={id,q:o?[...o.q]:empty(),min:o?o.d:empty(),max:empty().fill(Number.MAX_SAFE_INTEGER/8)}
popup(o?'주문 수정':'신규 주문 접수',`<label class="row"><b>번호표</b><input id="number" inputmode="numeric" required pattern="[0-9]+" value="${n}"></label>`+
group(i=>`<div class="line"><span>${option(i)}</span>${step(i)}</div>`).replaceAll('<section>','<article>').replaceAll('</section>','</article>')+
(o?button('cancel '+id,'전체 주문 취소','plain danger')+(sum(o.d)?'<small>전달한 수량은 전달 취소 후 줄일 수 있어요.</small>':''):''),o?'수정 저장':'주문 등록')
refresh();$('#number').focus();$('#number').select()
}
async function save(){
if(!draft||saving)return
if(shared&&draft.base.epoch!==epoch){closeForm();alert('공유 목록이 교체되었습니다. 다시 입력해 주세요.');return}
const {id,q,part,i}=draft
if(part)return change(id,o=>o.d[i]=q[0])
const n=Number($('#number').value)
if(!Number.isSafeInteger(n)||n<0||!sum(q))return alert('번호표와 수량을 확인해 주세요.')
const same=orders.findIndex((o,j)=>j!==id&&!o.cancel&&!complete(o)&&o.n===n)
if(same>=0){
if(id>=0)return alert('이미 대기 중인 번호표입니다.')
if(!confirm(num(n)+' 대기 주문에 '+sum(q)+'개를 추가할까요?'))return
query='';change(same,o=>o.q=o.q.map((x,j)=>x+q[j]))
}else if(id>=0){query='';change(id,o=>Object.assign(o,{n,q}))}
else{query='';if(await commit([...orders,{n,q,d:empty(),time:Date.now(),cancel:false}],'add',-1,draft.base))window.scrollTo(0,document.body.scrollHeight)}
}
form.onsubmit=e=>{e.preventDefault();save()}
modal.oncancel=closeForm
let last=0
document.onclick=e=>{
const btn=e.target.closest('[data-a]')
if(!btn||saving)return
const [a,x,y]=btn.dataset.a.split(' '),id=Number(x),i=Number(y),o=orders[id]
if(['minus','plus'].includes(a)){
draft.q[id]+=a==='plus'?1:-1;refresh();return
}
if(Date.now()-last<300)return
last=Date.now()
switch(a){
case 'tab':page=id;query='';render();window.scrollTo(0,0);break
case 'new':edit(-1);break
case 'edit':edit(id);break
case 'close':closeForm();break
case 'migrate':migrate();break
case 'cancel':if(confirm('주문 전체를 취소할까요? 전달한 수량도 집계에서 제외됩니다.'))change(id,r=>r.cancel=true);break
case 'all':change(id,r=>r.d=[...r.q]);break
case 'undo':change(id,r=>r.d=empty());break
case 'check':change(id,r=>r.d[i]=r.d[i]===r.q[i]?0:r.q[i]);break
case 'part':
draft={part:true,id,i,q:[o.d[i]],min:[0],max:[o.q[i]]}
popup(num(o.n)+' 전달 수량',`<article><h3>${menus[i>>2]}</h3><div class="line">${option(i)}${step(0)}</div>주문 수량 ${o.q[i]}개</article>`,'저장');refresh();break
default:dataAction(a)
}
} 
function legacy(){
 try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return null}
}
function migrate(){
 const rows=legacy()
 if(!valid(rows)||!rows.length)return alert('기존 주문 데이터를 확인하세요.')
 if(confirm('이 기기의 기존 주문 '+rows.length+'건을 공유 목록으로 이전할까요? 원본은 기기에 남습니다.'))commit(rows,'migrate')
}
if(shared)login()
else render()
function stats(){
const rows=active(),count=rows.filter(complete).length
const q=empty().map((_,i)=>rows.reduce((s,o)=>s+o.q[i],0))
const line=(name,v,u='개')=>`<div class="row" style="padding:8px 0">${name}<b>${v}${u}</b></div>`
$('main').innerHTML='<h2>판매 현황</h2><article>'+line('전체 주문',rows.length,'건')+line('대기 주문',rows.length-count,'건')+line('완료 주문',count,'건')+'<small>취소 주문 제외 · 부분 전달은 대기에 포함</small></article>'+
menus.map((name,m)=>{
const a=q.slice(m*4,m*4+4)
return '<article><h2>'+food(m)+name+'</h2>'+line('누적 주문',sum(a))+line('전달 완료',sum(a)-total(rows,m))+line(flavors[m*2],a[0]+a[1])+line(flavors[m*2+1],a[2]+a[3])+line('포장',a[1]+a[3])+line('바로 먹기',a[0]+a[2])+'</article>'
}).join('')+'<article>'+line('전체 포장',sum(q.filter((_,i)=>i%2)))+line('전체 바로 먹기',sum(q.filter((_,i)=>!(i%2))))+'</article><article class="data"><h2>데이터 관리</h2>'+(shared&&rev===0&&legacy()?.length?button('migrate','이 기기 기존 주문 이전'):'')+button('csv','CSV 다운로드')+button('json','JSON 백업')+button('restore','JSON 복원')+button('reset','전체 데이터 초기화','danger')+'</article>'
}
function valid(rows){
const waiting=new Set(),nat=x=>Number.isSafeInteger(x)&&x>=0
return Array.isArray(rows)&&rows.every(o=>{
if(!o||!nat(o.n)||!nat(o.time)||o.time>8640000000000000||typeof o.cancel!=='boolean'||![o.q,o.d].every(a=>Array.isArray(a)&&a.length===8&&a.every(nat))||!sum(o.q)||!nat(sum(o.q))||o.d.some((v,i)=>v>o.q[i]))return false
if(!o.cancel&&!complete(o)){
if(waiting.has(o.n))return false
waiting.add(o.n)
}
return true
})
}
function dataAction(a){
if(a==='reset'){if(confirm('전체 주문 데이터를 삭제할까요? 공유 모드에서는 모든 기기에 적용됩니다. 백업 없이는 복구할 수 없습니다.'))commit([]);return}
if(a==='restore')return $('#file').click()
const csv=['번호표,접수시간(한국),상태,메뉴,맛,수령방법,주문수량,전달수량']
for(const o of orders)o.q.forEach((v,i)=>{
if(v)csv.push([num(o.n),new Date(o.time+32400000).toISOString().slice(0,19).replace('T',' '),o.cancel?'취소':complete(o)?'전달 완료':sum(o.d)?'부분 전달':'대기',menus[i>>2],flavors[i>>1],i%2?'포장':'바로 먹기',v,o.d[i]].join(','))
})
const link=document.createElement('a')
link.href=URL.createObjectURL(a==='csv'?new Blob(['\ufeff'+csv.join('\r\n')],{type:'text/csv;charset=utf-8'}):new Blob([JSON.stringify(orders)],{type:'application/json'}))
link.download='Jesus Love & 축복의 거리-'+Date.now()+'.'+a
document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('#file').onchange=async e=>{
const base=baseAt(-1),file=e.target.files[0];e.target.value=''
if(!file)return
try{
const rows=JSON.parse(await file.text())
if(!valid(rows))throw Error()
if(confirm('현재 데이터를 백업 파일의 주문 '+rows.length+'건으로 교체할까요?'))commit(rows,'replace',-1,base)
}catch{alert('유효한 Jesus Love & 축복의 거리 백업 파일을 선택해 주세요.')}
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
