const test=require('node:test')
const assert=require('node:assert/strict')
const {unpack,encode,reconcile,csv}=require('./core')
const row={id:crypto.randomUUID(),sent:true,title:'Design 🪷',from:'मेरी कंपनी',to:'Partner',service:'Design',stage:'Pending',budget:20000,brief:'Three concepts.\nOne review.',note:'Client phone 1234',updated:Date.now()}
const incoming=reconcile([],unpack('Please review\nhttps://example.com/#'+encode(row)))
test('international text survives a handoff without private fields',()=>{
  assert.equal(incoming.title,row.title)
  assert.equal(incoming.from,row.from)
  assert.equal(incoming.sent,false)
  assert.equal(incoming.note,'')
  assert.ok(!atob(encode(row).slice(4).replaceAll('-','+').replaceAll('_','/')).includes('1234'))
})
test('accept then win while preserving the original private note',()=>{
  const accepted=reconcile([row],unpack(encode({...incoming,stage:'Accepted'})))
  const won=reconcile([accepted],unpack(encode({...incoming,stage:'Won'})))
  assert.equal(accepted.stage,'Accepted')
  assert.equal(won.stage,'Won')
  assert.equal(won.note,row.note)
})
test('reject duplicate briefs and stale or unmatched replies',()=>{
  assert.throws(()=>reconcile([incoming],incoming))
  const reply=unpack(encode({...incoming,stage:'Passed'}))
  assert.throws(()=>reconcile([],reply))
  assert.throws(()=>reconcile([{...row,stage:'Won'}],reply))
  assert.throws(()=>reconcile([incoming],reply))
})
test('reject malformed or oversize data',()=>{
  for(const bad of ['RD1.ab','oops',encode({...row,budget:-1}),encode({...row,title:'a'.repeat(81)}),encode({...incoming,stage:'Bad'})]) assert.throws(()=>unpack(bad))
})
test('CSV quotes cells, excludes notes and neutralizes formula prefixes',()=>{
  const out=csv([{...row,title:'=SUM("1",2)'}])
  assert.ok(out.includes('"\'=SUM(""1"",2)"'))
  assert.ok(!out.includes('Client phone'))
})
test('built app contains no external requests and parses as a single script',()=>{
  const html=require('node:fs').readFileSync('index.html','utf8')
  assert.ok(!/fetch\(|<script src=|<link rel="stylesheet"/i.test(html))
  new Function(html.split('<script>')[1].split('</script>')[0])
})
test('the board starts with samples, isolates real work and renders imported text safely',()=>{
  const vm=require('node:vm')
  const script=require('node:fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
  const elements={}, storage=new Map()
  const context=vm.createContext({window:{},document:{getElementById:id=>elements[id]??={value:'',close(){},setAttribute(){}}},
    crypto,location:{hash:''},console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}})
  const run=code=>vm.runInContext(code,context)
  run(script)
  assert.match(elements.content.innerHTML,/Shopify storefront/)
  run('switchMode()')
  assert.match(elements.content.innerHTML,/Start your first referral/)
  context.record={...incoming,title:'<img src=x>'}
  run('put(record)')
  assert.match(elements.content.innerHTML,/&lt;img src=x&gt;/)
  run('switchMode()')
  assert.doesNotMatch(elements.content.innerHTML,/img src=x/)
  run('switchMode();navigate("Activity")')
  assert.match(elements.content.innerHTML,/Pending/)
})

const {recover,archive,totals,validDay,queueFor}=require('./core')
const saved={...row,due:'2027-02-11',history:[{stage:'Pending',updated:row.updated}]}
test('restore preserves private notes, history and follow-ups without overwriting a newer project',()=>{
  assert.deepEqual(recover(archive([saved]),[]).fresh,[saved])
  assert.deepEqual(recover(archive([saved]),[{...saved,note:'later'}]),{fresh:[],skipped:1})
  assert.equal(unpack(encode(saved)).due,undefined)
})
test('a legacy project without a follow-up restores',()=>{
  const prior={...saved};delete prior.due
  assert.equal(recover(archive([prior]),[]).fresh[0].due,'')
  assert.equal(unpack(encode(prior)).title,prior.title)
})
test('invalid files, duplicate IDs and invalid dates are rejected before import',()=>{
  for (const text of ['{}','no',archive([saved,saved]),archive([{...saved,history:null}]),archive([{...saved,due:'2025-02-29'}]),archive([{...saved,stage:'oops'}])])
    assert.throws(()=>recover(text,[]))
  assert.ok(validDay('2028-02-29'))
})
test('pending replies and scheduled follow-ups are ordered, closed work disappears',()=>{
 const day='2027-02-10', old={...saved,due:'2027-02-09'}
 assert.deepEqual(queueFor([saved,incoming,{...old,stage:'Won'},old,row],day),[old,incoming,saved])
})
test('desk totals distinguish estimates for open and won work',()=>{
  const t=totals([saved,{...incoming,stage:'Won'},{...incoming,stage:'Passed'}])
  assert.equal(t.value,row.budget)
  assert.equal(t.won,row.budget)
  assert.equal(t.received,2)
})
test('a code-like substring in a project brief cannot shadow the appended handoff',()=>{
  assert.equal(unpack('RD1.invalid followed by '+encode(saved)).title,saved.title)
})
