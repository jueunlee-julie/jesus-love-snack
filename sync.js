// 주문 본문은 승인된 계정만 RPC로 읽는다. 실시간 채널에는 버전만 전송한다.
const shared=!!(PROJECT_URL||PUBLISHABLE_KEY)
let session,expires=0,rev=-1,epoch=-1,records=[],saving=false,online=false
let socket,retry,beat,watch,reading,renewing,notice='',joined=false
function status(){
 const msg=notice||(saving?'저장 중…':!online?'연결 끊김 · 저장 중지 · 재연결 중':joined?'실시간 연결됨':'실시간 연결 중 · 주기적 동기화')
 for(const el of document.querySelectorAll('.sync'))el.textContent=msg
}
function login(message=''){
 $('header').innerHTML='<h1>Jesus Love &amp; 축복의 거리</h1>'
 $('footer').hidden=true
 $('main').innerHTML='<form id="login"><h2>행사 비밀번호</h2><input type="password" placeholder="행사 공용 비밀번호" autocomplete="current-password" required><button class="primary">로그인</button><p role="alert"></p></form>'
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
  }catch(err){login(err.message==='config'?'공개 설정값을 확인하세요.':'비밀번호와 인터넷 연결을 확인하세요.')}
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
 if(notice.startsWith('저장 완료'))notice=''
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
  login('인증 만료 또는 권한 없음 · 다시 로그인하세요.')
 }else if(rev<0){
  $('#login p').textContent='공유 데이터 연결 실패 · 설정 확인 후 다시 로그인하세요.'
  $('#login button').disabled=false;session=null
 }else if(err.http)notice='동기화 실패 · 서버 설정과 권한을 확인하세요.'
 status()
}
async function pull(force=false){
 if(reading){await reading;if(!force)return}
 if(!session)return
 reading=(async()=>{
  try{
   applyDelta(await rpc('read',{since_rev:rev,known_epoch:epoch}))
   online=true
   if(notice.startsWith('동기화 실패'))notice=''
  }catch(e){failure(e)}
  finally{status()}
 })()
 try{await reading}finally{reading=null}
}
function baseAt(index){return {epoch,rev,row:records[index]}}
async function persist(op,payload,base){
 if(saving)return false
 if(!online||!navigator.onLine){alert('연결이 끊겨 저장할 수 없습니다. 재연결 후 다시 시도하세요.');return false}
 saving=true;notice='';status()
 try{
  const result=await rpc('write',{op,payload,target_id:base.row?.id??null,expected:base.row?.rev??base.rev,known_epoch:base.epoch})
  closeForm()
  await pull(true)
  if(rev<result)notice='저장 완료 · 최신 목록 재연결 중'
  return true
 }catch(e){
  const conflict=e.code==='23505'||e.message==='conflict'
  if(conflict)closeForm()
  if(!e.http||[401,403].includes(e.http))failure(e)
  if(!e.http)closeForm()
  await pull(true)
  alert(conflict?'다른 기기에서 먼저 변경했거나 번호가 중복됩니다. 최신 주문을 확인하세요.':e.http?'저장 실패 · 권한과 입력값을 확인하세요.':'저장 결과 미확인 · 재연결 후 주문을 확인하고 다시 시도하세요.')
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
