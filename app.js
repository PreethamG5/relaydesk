const $=id=>document.getElementById(id)
const paths={
  Referrals:'M3 4h18v16H3zM9 4v16m6-16v16',
  Partners:'M15 20v-2a6 5 0 0 0-12 0v2M9 4a3.5 3.5 0 1 0 .01 0M16 5a3 3 0 0 1 0 6m1 3q5 0 5 6',
  Activity:'M2 12h5l3-8 4 16 3-8h5',
  help:'M12 22a10 10 0 1 0-.01 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01',
  plus:'M5 12h14M12 5v14', close:'M6 6l12 12M18 6 6 18',
  search:'M10 17a7 7 0 1 0-.01 0m5-2 6 6',
  filter:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zm5 10h4v4h-4z',
  export:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
  box:'M3 12l3-8h12l3 8v8H3zM3 12h5l2 3h4l2-3h5',
  circle:'M12 21a9 9 0 1 0-.01 0M12 7v5l3 2',
  pie:'M10 3a9 9 0 1 0 11 11H10zM14 3v7h7a8 8 0 0 0-7-7',
  check:'M12 21a9 9 0 1 0-.01 0M8 12l3 3 5-6',
  cash:'M6 5h12M6 9h12M8 5h4a4 4 0 0 1 0 8H7l8 7',
  sample:'M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7m-8 4v10',
  down:'m6 9 6 6 6-6',
  sent:'M5 19 19 5M7 5h12v12',received:'M19 5 5 19m12 0H5V7',
  time:'M5 5h14v15H5zM9 3v4m6-4v4M5 10h14',
  Design:'M4 5h11v11H4zM9 15a6 6 0 1 0 6-6',
  Development:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  Marketing:'M3 9h6l11-5v16L9 15H3zM9 9v6m-4 0 2 6h3l-2-6',
  Content:'M4 4h16v16H4zM8 9h8m-8 5h5',
  Consulting:'M4 19V9m6 10V4m6 15v-6m5 6H2',
  Other:'M4 8h16v12H4zM9 8V4h6v4M4 13h16'
}
function icon(k,n=18){
  return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>'₹'+n.toLocaleString('en-IN')
const partner=r=>r.sent?r.to:r.from
const date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const db='relaydesk.1.'
const samples=()=>[
 ['Brand identity refresh','Design',85000,'Studio North',true,0,'Refresh the visual identity of a coffee roaster, including packaging and a compact style guide.'],
 ['Shopify storefront','Development',145000,'Orbit Labs',false,0,'Build a responsive storefront with a product catalogue and cart for an apparel brand.'],
 ['Launch campaign','Marketing',60000,'Bloom Media',true,0,'Plan and run a three-week launch campaign for a homeware collection.'],
 ['B2B lead generation','Marketing',75000,'Bright Reach',false,1,'Design a pilot campaign for a B2B software company targeting independent retailers.'],
 ['Mobile app redesign','Design',120000,'Studio North',true,1,'Redesign the onboarding flow and dashboard of a mobile app.'],
 ['Product photography','Content',48000,'Frame House',true,2,'Photograph a new range of ceramic tableware for an online shop.'],
 ['Analytics dashboard','Development',95000,'Orbit Labs',false,2,'Build a weekly sales dashboard with regional filters.'],
 ['Go-to-market strategy','Consulting',65000,'Peak Advisory',false,3,'Develop a channel strategy for a new subscription service.']
].map(([title,service,budget,name,sent,s,brief],i)=>{
  let updated=Date.now()-i*86400000
  return {id:crypto.randomUUID(),title,service,budget,brief,sent,from:sent?'Mint Studio':name,to:sent?name:'Mint Studio',stage:stages[s],updated,note:'',history:[{stage:stages[s],updated}]}
})
let mode='demo',rows=[],page='Referrals',direction='All',service='',order='Recent',timer
const demo=()=>mode==='demo'
const modal=$('modal')
function load(){
  rows=JSON.parse(localStorage.getItem(db+mode)) || (demo()?samples():[])
  localStorage.setItem(db+mode,JSON.stringify(rows))
}
function save(next){
  try {localStorage.setItem(db+mode,JSON.stringify(next))}
  catch {toast('Storage full. Export your board and free up space.');return false}
  rows=next
  modal.close()
  render()
  return true
}
function put(row){
  const updated=Date.now()
  const history=[...(row.history||[]),{stage:row.stage,updated}]
  return save([{...row,updated,history},...rows.filter(r=>r.id!==row.id)])
}
function toast(msg){
  clearTimeout(timer)
  const el=modal.open?$('notice'):$('toast')
  el.hidden=false;el.textContent=msg
  timer=setTimeout(()=>el.hidden=true,3600)
}
function show(title,html,action,submit){
  modal.innerHTML=`<form><div class="row"><h2>${esc(title)}</h2><button type="button" class="icon plain" id="close" aria-label="Close">${icon('close')}</button></div>${html}<div role="status" id="notice" hidden></div>${action?`<button class="primary wide">${action}</button>`:''}</form>`
  $('close').onclick=()=>modal.close()
  modal.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    if(submit)submit(Object.fromEntries(new FormData(e.target)))
  }
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function navigate(p){
  page=p;direction='All';service='';order='Recent';$('query').value='';render()
}
function switchMode(){
  mode=demo()?'mine':'demo'
  localStorage.setItem(db+'mode',mode)
  modal.close();load();navigate('Referrals')
}
function avatar(name){
  const initials=name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase()
  return `<b class="avatar c${name.charCodeAt(0)%6}">${esc(initials)}</b>`
}
function card(r){
  return `<button class="card" data-id="${r.id}" draggable="true">
   <span class="row"><span class="tag c${services.indexOf(r.service)}">${icon(r.service,15)}${r.service}</span><span class="direction">${icon(r.sent?'sent':'received',14)}${r.sent?'Sent':'Received'}</span></span>
   <strong>${esc(r.title)}</strong><span class="amount">${r.budget?money(r.budget):'Budget open'}</span>
   <span class="row meta"><span>${avatar(partner(r))}${esc(partner(r))}</span>${date(r.updated)}</span>
  </button>`
}
function filtered(){
  const q=$('query').value.trim().toLowerCase()
  return rows.filter(r=>(direction==='All'||r.sent===(direction==='Sent'))&&(!service||service===r.service)&&
  [r.from,r.to,r.title,r.brief,r.service,r.stage].join(' ').toLowerCase().includes(q))
    .sort((a,b)=>order==='Recent'?b.updated-a.updated:b.budget-a.budget)
}
function render(){
  $('nav').innerHTML=['Referrals','Partners','Activity'].map(k=>`<button data-page="${k}" class="${page===k?'active':''}">${icon(k)}${k}</button>`).join('')
  $('workspace').innerHTML=icon('sample')+(demo()?'Sample board':'My workspace')+icon('down',15)
  $('title').textContent=page==='Referrals'?'Referral board':page
  $('subtitle').textContent={Referrals:'Track the work you send and receive from partners.',Partners:'Your network, built from past referrals.',Activity:'Stage changes recorded in this browser.'}[page]
  $('foot').textContent=demo()?'Sample data · Changes stay on this device.':'Saved in this browser only · Export before clearing site data.'
  $('switch').textContent=demo()?'Open my workspace':'Explore sample board'
  $('query').placeholder=page==='Partners'?'Search partners':'Search referrals'
  const list=filtered(),won=list.filter(r=>r.stage==='Won')
  const sum=a=>a.reduce((s,r)=>s+r.budget,0)
  const stats=[['box','Total referrals',list.length],['circle','Pending',list.filter(r=>r.stage==='Pending').length],['pie','Open value',money(sum(list.filter(r=>stages.indexOf(r.stage)<2)))],['check','Won value',money(sum(won))]]
  $('summary').innerHTML=stats.map(([i,k,v],j)=>`<div><span class="stat s${j}">${icon(i,23)}</span><div>${k}<strong>${v}</strong></div></div>`).join('')
  $('tabs').innerHTML=['All','Sent','Received'].map(k=>`<button data-tab="${k}" class="${k===direction?'selected':''}">${k}</button>`).join('')
  $('filters').innerHTML=icon('filter')+(service||order!=='Recent'?'Filtered':'Filter')
  $('export').disabled=!list.length
  let html=''
  if(!list.length)html=`<div class="empty">${icon('box',40)}<h2>${rows.length?'No matches':'Start your first referral'}</h2><p>${rows.length?'Try clearing the filters.':'Create a brief for a trusted partner or import one they sent you.'}</p><button id="reset">${rows.length?'Clear filters':'New referral'}</button></div>`
  else if(page==='Referrals'){
    html='<div class="board">'+stages.map((s,i)=>{
      const group=list.filter(r=>r.stage===s)
      return `<section data-stage="${s}"><h3><i class="dot d${i}"></i>${s} <small>${group.length}</small></h3>
      ${group.map(card).join('')||'<div class="drop">No referrals</div>'}</section>`
    }).join('')+'</div>'
  }else if(page==='Partners'){
    html='<div class="partners">'+[...new Set(list.map(partner))].map(name=>{
      const a=list.filter(r=>partner(r)===name)
      return `<button class="person" data-person="${esc(name)}">${avatar(name)}<strong>${esc(name)}</strong><span>${a.length} referral${a.length===1?'':'s'} · ${money(sum(a.filter(r=>r.stage==='Won')))} won</span></button>`
    }).join('')+'</div>'
  }else{
    html=list.flatMap(r=>r.history.map(h=>({...h,r}))).sort((a,b)=>b.updated-a.updated).map(({r,stage,updated})=>`<button class="event" data-id="${r.id}">${avatar(partner(r))}<strong>${esc(r.title)}</strong><span>${esc(partner(r))}</span><b>${stage}</b>${date(updated)}</button>`).join('')
  }
  $('content').innerHTML=html
  if($('reset'))$('reset').onclick=()=>rows.length?navigate(page):create()
}

function options(a,v){
  return a.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')
}
function create(){
  if(demo())switchMode()
  const last=rows.find(r=>r.sent)
  show('New referral',`<p>Create a brief for a partner. Leave out client names, contact details and confidential information.</p>
    <label>Project title<input required maxlength="80" name="title" placeholder="e.g. Website redesign"></label>
    <div class="pair"><label>Your business<input name="from" required maxlength="50" value="${esc(last?.from||'')}"></label>
    <label>Partner business<input name="to" required maxlength="50" list="names"></label></div>
    <datalist id="names">${options([...new Set(rows.map(partner))])}</datalist>
    <div class="pair"><label>Service<select name="service">${options(services)}</select></label>
    <label>Budget (₹)<input name="budget" type="number" min="0" max="999999999" placeholder="Optional"></label></div>
    <label>Shared brief<textarea name="brief" rows="4" maxlength="600" required placeholder="Scope, timing and requirements"></textarea></label>
    <label>Private note<input name="note" maxlength="500" placeholder="Only visible on your board"></label>
    <label class="consent"><input type="checkbox" required>I have permission to share this brief.</label>`,'Save & prepare message',data=>{
    const row={...data,budget:Number(data.budget),id:crypto.randomUUID(),sent:true,stage:'Pending'}
    try{unpack(encode(row))}catch{return toast('Fill out the project, both businesses and brief using visible text.')}
    navigate('Referrals')
    if(put(row))share(row)
  })
}
function brief(r){
  return `<p>${esc(r.from)} to ${esc(r.to)} · ${r.service} · ${r.budget?money(r.budget):'Open budget'}</p><div class="brief">${esc(r.brief)}</div>`
}
function detail(r){
  show(r.title,brief(r)+`<label>Stage<select name="stage">${options(stages,r.stage)}</select></label>
   <label>Private note<textarea rows="3" maxlength="500" name="note">${esc(r.note)}</textarea></label>
   <div class="row"><button type="button" id="delete" class="plain danger">Delete</button>
   <button type="button" id="send">${r.sent?'Share brief':'Prepare reply'}</button></div>
   ${demo()?'<p>Sample data. Real referrals belong in My workspace.</p>':''}`,'Save changes',data=>{
    if(put({...r,...data}))toast('Saved on this device')
  })
  $('delete').onclick=()=>show('Delete referral?',`<p>This removes “${esc(r.title)}” and its local history. Shared copies stay with recipients.</p>`,'Delete permanently',()=>save(rows.filter(x=>x.id!==r.id)))
  $('send').onclick=()=>{
    const data=Object.fromEntries(new FormData(modal.querySelector('form')))
    if(demo())return toast('Sharing is disabled for sample data. Create a new referral to start.')
    if(!r.sent && data.stage==='Pending')return toast('Choose Accepted, Won or Passed to reply.')
    if(data.stage!==r.stage||data.note!==r.note){if(!put({...r,...data}))return}
    share({...r,...data})
  }
}
function share(r){
  const code=encode(r)
  const message=(r.sent?`${r.from} has a project for ${r.to} — ${r.title}\n${r.brief}\n${r.budget?money(r.budget):'Open budget'} · ${r.service}\nCan you take this on?`:`${r.to} — ${r.title}\nDecision: ${r.stage}`)
  const link=location.protocol==='https:'?location.origin+location.pathname+'#':''
  const body=message+'\n\nOpen in Relaydesk or paste this message into Import:\n'+link+code
  show(r.sent?'Share brief':'Share reply',`<p>Send this message to your partner in a trusted channel. Anyone with the code can read it. If the site is private, they can paste the message into their own copy of Relaydesk.</p>
  <textarea id="body" aria-label="Shareable message" readonly rows="8">${esc(body)}</textarea>
  <p>${r.sent?'When they reply, use Import to update your board.':'Your partner must import this reply to update their board.'} Private notes are excluded.</p>`,'Copy message',async()=>{
    try{await navigator.clipboard.writeText(body);modal.close();toast('Copied. Send it to your partner.')}
    catch{$('body').select();toast('Select Copy from your device menu.')}
  })
}
function receive(input=''){
  if(demo())switchMode()
  show('Import a message',`<p>Paste a Relaydesk brief or reply. Check the sender before saving. Messages are not authenticated.</p><textarea aria-label="Relaydesk message" name="body" rows="6" required placeholder="Paste a message, link or RD1 code">${esc(input)}</textarea>`,'Review',({body})=>{
    try{
      const r=reconcile(rows,unpack(body))
      show(r.sent?'Review reply':'Review referral',`<h3>${esc(r.title)}</h3>${brief(r)}<p>Stage · <b>${r.stage}</b></p>`,'Confirm import',()=>{
        navigate('Referrals')
        if(put(r))detail(r)
      })
    }catch(e){toast(e.message)}
  })
}
$('nav').onclick=e=>{const a=e.target.closest('[data-page]');if(a)navigate(a.dataset.page)}
$('tabs').onclick=e=>{if(e.target.dataset.tab){direction=e.target.dataset.tab;render()}}
$('workspace').onclick=()=>show('Workspace',`<p>${demo()?'You are exploring a fictional board. Create or import a referral to use your own workspace.':'Your board is private to this browser. Switching boards keeps your data.'}</p>`,demo()?'Open my workspace':'Explore sample board',switchMode)
$('switch').onclick=switchMode
$('create').innerHTML=icon('plus')+'New referral'
$('create').onclick=create
$('receive').innerHTML=icon('box')+'Import'
$('receive').onclick=()=>receive()
$('glass').innerHTML=icon('search')
$('help').innerHTML=icon('help',21)
$('help').onclick=()=>show('How Relaydesk works',`<h3>1. Send a brief</h3><p>Use New referral. Copy the message and send it to a trusted partner. Share only information you have permission to disclose.</p>
<h3>2. Get a decision</h3><p>Your partner imports the message, selects a stage and copies a reply. Import that reply here. You can also record a decision manually by opening or dragging a card.</p>
<h3>3. Track outcomes</h3><p>Open value includes pending and accepted budgets. Won value counts won budgets, not collected revenue. Figures follow the filters.</p>
<p>Boards live in this browser. No accounts, automatic sync or identity checks. Export a CSV for reporting. Clearing browser data erases your board.</p>`,'Got it',()=>modal.close())
$('query').oninput=render
$('filters').onclick=()=>show('Filter & sort',`<label>Service<select name="service">${options(['All services',...services],service)}</select></label><label>Sort by<select name="order">${options(['Recent','Highest budget'],order)}</select></label>`,'Apply filters',d=>{
  service=d.service==='All services'?'':d.service;order=d.order;modal.close();render()
})
$('export').innerHTML=icon('export')
$('export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff',csv(filtered())],{type:'text/csv;charset=utf-8'}))
  a.download=`relaydesk-${mode}.csv`;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const content=$('content')
