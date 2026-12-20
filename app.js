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
  return {due:i===0?dayKey():i===3?dayKey(new Date(Date.now()+86400000)):'',id:crypto.randomUUID(),title,service,budget,brief,sent,from:sent?'Mint Studio':name,to:sent?name:'Mint Studio',stage:stages[s],updated,note:'',history:[{stage:stages[s],updated}]}
})
let mode='demo',rows=[],page='Referrals',direction='All',service='',order='Recent',timer
const demo=()=>mode==='demo'
const modal=$('modal')
function load(){
  rows=JSON.parse(localStorage.getItem(db+mode)) || (demo()?samples():[])
  if(!localStorage.getItem(db+mode))localStorage.setItem(db+mode,JSON.stringify(rows))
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
  const history=[...(row.history||[])]
  if(history.at(-1)?.stage!==row.stage)history.push({stage:row.stage,updated})
  return save([{...row,updated,history},...rows.filter(r=>r.id!==row.id)])
}
function toast(msg){
  clearTimeout(timer)
  const el=modal.open?$('notice'):$('toast')
  el.hidden=false;el.textContent=msg
  timer=setTimeout(()=>el.hidden=true,3600)
}
function show(title,html,action,submit){
  modal.innerHTML=`<form><div class="row"><h2 id="dialogTitle">${esc(title)}</h2><button type="button" class="icon plain" id="close" aria-label="Close">${icon('close')}</button></div>${html}<div role="status" id="notice" hidden></div>${action?`<button class="primary wide">${action}</button>`:''}</form>`
  $('close').onclick=()=>modal.close()
  modal.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    if(submit)submit(Object.fromEntries(new FormData(e.target)))
  }
  if(!modal.open)modal.showModal()
  else modal.querySelector('input:not([type=checkbox]),textarea,select,button')?.focus()
  modal.scrollTop=0
}
function navigate(p){
  stage='';page=p;direction='All';service='';order='Recent';$('query').value='';render()
}
function switchMode(){
  mode=demo()?'mine':'demo'
  localStorage.setItem(db+'mode',mode)
  modal.close();load();navigate('Referrals')
}

