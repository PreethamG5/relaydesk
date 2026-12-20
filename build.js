const fs=require('node:fs')
const read=name=>fs.readFileSync(name,'utf8')
const html=read('template.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*APP*/',()=>read('core.js')+'\n'+read('app.js'))
fs.writeFileSync('index.html',html)
