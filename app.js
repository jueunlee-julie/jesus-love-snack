const $=s=>document.querySelector(s), menus=['�뚮뼞�뚮뼞','�뚯삤由ш컧��'], flavors=['�쇰컲留�','留ㅼ슫留�','肉뚮쭅��','移섏쫰'], tabs=['二쇰Ц 愿�由�','�꾨즺 �댁뿭','�먮ℓ �꾪솴']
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
const option=i=>flavors[i>>1]+(i%2?' <span class="pack">'+icon('bag')+'�ъ옣</span>':' <span class="muted">/ 諛붾줈 癒밴린</span>')
const button=(a,t,c='',off=false)=>`<button type="button" data-a="${a}" class="${c}" ${off?'disabled':''}>${t}</button>`
const group=(row,show=()=>true)=>menus.map((name,m)=>show(m)?`<section><h3>${food(m)}${name}</h3>${[0,1,2,3].map(i=>row(i+m*4)).join('')}</section>`:'').join('')
function card(o){
const id=orders.indexOf(o),n=sum(o.q),d=sum(o.d)
return `<article><div class="row"><h2><span class="ticket">${num(o.n)}</span><small>${new Date(o.time).toTimeString().slice(0,5)}</small></h2><span class="badge">${page?'�꾨떖 �꾨즺':d?'遺�遺� �꾨떖':'��湲�'}</span></div>`+
group(i=>{
let q=o.q[i],v=o.d[i],done=q===v
return q?`<div class="line ${done?'done':''}"><button class="check" role="checkbox" aria-checked="${done?'true':v?'mixed':'false'}" data-a="check ${id} ${i}"><span class="box ${v?'some':''}">${done?'��':v?'��':''}</span>${option(i)}</button>${button('part '+id+' '+i,(v?v+'/':'')+q+'媛� ��','qty')}</div>`:''},m=>sum(o.q.slice(m*4,m*4+4)))+
`<div class="row summary">珥� ${n}媛� <b>�꾨떖 ${d}/${n}媛�</b></div><div class="pair">${page?button('undo '+id,'�꾩껜 �꾨떖 痍⑥냼'):button('edit '+id,'二쇰Ц �섏젙')+button('all '+id,'�꾩껜 �꾨떖 �꾨즺','primary')}</div></article>`
}
function list(){
const rows=active().filter(o=>complete(o)===!!page&&num(o.n).includes(query))
$('h2 b').textContent=rows.length
$('#cards').innerHTML=rows.map(card).join('')||`<div class="empty">${query?'寃��� 寃곌낵媛�':page?'�꾨즺�� 二쇰Ц��':'��湲� 二쇰Ц��'} �놁뒿�덈떎</div>`
}
function render(){
$('header').innerHTML='<h1>'+icon('ticket')+'Jesus Love &amp; 異뺣났�� 嫄곕━</h1>'+(page?'':`<div class="pair">${menus.map((n,m)=>`<div class="tile">${food(m)}${n} ��湲�<strong>${total(active(),m)}<small>媛�</small></strong></div>`).join('')}</div>`)
$('footer').innerHTML=(page?'':button('new',icon('plus')+'�좉퇋 二쇰Ц �묒닔','primary'))+'<nav>'+tabs.map((t,i)=>button('tab '+i,icon(['list','ok','chart'][i])+t,page===i?'active':'')).join('')+'</nav>'
if(shared){
 $('header').insertAdjacentHTML('beforeend','<span class="sync" role="status"></span>')
 status()
}
if(page===2)return stats()
$('main').innerHTML=`<div class="row"><h2>${page?'�꾨즺 �댁뿭':'��湲� 二쇰Ц'} <b></b></h2><label class="search">${icon('search')}<input type="search" inputmode="numeric" placeholder="踰덊샇�� 寃���"></label></div><div id="cards"></div>`
$('.search input').value=query
$('.search input').oninput=e=>{query=e.target.value.trim();list()}
list()
}
const modal=$('dialog'), form=$('form')
function closeForm(){modal.close();form.innerHTML='';draft=null}
function commit(next,op="replace",index=-1,base=baseAt(index)){
if(!valid(next)){alert("�섎웾 �먮뒗 以묐났 踰덊샇�쒕� �뺤씤�� 二쇱꽭��. 媛숈� 踰덊샇媛� ��湲� 以묒씠硫� 癒쇱� 踰덊샇瑜� 蹂�寃쏀빐 二쇱꽭��.");return false}
if(shared)return persist(op,op==='add'?next.at(-1):op==='edit'?next[index]:next,base)
try{localStorage.setItem(key,JSON.stringify(next))}catch{alert('���� 怨듦컙�� �뺤씤�� 二쇱꽭��. 蹂�寃� �ы빆�� ���ν븯吏� 紐삵뻽�듬땲��.');return false}
orders=next;closeForm();render();return true
}
function change(id,fn){
const base=draft?.base?.row?draft.base:baseAt(id)
if(shared&&base.row&&(base.row.id!==records[id]?.id||base.row.rev!==records[id]?.rev)){
 closeForm();alert('�ㅻⅨ 湲곌린媛� 蹂�寃쏀븳 二쇰Ц�낅땲��. 理쒖떊 �댁슜�� �뺤씤�� 二쇱꽭��.');return false
}
const next=JSON.parse(JSON.stringify(orders))
fn(next[id])
return commit(next,'edit',id,base)
}
function popup(title,html,save){
form.innerHTML=`<div class="head"><h1>${title}</h1></div><div class="content">${html}</div><div class="bar"><div class="row summary"></div><div class="pair">${button('close','痍⑥냼')}<button class="primary">${save}</button></div></div>`
draft.base=baseAt(draft.id)
if(shared){$('.bar').insertAdjacentHTML('afterbegin','<span class="sync"></span>');status()}
modal.showModal();modal.scrollTop=0
}
const step=i=>`<div class="step">${button('minus '+i,'��')}<b id="v${i}"></b>${button('plus '+i,'竊�')}</div>`
function refresh(){
const {q,min,max}=draft
q.forEach((v,i)=>{
const el=$('#v'+i)
el.textContent=v
el.previousElementSibling.disabled=v<=min[i]
el.nextElementSibling.disabled=v>=max[i]
})
$('form .summary').innerHTML=(draft.part?'�꾨떖 �섎웾':'珥� 二쇰Ц �섎웾')+'<b>'+sum(q)+'媛�</b>'
$('form .primary').disabled=!draft.part&&!sum(q)
}
function edit(id){
const o=orders[id],n=o?o.n:(orders.at(-1)?.n||0)+1
draft={id,q:o?[...o.q]:empty(),min:o?o.d:empty(),max:empty().fill(Number.MAX_SAFE_INTEGER/8)}
popup(o?'二쇰Ц �섏젙':'�좉퇋 二쇰Ц �묒닔',`<label class="row"><b>踰덊샇��</b><input id="number" inputmode="numeric" required pattern="[0-9]+" value="${n}"></label>`+
group(i=>`<div class="line"><span>${option(i)}</span>${step(i)}</div>`).replaceAll('<section>','<article>').replaceAll('</section>','</article>')+
(o?button('cancel '+id,'�꾩껜 二쇰Ц 痍⑥냼','plain danger')+(sum(o.d)?'<small>�꾨떖�� �섎웾�� �꾨떖 痍⑥냼 �� 以꾩씪 �� �덉뼱��.</small>':''):''),o?'�섏젙 ����':'二쇰Ц �깅줉')
refresh();$('#number').focus();$('#number').select()
}
async function save(){
if(!draft||saving)return
if(shared&&draft.base.epoch!==epoch){closeForm();alert('怨듭쑀 紐⑸줉�� 援먯껜�섏뿀�듬땲��. �ㅼ떆 �낅젰�� 二쇱꽭��.');return}
const {id,q,part,i}=draft
if(part)return change(id,o=>o.d[i]=q[0])
const n=Number($('#number').value)
if(!Number.isSafeInteger(n)||n<0||!sum(q))return alert('踰덊샇�쒖� �섎웾�� �뺤씤�� 二쇱꽭��.')
const same=orders.findIndex((o,j)=>j!==id&&!o.cancel&&!complete(o)&&o.n===n)
if(same>=0){
if(id>=0)return alert('�대� ��湲� 以묒씤 踰덊샇�쒖엯�덈떎.')
if(!confirm(num(n)+' ��湲� 二쇰Ц�� '+sum(q)+'媛쒕� 異붽��좉퉴��?'))return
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
case 'cancel':if(confirm('二쇰Ц �꾩껜瑜� 痍⑥냼�좉퉴��? �꾨떖�� �섎웾�� 吏묎퀎�먯꽌 �쒖쇅�⑸땲��.'))change(id,r=>r.cancel=true);break
case 'all':change(id,r=>r.d=[...r.q]);break
case 'undo':change(id,r=>r.d=empty());break
case 'check':change(id,r=>r.d[i]=r.d[i]===r.q[i]?0:r.q[i]);break
case 'part':
draft={part:true,id,i,q:[o.d[i]],min:[0],max:[o.q[i]]}
popup(num(o.n)+' �꾨떖 �섎웾',`<article><h3>${menus[i>>2]}</h3><div class="line">${option(i)}${step(0)}</div>二쇰Ц �섎웾 ${o.q[i]}媛�</article>`,'����');refresh();break
default:dataAction(a)
}
} 
function legacy(){
 try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return null}
}
function migrate(){
 const rows=legacy()
 if(!valid(rows)||!rows.length)return alert('湲곗〈 二쇰Ц �곗씠�곕� �뺤씤�섏꽭��.')
 if(confirm('�� 湲곌린�� 湲곗〈 二쇰Ц '+rows.length+'嫄댁쓣 怨듭쑀 紐⑸줉�쇰줈 �댁쟾�좉퉴��? �먮낯�� 湲곌린�� �⑥뒿�덈떎.'))commit(rows,'migrate')
}
if(shared)login()
else render()
function stats(){
const rows=active(),count=rows.filter(complete).length
const q=empty().map((_,i)=>rows.reduce((s,o)=>s+o.q[i],0))
const line=(name,v,u='媛�')=>`<div class="row" style="padding:8px 0">${name}<b>${v}${u}</b></div>`
$('main').innerHTML='<h2>�먮ℓ �꾪솴</h2><article>'+line('�꾩껜 二쇰Ц',rows.length,'嫄�')+line('��湲� 二쇰Ц',rows.length-count,'嫄�')+line('�꾨즺 二쇰Ц',count,'嫄�')+'<small>痍⑥냼 二쇰Ц �쒖쇅 쨌 遺�遺� �꾨떖�� ��湲곗뿉 �ы븿</small></article>'+
menus.map((name,m)=>{
const a=q.slice(m*4,m*4+4)
return '<article><h2>'+food(m)+name+'</h2>'+line('�꾩쟻 二쇰Ц',sum(a))+line('�꾨떖 �꾨즺',sum(a)-total(rows,m))+line(flavors[m*2],a[0]+a[1])+line(flavors[m*2+1],a[2]+a[3])+line('�ъ옣',a[1]+a[3])+line('諛붾줈 癒밴린',a[0]+a[2])+'</article>'
}).join('')+'<article>'+line('�꾩껜 �ъ옣',sum(q.filter((_,i)=>i%2)))+line('�꾩껜 諛붾줈 癒밴린',sum(q.filter((_,i)=>!(i%2))))+'</article><article class="data"><h2>�곗씠�� 愿�由�</h2>'+(shared&&rev===0&&legacy()?.length?button('migrate','�� 湲곌린 湲곗〈 二쇰Ц �댁쟾'):'')+button('csv','CSV �ㅼ슫濡쒕뱶')+button('json','JSON 諛깆뾽')+button('restore','JSON 蹂듭썝')+button('reset','�꾩껜 �곗씠�� 珥덇린��','danger')+'</article>'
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
if(a==='reset'){if(confirm('�꾩껜 二쇰Ц �곗씠�곕� ��젣�좉퉴��? 怨듭쑀 紐⑤뱶�먯꽌�� 紐⑤뱺 湲곌린�� �곸슜�⑸땲��. 諛깆뾽 �놁씠�� 蹂듦뎄�� �� �놁뒿�덈떎.'))commit([]);return}
if(a==='restore')return $('#file').click()
const csv=['踰덊샇��,�묒닔�쒓컙(�쒓뎅),�곹깭,硫붾돱,留�,�섎졊諛⑸쾿,二쇰Ц�섎웾,�꾨떖�섎웾']
for(const o of orders)o.q.forEach((v,i)=>{
if(v)csv.push([num(o.n),new Date(o.time+32400000).toISOString().slice(0,19).replace('T',' '),o.cancel?'痍⑥냼':complete(o)?'�꾨떖 �꾨즺':sum(o.d)?'遺�遺� �꾨떖':'��湲�',menus[i>>2],flavors[i>>1],i%2?'�ъ옣':'諛붾줈 癒밴린',v,o.d[i]].join(','))
})
const link=document.createElement('a')
link.href=URL.createObjectURL(a==='csv'?new Blob(['\ufeff'+csv.join('\r\n')],{type:'text/csv;charset=utf-8'}):new Blob([JSON.stringify(orders)],{type:'application/json'}))
link.download='Jesus Love & 異뺣났�� 嫄곕━-'+Date.now()+'.'+a
document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('#file').onchange=async e=>{
const base=baseAt(-1),file=e.target.files[0];e.target.value=''
if(!file)return
try{
const rows=JSON.parse(await file.text())
if(!valid(rows))throw Error()
if(confirm('�꾩옱 �곗씠�곕� 諛깆뾽 �뚯씪�� 二쇰Ц '+rows.length+'嫄댁쑝濡� 援먯껜�좉퉴��?'))commit(rows,'replace',-1,base)
}catch{alert('�좏슚�� Jesus Love & 異뺣났�� 嫄곕━ 諛깆뾽 �뚯씪�� �좏깮�� 二쇱꽭��.')}
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
