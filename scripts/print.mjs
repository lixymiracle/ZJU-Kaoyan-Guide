// Rebuild the paginated edition from the same chapters as the site.
// Supply an installed Playwright module via PLAYWRIGHT_PATH if it is not on the node search path.
import {degree} from '../src/degrees.js'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright')
const get=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const chapters=get('src/chapters.json'), programs=get('data/programs.json').map(p=>({...p,degree:degree(p)})), jobs=get('data/jobs.json')
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
try{
const page=await browser.newPage({viewport:{width:795,height:1124}})
await page.emulateMedia({media:'print'})
const splash='data:image/png;base64,'+fs.readFileSync('site/public/art/campus.png').toString('base64')
const style=fs.readFileSync('scripts/print.css','utf8')
await page.setContent('<html lang="zh-CN"><meta charset=utf-8><title>车辆工程考研择校指南 · 2028</title><style>'+style+'</style><body></body></html>')
await page.evaluate(({chapters:c,programs:d,jobs,jpg})=>{
const sheet=(idx,t)=>{let x=document.createElement('section');document.body.append(x);x.innerHTML='<header><strong>研途指南</strong>　/　2028 硕士统考<span>'+idx+'　'+t+'</span></header><main></main><footer>车辆工程考研择校指南　 ·　2026.12.23<span>'+String(document.querySelectorAll('section').length).padStart(2,'0')+'</span></footer>';return x.querySelector('main')}
const first=sheet('','')
first.parentElement.className='front'
first.innerHTML='<b class="badge">研途指南　 /　 2028 硕士统考</b><h1>车辆工程考研<br><em>择校指南</em></h1><p>浙江大学车辆工程本科生的专业选择、备考与职业规划</p><img src="'+jpg+'"><div class="footbox"><strong>2024 — 2027</strong><br>历史招录与最新计划　 /　 10 章报告　 /　 '+d.length+' 条院校项目记录</div><p class="small">2026 年 12 月 23 日　　独立研究 · 非院校官方出版物</p>'
const index=sheet('导读','报告目录')
let ids=[]
function banner(n,title,lead){return '<div class="banner"><span>'+n+'</span><h1>'+title+'</h1><p>'+lead+'</p></div>'}
const newhome=(title)=>{let n=document.querySelectorAll('section').length+1;ids.push(n);return 'entry'+ids.length}
function hasSpace(b){return b.scrollHeight<=b.clientHeight+1}
for(const ch of c){
 let box=sheet(ch.id,ch.title)
 box.id=newhome(ch.title);ids[ids.length-1]--
 box.innerHTML=banner('第 '+ch.id+' 章',ch.title,ch.desc)
 const tmp=document.createElement('div');tmp.innerHTML=ch.html
 tmp.querySelectorAll('h2').forEach(n=>n.removeAttribute('id'))
 // Keep the ten choices together on a single page.
 const ranking=ch.id==='01'&&tmp.querySelector('.scroll')
 if(ranking){ranking.classList.add('allPicks');box.classList.add('opener')}
 if(ch.id==='04'){
   // Keep the software admissions and quartile tables together on a page.
   for(const t of tmp.querySelectorAll('table')){
     if(t.querySelector('th')?.textContent==='方向 · 专业代码与授予学位')t.classList.add('softDegrees')
     if(['入学年','软院电子信息','2026 普通统考'].includes(t.querySelector('th')?.textContent))t.classList.add('softwareStats')
   }
 }
 const items=[...tmp.children]
 for(let j=0;j<items.length;j++){
    if(ch.id==='10' && items[j].matches('h2') && /^(Python 入门|上坡定速巡航|七个 GitHub|进阶选读|Top 10 各自|已会编程)/.test(items[j].textContent)){
      box=sheet(ch.id,ch.title)
      box.classList.add('studySheet')
      if(items[j].textContent.startsWith('Top 10 各自'))box.classList.add('studyRoutes')
    }
    if(items[j]===ranking)box=sheet(ch.id,ch.title)
    if(ch.longTerm && items[j].matches('h2,h3') && [ch.longTerm.title,'大模型能写程序，还要练什么？','一页结论'].includes(items[j].textContent)){
      box=sheet(ch.id,ch.title)
      if(items[j].textContent!=='一页结论')box.classList.add('techSheet')
    }
    const seq=[items[j]]
    while(/^H[1-4]$/.test(seq.at(-1).tagName)&&j+1<items.length)seq.push(items[++j])
    let start=box.lastElementChild;seq.forEach(x=>box.append(x))
    if(!hasSpace(box)){
      let el=seq.at(-1)
      if(el.querySelector('table')&&el.querySelectorAll('tr').length>5){
        const tt=el.querySelector('table'),body=tt.querySelector('tbody'),rows=[...body.rows]; body.replaceChildren()
        let active=body
        for(const r of rows){
          active.append(r)
          if(!hasSpace(box)){
            r.remove()
            let old=box;box=sheet(ch.id,ch.title)
            if(active===body&&body.children.length<2){seq.forEach(n=>box.append(n));active.append(r);continue}
            let other=tt.cloneNode(true);active=other.querySelector('tbody');active.replaceChildren(r);box.append(other)
          }
        }
      }else if(['UL','OL'].includes(el.tagName)&&el.children.length>1){
        let rows=[...el.children],target=el;el.replaceChildren()
        for(let [i,r] of rows.entries()){target.append(r);if(!hasSpace(box)){r.remove();box=sheet(ch.id,ch.title);if(i===0)seq.forEach(n=>box.append(n));else{target=el.cloneNode(false);target.start=i+1;box.append(target)}target.append(r)}}
      }else{box=sheet(ch.id,ch.title);seq.forEach(x=>box.append(x))}
    }
 }
}
// Balance the last two pages of each long chapter without moving a heading away from its text.
const bs=[...document.querySelectorAll('main')]
for(let i=3;i<bs.length;i++){
 let b=bs[i],a=bs[i-1]
 if(b.id || b.lastElementChild.getBoundingClientRect().bottom-b.getBoundingClientRect().top>345)continue
 for(let j=0;j<8;j++){
  let node=a.lastElementChild;if(!node||a.children.length<3)break
  const items=[node]
  while(node.previousElementSibling?.matches('h2,h3')){node=node.previousElementSibling;items.unshift(node)}
  b.prepend(...items)
  if(!hasSpace(b)||!a.lastElementChild||a.lastElementChild.getBoundingClientRect().bottom-a.getBoundingClientRect().top<370){a.append(...items);break}
  if(b.lastElementChild.getBoundingClientRect().bottom-b.getBoundingClientRect().top>440)break
 }
}
const dataPage=sheet('附录 A','数据速览')
dataPage.classList.add("dataSummary");dataPage.id=newhome('数据');ids[ids.length-1]--
dataPage.innerHTML=banner('附录 A','复试线与岗位样本','入学年口径。各校考试科目和划线方法不一，跨校时不按分数线高低给难度排序。')
const sample=d.filter(p=>p.id!=="c-pku-ss-ai"&&!p.id.startsWith("m-sjtu-c-")&&p.history.filter(h=>h.line!=null).length===3)
const table=(keys,rows)=>'<table><thead><tr>'+keys.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>'<tr>'+x.map(v=>'<td>'+(v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
dataPage.innerHTML+='<h2>三年复试线 / 分</h2>'+table(['项目','2024','2025','2026'],sample.map(p=>[p.id==='c-zju-se'?'浙大软院 · 软件工程（2025 改考）':p.id.startsWith('c-pku-ss-')?'北大软微 · '+(p.id==='c-pku-ss-se'?'软件与 AI 所在组':p.name.slice(3)):p.id==='m-sjtu-c'?'上交 · 控制专硕共用线':p.id==='m-sjtu-ac'?'上交 · 控制学硕':p.school+' · '+p.dept+(p.id==='m-thu-sz'?' 机械 01':p.id==='m-sjtu-m'?' 机械 01':''),...[2024,2025,2026].map(y=>p.history.find(h=>h.year===y)?.line)]))+'<h2>杭州省考匹配人数 / 人</h2><div class="key">2027 届应届硕士及以上　　深蓝为综合管理，浅蓝为其余类别</div>'+jobs.slice(0,10).map(j=>'<div class="bars"><span>'+j.name+'</span><i style="width:'+j.people*4.1+'px"><b style="width:'+j.management*4.1+'px"></b></i><strong>'+j.management+' / '+j.people+'</strong></div>').join('')+'<p class="small">按专业名称及所属类别匹配，含男女分岗、参公和警察职位。专业间有重合。北大软微复试线据第三方转录，历年分组变化见附录 C。</p>'
const links=arr=>arr.map(([n,u])=>'<a href="'+u.replaceAll('&','&amp;')+'">'+n+' ↗</a>').join('　')
for(let i=0;i<d.length;i+=2){
 let box=sheet('附录 B','院校项目卡')
 if(!i){box.id=newhome('项目');ids[ids.length-1]--}
 for(let p of d.slice(i,i+2)){
 let n=d.indexOf(p)+1
 let z=document.createElement('div');z.className='entry'
 z.innerHTML='<div class="label">'+String(n).padStart(2,'0')+'　'+p.school+' · '+p.dept+'　 /　 '+p.field+'</div><h2>'+p.name+'</h2><div class="attrs">'+p.code+' · '+p.degree+'　 '+p.city+'　 /　'+(p.public||('英'+(p.en===1?'一':'二')+'数'+(p.math===1?'一':'二')))+'　 /　'+p.exam+' '+p.subject+'</div><div class="numbers">'+[['2027 · '+(p.countScope||p.scope),p.quota!=null?p.quota+' 人':'待核'],['学制',p.years?p.years+' 年':'待核'],['全程学费',p.fee!=null?p.fee+' 万元':'待核']].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')+'</div><p><b>复试</b>　'+p.retest+'</p><p>'+p.notes+'</p><div class="links">'+links(p.links)+'</div>'
 box.appendChild(z)
 if(z.lastElementChild.getBoundingClientRect().bottom+15>z.getBoundingClientRect().bottom)z.classList.add('compact')
 if(z.scrollHeight>z.clientHeight+1)throw Error('项目卡超长 '+p.id)
 }
 if(i+1>=d.length)box.innerHTML+='<h2>阅读说明</h2><p>合计为多个方向或培养单位共同名额，不能按任一单独项目计算。例如上交智能感知 08–10 共 24 人。“差额估算”按总计划减去公示或拟推免人数等方法计算，具体见各项说明。待核项留待新公告确认。请在 2028 年目录公布时重新核对专业、初复试和专项条件。</p>'
}
let log=sheet('附录 C','历史数据与出处');log.id=newhome('历史');ids[ids.length-1]--
log.innerHTML='<h1>历史数据与出处</h1><p>年份按入学年。人数以各行说明为准。最低、中位和最高分均指初试成绩，横线保留未核数据。点击蓝字查阅资料。</p>'
for(let p of d.filter(p=>p.history.length)){
 const x=document.createElement('div');x.className='record'
 x.innerHTML='<h3>'+p.school+' · '+p.dept+'　'+p.name+'</h3>'+table(['年份','复试线','人数','最低','中位','最高'],p.history.map(h=>[h.year,h.line,h.count,h.minimum,h.median,h.maximum]))+p.history.map(h=>'<p>'+h.year+'　'+h.info+'　'+links(h.links||[['来源',h.link]])+'</p>').join('')
 log.appendChild(x);if(!hasSpace(log)){log=sheet('附录 C','历史数据与出处');log.appendChild(x)}
}
// Keep the last record together with its preceding group when there is space.
if(log.children.length===1){
 const prev=log.parentNode.previousElementSibling.querySelector('main')
 while(prev.querySelectorAll('.record').length>1 && log.children.length<2){
   const item=prev.lastElementChild
   log.prepend(item)
   if(!hasSpace(log)){prev.append(item);break}
 }
}
index.innerHTML=banner('阅读路径','报告目录','按工作任务选方向，按考试组合定路线，按培养和就业条件核项目。点击标题可跳转到相应章节。')+c.concat(['数据速览','院校项目卡','历史数据与出处'].map((title,i)=>({title,id:'ABC'[i],desc:''}))).map(({title,id,desc},i)=>'<a class="idx" href="#entry'+(i+1)+'"><b>'+id+'</b><div>'+title+'<small>'+desc+'</small></div><span>'+String(ids[i]).padStart(2,'0')+'</span></a>').join('')
}, {chapters,programs,jobs,jpg:splash})
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode()))})
const m=await page.evaluate(()=>[...document.querySelectorAll('main')].map((x,i)=>({n:i+1,part:x.parentNode.querySelector('header span').textContent,over:x.scrollHeight-x.clientHeight,w:x.scrollWidth-x.clientWidth,last:Math.round(x.lastElementChild.getBoundingClientRect().bottom-x.getBoundingClientRect().top),num:x.innerText.length})))
console.log('Sheets',m.length,'Overflow:',m.filter(x=>x.over>1||x.w>2).slice(0,9),'sparse:',m.filter(x=>x.last<300))
if(m.some(x=>x.over>1||x.w>2))throw Error('Overflow detected')
await page.pdf({path:'site/public/downloads/guide.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true})
}finally{await browser.close()}
