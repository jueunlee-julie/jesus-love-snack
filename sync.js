// 二쇰Ц 蹂몃Ц�� �뱀씤�� 怨꾩젙留� RPC濡� �쎈뒗��. �ㅼ떆媛� 梨꾨꼸�먮뒗 踰꾩쟾留� �꾩넚�쒕떎.
const shared=!!(PROJECT_URL||PUBLISHABLE_KEY)
let session,expires=0,rev=-1,epoch=-1,records=[],saving=false,online=false
let socket,retry,beat,watch,reading,renewing,notice='',joined=false
function status(){
 const msg=notice||(saving?'���� 以묅��':!online?'�곌껐 �딄� 쨌 ���� 以묒� 쨌 �ъ뿰寃� 以�':joined?'�ㅼ떆媛� �곌껐��':'�ㅼ떆媛� �곌껐 以� 쨌 二쇨린�� �숆린��')
 for(const el of document.querySelectorAll('.sync'))el.textContent=msg
}
function login(message=''){
 $('header').innerHTML='<h1>Jesus Love &amp; 異뺣났�� 嫄곕━</h1>'
 $('footer').hidden=true
 $('main').innerHTML='<form id="login"><h2>�됱궗 鍮꾨�踰덊샇</h2><input type="password" placeholder="�됱궗 怨듭슜 鍮꾨�踰덊샇" autocomplete="current-password" required><button class="primary">濡쒓렇��</button><p role="alert"></p></form>'
 $('#login p').textContent=message
 $('#login').onsubmit=async e=>{
  e.preventDefault()
  const f=e.target
  f.querySelector('button').disabled=true
  try{
   if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(PROJECT_URL)||!PUBLISHABLE_KEY.startsWith('sb_publishable_'))throw Error('config')
   await authenticate('password',{email:'snack-qspojzqqrsnhpixdriih@example.com',password:f.elements[0].value})
   f.reset()
   await pull()
   if(session){connect();clearInterval(watch);watch=setInterval(wake,30000)}
  }catch(err){login(err.message==='config'?'怨듦컻 �ㅼ젙媛믪쓣 �뺤씤�섏꽭��.':'鍮꾨�踰덊샇�� �명꽣�� �곌껐�� �뺤씤�섏꽭��.')}
 }
}
async function post(path,body,token){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000)
 try{
  const headers={apikey:PUBLISHABLE_KEY,'Content-Type':'application/json'}
  if(token)headers.Authorization='Bearer '+token
  const r=await fetch(PROJECT_URL+path,{method:'POST',headers,body:JSON.stringify(body),signal:ctrl.signal,cache:'no-store'})
  const json=await r.json()
  if(!r.ok)throw Object.assign(Error(json.message),{code:json.code,http:r.status})
  return json
 }finally{clearTimeout(timer)}
}
async function authenticate(type,body){
 session=await post('/auth/v1/token?grant_type='+type,body)
 expires=Date.now()+session.expires_in*1000-90000
 if(joined)send('access_token',{access_token:session.access_token})
}
async function rpc(name,args){
 if(Date.now()>=expires){
  renewing??=authenticate('refresh_token',{refresh_token:session.refresh_token}).finally(()=>renewing=null)
  await renewing
 }
 return post('/rest/v1/rpc/snack_'+name,args,session.access_token)
}
function applyDelta(data){
 if(data.rev<=rev)return
 if(notice.startsWith('���� �꾨즺'))notice=''
 const map=new Map((epoch===data.epoch?records:[]).map(r=>[r.id,r]))
 for(const r of data.items)map.set(r.id,r)
 const next=[...map.values()].sort((a,b)=>a.id-b.id)
 if(!valid(next.map(r=>r.item)))throw Error('invalid')
 records=next;orders=records.map(r=>r.item);rev=data.rev;epoch=data.epoch
 $('footer').hidden=false
 const focus=document.activeElement?.matches('.search input')
 render()
 if(focus)$('.search input')?.focus()
}
function failure(err){
 online=false
 if([401,403].includes(err.http)||err.code==='42501'||err.code==='refresh_token_not_found'||err.code==='refresh_token_already_used'){
  session=null;disconnect();clearInterval(watch);closeForm()
  orders=[];records=[];epoch=rev=-1;page=0;query='';notice=''
  login('�몄쬆 留뚮즺 �먮뒗 沅뚰븳 �놁쓬 쨌 �ㅼ떆 濡쒓렇�명븯�몄슂.')
 }else if(rev<0){
  $('#login p').textContent='怨듭쑀 �곗씠�� �곌껐 �ㅽ뙣 쨌 �ㅼ젙 �뺤씤 �� �ㅼ떆 濡쒓렇�명븯�몄슂.'
  $('#login button').disabled=false;session=null
 }else if(err.http)notice='�숆린�� �ㅽ뙣 쨌 �쒕쾭 �ㅼ젙怨� 沅뚰븳�� �뺤씤�섏꽭��.'
 status()
}
async function pull(force=false){
 if(reading){await reading;if(!force)return}
 if(!session)return
 reading=(async()=>{
  try{
   applyDelta(await rpc('read',{since_rev:rev,known_epoch:epoch}))
   online=true
   if(notice.startsWith('�숆린�� �ㅽ뙣'))notice=''
  }catch(e){failure(e)}
  finally{status()}
 })()
 try{await reading}finally{reading=null}
}
function baseAt(index){return {epoch,rev,row:records[index]}}
async function persist(op,payload,base){
 if(saving)return false
 if(!online||!navigator.onLine){alert('�곌껐�� �딄꺼 ���ν븷 �� �놁뒿�덈떎. �ъ뿰寃� �� �ㅼ떆 �쒕룄�섏꽭��.');return false}
 saving=true;notice='';status()
 try{
  const result=await rpc('write',{op,payload,target_id:base.row?.id??null,expected:base.row?.rev??base.rev,known_epoch:base.epoch})
  closeForm()
  await pull(true)
  if(rev<result)notice='���� �꾨즺 쨌 理쒖떊 紐⑸줉 �ъ뿰寃� 以�'
  return true
 }catch(e){
  const conflict=e.code==='23505'||e.message==='conflict'
  if(conflict)closeForm()
  if(!e.http||[401,403].includes(e.http))failure(e)
  if(!e.http)closeForm()
  await pull(true)
  alert(conflict?'�ㅻⅨ 湲곌린�먯꽌 癒쇱� 蹂�寃쏀뻽嫄곕굹 踰덊샇媛� 以묐났�⑸땲��. 理쒖떊 二쇰Ц�� �뺤씤�섏꽭��.':e.http?'���� �ㅽ뙣 쨌 沅뚰븳怨� �낅젰媛믪쓣 �뺤씤�섏꽭��.':'���� 寃곌낵 誘명솗�� 쨌 �ъ뿰寃� �� 二쇰Ц�� �뺤씤�섍퀬 �ㅼ떆 �쒕룄�섏꽭��.')
  return false
 }finally{saving=false;last=Date.now();status()}
}
const topic='realtime:snack-clock'
let serial=0,pending=false
function send(event,payload,channel=topic){
 if(socket?.readyState===1)socket.send(JSON.stringify({topic:channel,event,payload,ref:String(++serial)}))
}
function disconnect(){
 clearTimeout(retry);clearInterval(beat);joined=false;pending=false
 if(socket){socket.onclose=socket.onmessage=socket.onopen=null;socket.close();socket=null}
 status()
}
function reconnect(){
 disconnect()
 if(session&&navigator.onLine)retry=setTimeout(connect,5000)
}
function connect(){
 if(socket||!session||!navigator.onLine)return
 socket=new WebSocket(PROJECT_URL.replace('https:','wss:')+'/realtime/v1/websocket?apikey='+encodeURIComponent(PUBLISHABLE_KEY)+'&vsn=1.0.0')
 socket.onopen=()=>send('phx_join',{config:{broadcast:{self:false},presence:{key:''},postgres_changes:[{event:'UPDATE',schema:'public',table:'snack_clock'}]},access_token:session.access_token})
 socket.onmessage=e=>{
  const m=JSON.parse(e.data)
  if(m.topic==='phoenix'){pending=false;return}
  if(['phx_error','phx_close'].includes(m.event)||m.payload?.status==='error')return reconnect()
  if(m.event==='phx_reply'&&!joined){joined=true;status();pull(true)}
  if(m.event==='postgres_changes')pull(true)
 }
 socket.onclose=reconnect
 beat=setInterval(()=>{
  if(!joined||pending)return reconnect()
  pending=true;send('heartbeat',{},'phoenix')
 },20000)
}
async function wake(){
 if(!session||document.hidden||rev<0)return
 await pull();connect()
}
if(shared){
 window.addEventListener('offline',()=>{online=false;disconnect()})
 window.addEventListener('online',wake)
 document.addEventListener('visibilitychange',wake)
}