Object.assign(paths,{
  Referrals:'M3 5H21V19H3ZM3 6L12 13 21 6',
  settings:'M4 6h16M4 12h16M4 18h16',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  grid:'M3 4h7v16H3zM14 4h7v10h-7z',
  back:'M4 8v12h16V8M3 4h18v4H3zM9 12h6',
  note:'M4 4h16v13H9l-5 4Z M8 9h8M8 12h5',
  flag:'M5 22V4Q8 2 13 4T21 4V14Q17 16 13 14T5 14'
})
let stage='',board=false
const statusTag=r=>`<span class="status d${stages.indexOf(r.stage)}"><i></i>${r.stage}</span>`
const art=[
  '<g fill="#ad3d20">'+Array.from({length:8},(_,i)=>`<ellipse cx="20" cy="11.7" rx="4.2" ry="7.6" transform="rotate(${45*i} 20 20)"/>`).join('')+'</g><circle cx="20" cy="20" r="4" fill="#ffdd86"/>',
  '<g fill="none" stroke="#1d507c" stroke-width="2.6"><path d="M5 35V20a15 15 0 1 1 30 0v15M10 35V20a10 10 0 1 1 20 0v15M15 35V20a5 5 0 1 1 10 0v15M20 35V20"/></g>',
  '<circle cx="20" cy="20" r="9" fill="#be540b"/><path stroke="#be540b" stroke-width="3" d="M20 2v36M2 20h36M7 7l26 26M7 33 33 7M13 3l14 34M3 27 37 13M3 13l34 14M13 37 27 3"/>',
  '<path fill="#505593" d="M3 3a17 17 0 0 1 17 17A17 17 0 0 1 3 3M37 3A17 17 0 0 1 20 20 17 17 0 0 1 37 3M3 37a17 17 0 0 1 17-17A17 17 0 0 1 3 37M37 37a17 17 0 0 1-17-17A17 17 0 0 1 37 37"/>',
  '<path fill="#195949" d="M3 34 14 7l5 11-7 16Zm12 0L27 5l11 29Z"/><circle cx="6" cy="9" r="4" fill="#f0693c"/>',
  '<g stroke="#723845" stroke-width="3" fill="none"><circle cx="16" cy="16" r="12"/><circle cx="24" cy="24" r="12"/></g>'
]
function stamp(r){
  const i=services.indexOf(r.service)
  return `<span class="stamp c${i}" aria-hidden="true"><svg viewBox="0 0 40 40">${art[i]}</svg></span>`
}
function avatar(name){
  const initials=name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase()
  return `<b class="avatar c${name.charCodeAt(0)%6}">${esc(initials)}</b>`
}
function card(r){
  const route=`${icon(r.sent?'sent':'received',15)}${r.sent?'To':'From'} ${esc(partner(r))}`
  return `<button class="card" data-id="${r.id}" draggable="${board}">
   ${stamp(r)}<span class="project"><strong>${esc(r.title)}</strong><small>${r.service}<span class="updated"> · ${date(r.updated)}</span></small></span>
   <span class="route">${route}</span>
   <span class="amount">${r.budget?money(r.budget):'Open'}</span>
   ${statusTag(r)}
  </button>`
}
function filtered(){
  const q=$('query').value.trim().toLowerCase()
  return rows.filter(r=>(direction==='All'||r.sent===(direction==='Sent'))&&(!service||service===r.service)&&(!stage||r.stage===stage)&&
  [r.from,r.to,r.title,r.brief,r.service,r.stage].join(' ').toLowerCase().includes(q))
    .sort((a,b)=>order==='Recent'?b.updated-a.updated:b.budget-a.budget)
}
function side(){
  const a=totals(rows)
  $('summary').className=a.value>9999999?'large':''
  $('summary').innerHTML=`<small>Open value</small><strong>${money(a.value)}</strong><span>${a.open} active · ${money(a.won)} won</span>`
  const queue=queueFor(rows),day=dayKey()
  const line=r=>{
    const due=r.due===day?'Today':r.due?date(new Date(r.due+'T12:00:00')):'Reply'
    return `<button data-id="${r.id}" class="task">${icon(r.due?'time':'note',18)}<span><b>${esc(r.title)}</b><small>${esc(partner(r))}</small></span><em class="${r.due&&r.due<day?'late':''}">${r.due&&r.due<day?'Overdue':due}</em></button>`
  }
  $('next').innerHTML=`<div class="row"><h2>Follow-ups</h2><small>${queue.length} open</small></div>${queue.map(line).join('')||'<p>Open any active referral to set a follow-up date. Incoming requests appear here too.</p>'}`
}
function render(){
  $('nav').innerHTML=['Referrals','Partners','Activity'].map(k=>`<button data-page="${k}" aria-pressed="${page===k}">${icon(k)}${k}</button>`).join('')
  $('workspace').innerHTML=`<i class="${demo()?'orange':''}"></i>${demo()?'Sample desk':'My desk'}${icon('down',15)}`
  $('title').innerHTML=page==='Referrals'?'Referral <em>desk<svg viewBox="0 0 115 13" aria-hidden="true"><path d="M2 10Q48 -2 113 5Q64 5 9 13Z" fill="#e85930"/></svg></em>':page
  $('foot').textContent=demo()?'Fictional sample data':'Stored only in this browser'
  $('switch').textContent=demo()?'Open my workspace':'Explore sample desk'
  const list=filtered(),kanban=board&&page==='Referrals'
  $('spread').className='spread'+(kanban?' expanded':'')
  $('tabs').innerHTML=['All','Sent','Received'].map(k=>`<button data-tab="${k}" aria-pressed="${k===direction}">${k}${k==='All'?`<small>${rows.length}</small>`:''}</button>`).join('')
  const filters=[stage,service,order==='Recent'?'':order].filter(Boolean)
  $('scope').innerHTML=filters.length?`<button class="plain" id="clear">${filters.join(' · ')} ${icon('close',15)}</button>`:''
  if(filters.length)$('clear').onclick=()=>{stage=service='';order='Recent';render()}
  $('filters').innerHTML=icon('filter')
  $('layout').hidden=page!=='Referrals'
  $('layout').innerHTML=icon(kanban?'list':'grid')
  $('layout').title=kanban?'List view':'Board view'
  $('layout').setAttribute('aria-label',$('layout').title)
  side()
  let html=''
  if(!list.length)html=`<div class="empty">${stamp({service:'Design'})}<h2>${rows.length?'No matches':'Start your first referral'}</h2><p>${rows.length?'Try a different search or clear the filters.':'Have work to pass on? Write a short brief. Got a partner message? Choose Import.'}</p><button id="reset">${rows.length?'Clear filters':'New referral'}</button></div>`
  else if(kanban){
    html='<div class="board">'+stages.map((s,i)=>{
      const group=list.filter(r=>r.stage===s)
      return `<section data-stage="${s}"><h3>${statusTag({stage:s})} <small>${group.length}</small></h3>
      ${group.map(card).join('')||'<div class="drop">No referrals</div>'}</section>`
    }).join('')+'</div>'
  }else if(page==='Referrals'){
    html='<div class="captions"><span>Project</span><span>Partner</span><span>Budget</span><span>Stage</span></div>'+list.map(card).join('')
  }else if(page==='Partners'){
    html='<div class="partners">'+[...new Set(list.map(partner))].map(name=>{
      const a=totals(list.filter(r=>partner(r)===name))
      return `<button class="person" data-person="${esc(name)}">${avatar(name)}<span><strong>${esc(name)}</strong><small>${a.sent} sent · ${a.received} received</small></span><span>${money(a.won)} won</span></button>`
    }).join('')+'</div>'
  }else{
    html=list.flatMap(r=>r.history.map(h=>({...h,r}))).sort((a,b)=>b.updated-a.updated).map(({r,stage,updated})=>`<button class="event" data-id="${r.id}">${stamp(r)}<span><strong>${esc(r.title)}</strong><small>${esc(partner(r))}</small></span>${statusTag({stage})}<small>${date(updated)}</small></button>`).join('')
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
    <label>Follow-up date · private, optional<input type="date" name="due" max="9999-12-31"></label>
    <label>Private note<input name="note" maxlength="500" placeholder="Only visible on your board"></label>
    <label class="consent"><input type="checkbox" required>I have permission to share this brief.</label>`,'Save & prepare message',data=>{
    const row={...data,to:data.to.trim(),from:data.from.trim(),title:data.title.trim(),budget:Number(data.budget),id:crypto.randomUUID(),sent:true,stage:'Pending'}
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
   <label>Follow-up date · private<input type="date" name="due" value="${esc(r.due||'')}" max="9999-12-31"></label>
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
    if(data.stage!==r.stage||data.note!==r.note||data.due!==(r.due||'')){if(!put({...r,...data}))return}
    share({...r,...data})
  }
}
function share(r){
  const code=encode(r)
  const message=(r.sent?`${r.from} has a project for ${r.to} — ${r.title}\n${r.brief}\n${r.budget?money(r.budget):'Open budget'} · ${r.service}\nCan you take this on?`:`${r.to} — ${r.title}\nDecision: ${r.stage}`)
  const link=location.protocol==='https:'?location.origin+location.pathname+'#':''
  const body=message+'\n\nOpen in Relaydesk or paste this message into Import:\n'+link+code
  show(r.sent?'Share brief':'Share reply',`<p>Send this message to your partner in a trusted channel. Anyone with the code can read it. They can open the link or paste the message into Import.</p>
  <textarea id="body" aria-label="Shareable message" readonly rows="8">${esc(body)}</textarea>
  <p>${r.sent?'When they reply, use Import to update your board.':'Your partner must import this reply to update their board.'} Private notes and follow-up dates are excluded.</p>`,'Copy message',async()=>{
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
$('tabs').onclick=e=>{const a=e.target.closest('[data-tab]');if(a){direction=a.dataset.tab;render()}}
$('next').onclick=e=>{const a=e.target.closest('[data-id]');if(a)detail(rows.find(r=>r.id===a.dataset.id))}
$('layout').onclick=()=>{board=!board;render()}
$('workspace').onclick=()=>show('Switch workspace',`<p>${demo()?'You’re exploring fictional projects. Creating or importing a referral opens your personal desk.':'Your projects stay in this browser when you switch. Back them up before clearing site data.'}</p>`,demo()?'Open my workspace':'Explore sample desk',switchMode)
$('switch').onclick=switchMode
$('create').innerHTML=icon('plus')+'New referral'
$('create').onclick=create
$('receive').innerHTML=icon('box')+'Import'
$('receive').onclick=()=>receive()
$('glass').innerHTML=icon('search')
$('help').innerHTML=icon('help',21)
$('help').onclick=()=>show('How to use Relaydesk',`<h3>1. Pass along a project</h3><p>Choose New referral. Share the copied message with a trusted partner. Keep names and confidential details out of the brief.</p>
<h3>2. Exchange a decision</h3><p>Your partner opens the link or chooses Import. They select a stage and copy a reply. Import it here to update your desk. You can also change the stage yourself.</p>
<h3>3. Stay in touch</h3><p>Set a private follow-up date on any open project. Check Follow-ups when you return. No background notifications are sent.</p>
<h3>Keep your records</h3><p>Use the menu in the top corner for backups. All data stays in this browser until you share it. Press / to search, N for a new referral, or Escape to close a dialog.</p>`,'Got it',()=>modal.close())
$('query').oninput=render
$('filters').onclick=()=>show('Filter & sort',`<label>Stage<select name="stage">${options(['All stages',...stages],stage)}</select></label><label>Service<select name="service">${options(['All services',...services],service)}</select></label><label>Sort by<select name="order">${options(['Recent','Highest budget'],order)}</select></label>`,'Apply filters',d=>{
  stage=d.stage==='All stages'?'':d.stage;service=d.service==='All services'?'':d.service;order=d.order;modal.close();render()
})
function download(body,type,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([body],{type}))
  a.download=`relaydesk-${mode}-${dayKey()}.${name}`;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const repo='https://github.com/PreethamG5/relaydesk'
function feedback(){
  const stats=totals(rows)
  show('Share feedback',`<p>Open a draft on GitHub. Review it before posting publicly. Omit names, private briefs and contact details.</p>
    <label>Feedback type<select id="kind">${options(['Feature request','Bug report','Usage story'])}</select></label>
    ${demo()?'<p>Sample workspace figures are always excluded.</p>':`<label class="consent"><input type="checkbox" id="include">Include desk totals (${stats.sent} sent, ${stats.received} received, ${stats.wins} won). These are self-reported counts.</label>`}
    <a class="button primary" target="_blank" rel="noopener noreferrer" id="issue">Review draft on GitHub</a>`)
  const draft=()=>{
    const kind=$('kind').value
    const q=kind==='Bug report'?'Browser and device:\n\nSteps to reproduce with fictional data:\n\nExpected:\n\nActual:':kind==='Usage story'?'How I use Relaydesk:\n\nWhat changed for my business:\n\nWhat I still need:':'Problem I am trying to solve:\n\nHow I handle it now:\n\nSuggested improvement:'
    const amounts=!demo()&&$('include').checked?`\n\nSelf-reported desk totals: ${stats.sent} sent, ${stats.received} received, ${stats.wins} won.`:''
    $('issue').href=repo+'/issues/new?'+new URLSearchParams({title:kind+' · ',body:'Relaydesk v1.1.0\n\n'+q+amounts})
  }
  $('kind').onchange=draft
  if(!demo())$('include').onchange=draft
  draft()
}
function about(){
  show('Relaydesk 1.1',`<p>Our postal edition puts briefs, replies and follow-ups on one desk.</p><h3>New in this release</h3><p>Scan the list or switch to the draggable board. Schedule follow-ups, review local totals and back up your workspace.</p><p>Existing projects and RD1 messages still work. Your records stay on this device.</p><a href="${repo}/releases" target="_blank" rel="noopener">Release notes on GitHub</a>`,'Back to desk',()=>modal.close())
}
function toolsMenu(){
  const a=totals(rows)
  show('Desk tools',`<p>${demo()?'You’re viewing sample projects. Switch to your personal desk to back up or restore data.':'Local data only. A backup includes unencrypted private notes and project history. Store it privately.'}</p>
  ${demo()?'<button type="button" id="personal">Open my workspace</button>':'<button type="button" id="backup">Download JSON backup</button><button type="button" id="restore">Restore from backup</button>'}
  <button type="button" id="guide">How it works</button><button type="button" id="report">Export current results as CSV (${filtered().length})</button>
  <h3>${demo()?'Sample':'Personal'} desk totals</h3>
  <p>${a.partners} partners · ${a.sent} sent · ${a.received} received · ${a.wins} won. Open value includes pending and accepted work. Won value is a budget estimate.</p>
  <div class="row"><button type="button" class="plain" id="suggest">Share feedback</button><a href="${repo}" target="_blank" rel="noopener">Source code</a><button type="button" class="plain" id="release">v1.1.0</button></div>`)
  if(demo())$('personal').onclick=()=>{switchMode();toolsMenu()}
  else{
    $('backup').onclick=()=>download(archive(rows),'application/json','json')
    $('restore').onclick=restoreDialog
  }
  $('report').onclick=()=>download('\ufeff'+csv(filtered()),'text/csv;charset=utf-8','csv')
  $('suggest').onclick=feedback
  $('guide').onclick=$('help').onclick
  $('release').onclick=about
}
function restoreDialog(){
  show('Restore a backup',`<p>Only new referrals are added. Existing projects, including later edits, are left untouched. Choose your own Relaydesk JSON file.</p><input aria-label="Backup file" type="file" accept=".json,application/json" id="file" required>`,'Preview restore',async()=>{
    const field=$('file'),file=field.files[0]
    try{
      check(file && file.size<=24*1024*1024,'Choose a JSON file under 24 MB.')
      const text=await file.text()
      if(!modal.open || field!==$('file') || demo())return
      const {fresh,skipped}=recover(text,rows)
      check(fresh.length,'Nothing to add. All records are already here or the file is empty.')
      show('Review restore',`<p>Add ${fresh.length} referrals to your personal desk. ${skipped} existing records will be skipped. No data leaves this device.</p>`,'Add referrals',()=>{
        navigate('Referrals')
        if(save([...rows,...fresh]))toast('Backup merged into your desk')
      })
    }catch(e){toast(e instanceof SyntaxError?'This file is not valid JSON.':e.message)}
  })
}
$('feedback').onclick=feedback
$('about').onclick=about
$('settings').innerHTML=icon('settings',22)
$('settings').onclick=toolsMenu
window.onkeydown=e=>{
  if(modal.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select,[contenteditable]'))return
  if(e.key==='/'){e.preventDefault();$('query').focus()}
  if(e.key==='n'){e.preventDefault();create()}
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
window.onfocus=()=>{if(!modal.open)side()}
window.onstorage=e=>{if(e.key===db+mode||e.key===null){modal.close();load();render();toast('Updated from another tab')}}
try{mode=localStorage.getItem(db+'mode')||'demo';load();render();openMessage()}catch(e){
  $('content').textContent='Relaydesk needs local browser storage. Open in a regular browser with site data enabled.'
  console.error(e)
}
