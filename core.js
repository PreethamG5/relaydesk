// Public handoff format. The private note and local history never leave the board.
const stages = ['Pending','Accepted','Won','Passed']
const services = ['Design','Development','Marketing','Content','Consulting','Other']
function check(x, message='Invalid referral. Ask your partner for a fresh copy.') {
  if (!x) throw new Error(message)
}
function packet(row) {
  const {id,title,service,budget,brief,from,to,stage} = row
  return row.sent ? {v:1,id,title,service,budget,brief,from,to} : {v:1,id,stage}
}
function unpack(text) {
  const code = text.match(/RD1\.([A-Za-z0-9_-]+)/)?.[1]
  check(code && code.length <= 8000,'Paste the complete message or Relaydesk code.')
  let p
  try {
    const raw = atob(code.replaceAll('-','+').replaceAll('_','/'))
    p = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))))
  } catch {check(false)}
  check(p && p.v===1 && typeof p.id==='string' && /^[a-f0-9-]{36}$/.test(p.id))
  if ('stage' in p) {
    check(stages.slice(1).includes(p.stage))
    return {id:p.id,stage:p.stage}
  }
  const {title,service,budget,brief,from,to,id}=p
  check(services.includes(service) && Number.isSafeInteger(budget) && budget>=0 && budget<=999999999)
  for(const [s,n] of [[from,50],[to,50],[brief,600],[title,80]]) {
    check(typeof s==='string' && s.trim() && s.length<=n && !/[\u0000-\u0008\u202a-\u202e\u2066-\u2069]/.test(s))
  }
  return {id,title,service,budget,brief,from,to,sent:false,stage:'Pending',note:''}
}
function encode(row) {
  const bytes = new TextEncoder().encode(JSON.stringify(packet(row)))
  return 'RD1.'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
function reconcile(rows,p) {
  const old=rows.find(x=>x.id===p.id)
  if ('sent' in p) {
    check(!old,'This referral is already on your board.')
    return p
  }
  check(old?.sent,'No matching outgoing referral. Open the original workspace and browser.')
  check(old.stage!==p.stage,'This update is already recorded.')
  check(old.stage==='Pending' || (old.stage==='Accepted' && p.stage==='Won'),'This update conflicts with your local stage. Confirm with your partner.')
  return {...old,stage:p.stage}
}
function csv(rows) {
  const quote = x => {
    let v=String(x)
    if (/^\s*[=+@-]|^[\r\t\n]/.test(v)) v="'"+v
    return '"'+v.replaceAll('"','""')+'"'
  }
  return [['Project','Service','From','To','Direction','Budget INR','Stage','Updated UTC'],...rows.map(r=>
    [r.title,r.service,r.from,r.to,r.sent?'Sent':'Received',r.budget,r.stage,new Date(r.updated).toISOString()]
  )].map(line=>line.map(quote).join(',')).join('\r\n')
}
if(typeof module!=='undefined') module.exports={packet,encode,unpack,reconcile,csv}