content.onclick=e=>{
  const a=e.target.closest('button')
  if(a?.dataset.id)detail(rows.find(r=>r.id===a.dataset.id))
  if(a?.dataset.person){
    const name=a.dataset.person
    show(name,rows.filter(r=>partner(r)===name).map(r=>`<button type="button" class="row wide" data-open="${r.id}">${esc(r.title)} <b>${r.stage}</b></button>`).join(''))
    modal.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.id===b.dataset.open)))
  }
}
let dragging
content.ondragstart=e=>{dragging=e.target.closest('.card')?.dataset.id;if(dragging)e.dataTransfer.setData('text/plain',dragging)}
content.ondragover=e=>{
  const column=e.target.closest('section')
  if(column&&dragging){e.preventDefault();content.querySelectorAll('section').forEach(c=>c.classList.toggle('over',c===column))}
}
content.ondragend=()=>{dragging=null;content.querySelectorAll('.over').forEach(el=>el.classList.remove('over'))}
content.ondrop=e=>{
  e.preventDefault()
  const stage=e.target.closest('section')?.dataset.stage
  const row=rows.find(r=>r.id===dragging)
  if(row&&stage&&stage!==row.stage)put({...row,stage})
  content.ondragend()
}
function openMessage(){
  if(location.hash.startsWith('#RD1.')){
    const input=location.hash.slice(1)
    history.replaceState(null,'',location.pathname+location.search)
    receive(input)
  }
}
window.onhashchange=openMessage
window.onstorage=e=>{if(e.key===db+mode){modal.close();load();render();toast('Updated from another tab')}}
try{mode=localStorage.getItem(db+'mode')||'demo';load();render();openMessage()}catch(e){
  $('content').textContent='Relaydesk needs local browser storage. Open in a regular browser with site data enabled.'
  console.error(e)
}
