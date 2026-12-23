import {degree} from '../src/degrees.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync(f,'utf8')
const data=k=>JSON.parse(read('data/'+k+'.json'))
const isURL=s=>/^https?:\/\//.test(s)&&Boolean(new URL(s).hostname)
const programs=data('programs'), chapters=data('chapters'), files=data('files')
const ids=new Set(), history=new Map()
for(const p of programs){
 assert.ok(p.id&&!ids.has(p.id),p.id)
 ids.add(p.id)
 for(const key of ['school','dept','name','code','exam','field','subject','scope','links'])assert.ok(p[key],p.id+' '+key)
 assert.ok(p.links.length&&p.links.every(([n,url])=>n&&isURL(url)),p.id+' links')
 assert.ok(p.quota==null||Number.isInteger(p.quota)&&p.quota>=0,p.id+' quota')
 for(const r of p.history){
  const k=p.id+'-'+r.year
  assert.ok(!history.has(k)&&r.info&&isURL(r.link),k)
  assert.ok(r.count==null||Number.isInteger(r.count)&&r.count>=0,k+' count')
  for(const key of ['line','minimum','median','maximum'])assert.ok(r[key]==null||r[key]>=0&&r[key]<=500,k+' '+key)
  history.set(k,r)
 }
}
for(const row of data('placement')){
 const r=history.get('m-sjtu-m-'+row.year)
 assert.equal(row.all[0],r.count)
 assert.equal(row.all[3],r.median)
 assert.equal(row.main[0],row.dest[0])
 if(row.port)assert.equal(row.port[0],row.dest[1])
 for(const arr of [row.all,row.main,row.port].filter(Boolean))assert.deepEqual(arr.slice(1),arr.slice(1).sort((a,b)=>a-b))
}
for(const j of data('jobs'))assert.ok(j.management<=j.people&&j.positions<=j.people,j.name)
const generated=JSON.parse(read('src/chapters.json'))
assert.equal(generated.length,chapters.length)
generated.forEach((c,i)=>{
 assert.ok(c.title===chapters[i][0]&&c.toc.length&&c.text.length>1000,c.title)
})
const base='site/public/downloads/'
for(const [title,,file] of files)assert.ok(fs.statSync(base+file).size>100,title)
for(const [file,n] of [['history',history.size],['programs',programs.length]])assert.equal(read(base+file+'.csv').trim().split(/\r?\n/).length,n+1)
for(const f of [base+'guide.md',base+'history.csv',base+'programs.csv','src/chapters.json','data/programs.json']){
 assert.doesNotMatch(read(f),/\/Users\/|file:\/\/\/|turn\d+(search|view|open)\d+|sandbox:\/|【\d+†/)
}
if(fs.existsSync('preview/index.html')){
 const h=read('preview/index.html')
 assert.doesNotMatch(h,/<script src=|<link rel="stylesheet"|\/Users\//)
 for(const [,,file] of files)assert.ok(h.includes(fs.readFileSync(base+file).toString('base64')),file+' must be embedded')
}
console.log('通过校验 · '+programs.length+' 个项目 / '+history.size+' 条历史记录 / '+chapters.length+' 章 / '+files.length+' 份资料')

const cohorts=data('shortlist2026')
for (const [id,n,median,rank] of [['m-zju-c',98,409.5,70],['m-zju-v',55,404,36],['m-sjtu-m',113,384,21],['m-sjtu-c',52,384.5,10],['m-sjtu-ac',12,384,2]]) {
 const raw=cohorts.find(g=>g.id===id)
 const arr=Object.entries(raw.counts).flatMap(([v,c])=>Array(c).fill(Number(v))).sort((a,b)=>a-b)
 assert.equal(arr.length,n)
 assert.equal((arr[Math.floor(n/2)]+arr[Math.floor((n-1)/2)])/2,median)
 assert.equal(arr.filter(x=>x>400).length+1,rank)
 assert.ok(isURL(raw.link))
}
assert.notEqual(history.get('m-zju-v-2026').line,390,'Do not promote the group shortlist minimum to a vehicle cutoff')
if(fs.existsSync('preview/advice.html')){
 const brief=read('preview/advice.html')
 assert.match(brief,/给浙大车辆同学的考研建议/)
 assert.doesNotMatch(brief,/<script src=|href="#\/|href="\.\/|\/Users\//)
 assert.equal(brief,read('site/.vitepress/dist/advice.html'))
 assert.ok(read('preview/index.html').includes(Buffer.from(brief).toString('base64')))
 console.log('五组名单的样本数、中位数、400 分排位及转发版页面均通过校验')
}

const {gradeProgram}=await import('../src/grade.js')
const grades=data('difficulty')
assert.equal(grades.main.length,10)
assert.equal(grades.other.length,programs.length-grades.main.length)
const scored=[...grades.main,...grades.other]
assert.deepEqual(scored.map(r=>r.id).sort(),[...ids].sort())
const papers=new Map()
for(const row of scored){
 const p=programs.find(x=>x.id===row.id)
 assert.equal(row.values.length,4)
 assert.ok(row.values.every(v=>v===null||(Number.isInteger(v)&&v>=1&&v<=5)),row.id)
 assert.ok(row.reason&&row.label)
 if(grades.main.includes(row)){
  for(const key of ['entry','interview','gap','choice','paper'])assert.ok(row[key]?.length>12,row.id+' '+key)
 }
 const g=gradeProgram(p,row)
 if(row.values.includes(null)||row.proxy)assert.ok(g.provisional&&g.level!==3)
 if(g.level===3)assert.ok(row.condition)
 const key=p.exam==='408'?'408':p.school+' '+p.exam
 if(papers.has(key))assert.equal(papers.get(key),row.values[0],key)
 papers.set(key,row.values[0])
}
assert.deepEqual(grades.main.map(g=>gradeProgram(programs.find(p=>p.id===g.id),g).level),[3,3,4,4,4,5,5,5,5,5])
assert.equal(grades.main.find(g=>g.id==='m-fdu-m').values[1],null)
const editions=['site/.vitepress/dist/index.html','preview/index.html','preview/advice.html'].map(read)
const gradePortions=editions.map(h=>h.replaceAll('#/home/','#note-').match(/<section id="note-difficulty"[\s\S]+?<\/section>/)?.[0])
assert.ok(gradePortions[0]?.includes('跨考成本'))
assert.equal(new Set(gradePortions).size,1,'Rating sections must be identical across all editions')
assert.equal((gradePortions[0].match(/class="ratingItem"/g)||[]).length,programs.length)
for(const g of scored)assert.ok(gradePortions[0].includes('id="rating-'+g.id+'"'),g.id)
console.log('Top 10 对应的 11 个方向、五项补充对照、清北及院所八项、其余项目和所有网页版本的评级与依据一致')

assert.equal(new Set(grades.featured).size,8)
for (const id of grades.featured) assert.ok(grades.other.some(r=>r.id===id))
const sj=data('sjtu'), ref2027=programs.filter(p=>p.school==='上交' && p.exam==='816')
assert.equal(ref2027.filter(p=>p.code==='085400').reduce((n,p)=>n+p.quota,0),71)
assert.deepEqual(sj.map(y=>y.rows[1].entrants),[69,61,52])
assert.deepEqual(sj.map(y=>y.rows[1].admitted?.med??null),[409,388,null])
assert.deepEqual(sj.map(y=>y.rows.at(-2).admitted?.n??null),[63,71,null])
assert.deepEqual(sj.map(y=>y.rows.at(-1).line),[352,348,367])
for (const y of sj) {
 const prof=y.rows.slice(1,-2),total=y.rows.at(-1)
 assert.equal(prof.reduce((sum,r)=>sum+r.entrants,0),total.entrants)
 if(y.year!==2026)assert.equal(prof.reduce((sum,r)=>sum+r.admitted.n,0),total.admitted.n)
 for(const r of y.rows) {
  assert.equal(r.entrants,r.shortlist?.n??0)
  if(y.year==2026){assert.equal(r.admitted,null);assert.equal(r.composite,null)}
  else{
   assert.equal(r.retained+r.incoming,r.admitted.n)
   assert.equal(r.retained+r.moved+r.out,r.entrants)
   assert.equal(r.admitted.n,r.composite.n)
  }
  for(const d of [r.admitted,r.shortlist,r.composite].filter(Boolean)){
   const a=[d.low,d.q1,d.med,d.q3,d.high]
   assert.deepEqual(a,[...a].sort((x,y)=>x-y))
  }
  if(['joint','all','ah'].includes(r.key)) continue
  const id='m-sjtu-'+(['ac','c'].includes(r.key)?r.key:'c-'+r.key)
  const h=history.get(id+'-'+y.year)
  assert.deepEqual([h.line,h.count,h.minimum,h.median,h.maximum],[r.line,r.admitted?.n??null,r.admitted?.low??null,r.admitted?.med??null,r.admitted?.high??null])
 }
}
assert.equal(read(base+'sjtu-control.csv').split(/\r?\n/).length,1+sj.reduce((n,y)=>n+y.rows.length,0))
assert.ok(editions[2].includes(fs.readFileSync(base+'sjtu-control.csv').toString('base64')))
for(const key of ['risks','schools','industry','soft','chips','computing']){
 const text=editions.map(h=>h.split('<section id="note-'+key+'"')[1]?.split('</section>')[0].replace(/<[^>]*>/g,''))
 assert.ok(text[0]?.length>400)
 assert.equal(new Set(text).size,1,key)
}
assert.equal(new Set(programs.filter(p=>p.school==='中科院').map(p=>p.dept)).size,12)
assert.equal(programs.find(p=>p.id==='c-nju-sz-se').quota,24)
console.log('上交分方向与转入转出、2026 年拟录留空、7 所重点高校、6 所行业备选高校、12 家院所和转发附件校验通过')

for(const h of editions) {
 assert.match(h,/我建议你先试试控制方向/)
 assert.doesNotMatch(h,/我建议你先试车辆控制/)
 for(const label of ['电工所','微小卫星创新院','空间应用中心','力学所','理化所'])assert.ok(h.includes(label),label)
}
for(const id of ['m-cas-iee','m-cas-iee-ac']){
 const p=programs.find(v=>v.id===id)
 assert.equal(p.exam,'837')
 assert.equal(p.history.find(x=>x.year===2026).count,null)
 assert.deepEqual(p.history.map(x=>x.line),[335,351])
 assert.equal(gradeProgram(p,scored.find(r=>r.id===id)).level,5)
}

const industry=programs.filter(p=>p.industry)
assert.equal(new Set(industry.map(p=>p.school)).size,6)
assert.equal(new Set(programs.filter(p=>!p.industry&&p.school!=='中科院').map(p=>p.school)).size,7)
assert.equal(industry.length,21)
for (const [pool,size,n] of [['sjtu-sense',3,24],['sjtu-sense-cet',2,20],['sjtu-sense-sz',2,6],['sjtu-020-085500',2,88]]) {
 const ps=programs.filter(p=>p.pool===pool)
 assert.equal(ps.length,size)
 assert.ok(ps.every(p=>p.scope==='合计'&&p.quota===n))
}
for(const y of [2024,2025])assert.equal(history.get('m-nju-'+y).median,null)
for(const k of ['m-pku-mech','m-pku-amr'])assert.equal(history.get(k+'-2026').line,null)
assert.deepEqual([2024,2025,2026].map(y=>history.get('m-cas-sz-'+y).count),[11,9,12])
const matrix=editions[0].match(/<section id="note-schools">[\s\S]*?<\/section>/)[0]
const more=editions[0].match(/<section id="note-industry">[\s\S]*?<\/section>/)[0]
for (const p of programs)assert.ok((p.industry?more:matrix).includes('#/project/'+p.id+'"'),p.id+' missing in school comparison')

const picks=data('recommendations')
const topIds=picks.items.map(item=>item.id)
const rankedNames=[...picks.items,...picks.extra]
assert.equal(picks.criteria.reduce((sum,[,weight])=>sum+weight,0),100)
assert.deepEqual(topIds,['m-ustc-iat','m-sjtu-m','m-ustc-ist','c-zju-se','c-pku-ss-se','m-zju-c','c-pku-ss-ic','m-zju-me','m-nju','c-zju-ic-02'])
const expectedCodes=['085400','085500','085400','085400','085400','085400','085400','085500','085406','085400']
assert.deepEqual(topIds.map(id=>programs.find(p=>p.id===id).code),expectedCodes)
assert.ok(read(base+'programs.csv').includes('"专业代码","授予学位"'))
for(const p of programs){
 const award=degree(p)
 assert.ok(read(base+'programs.csv').includes('"'+p.code+'","'+award+'","'+p.exam+'"'),p.id)
 if(p.id.startsWith('c-pku-ss-'))assert.deepEqual([p.code,award],['085400','电子信息硕士'])
}
const technical=data('long-term')
const techIds=technical.map(t=>t.id)
assert.deepEqual(techIds,['m-ustc-ist','m-zju-c','m-ustc-iat','c-zju-se','m-sjtu-m'])
assert.deepEqual(techIds.map(id=>topIds.indexOf(id)+1),[3,6,1,4,2])
assert.equal(new Set(rankedNames.map(item=>item.id)).size,rankedNames.length)
assert.ok(rankedNames.every(item=>ids.has(item.id)&&item.short))
assert.ok(picks.items.every(item=>item.reason&&item.name&&item.school))
const cityFor=id=>rankedNames.find(p=>p.id===id).campusCity||programs.find(p=>p.id===id).city
assert.deepEqual(topIds.map(cityFor),['合肥','上海','合肥','宁波','北京','杭州','北京','杭州','苏州','杭州'])
assert.equal(picks.goals.length,8)
for(const goal of picks.goals){
 assert.equal(goal.ids.length,3)
 assert.equal(new Set(goal.ids).size,3)
 assert.ok(goal.name&&goal.why&&goal.ids.every(id=>rankedNames.some(item=>item.id===id)))
}
const rankingTexts=editions.map((html,i)=>{
 const start=html.indexOf('<section id="note-top10"')
 const middle=html.indexOf('<section id="note-goals"')
 const end=html.indexOf('<section id="note-difficulty"')
 const feature=html.indexOf('<section id="note-llm"')
 assert.ok(start<feature&&feature<middle)
 assert.equal(html.split('id="note-llm"').length,2)
 const topic=html.slice(feature,middle)
 assert.ok(topic.includes('大模型时代如何选专业')&&topic.includes('长期技术发展 Top 5'))
 assert.deepEqual(Array.from(topic.matchAll(/data-tech-pick="([^"]+)"/g),m=>m[1]),techIds)
 const route=i===2?'#py-route-':'#/python/route/'
 for(const [index,t] of technical.entries()){
   const row=topic.split('data-tech-pick="')[index+1].split('</li>')[0]
   for(const token of [t.why,t.focus,t.source[1],cityFor(t.id),'综合第 '+(topIds.indexOf(t.id)+1)+' 名','href="'+route+t.id+'"'])assert.ok(row.includes(token),token)
 }
 assert.ok(html.indexOf('class="opening"')>=0&&html.indexOf('class="opening"')<start&&start<middle&&middle<end)
 assert.deepEqual(Array.from(html.slice(start,middle).matchAll(/data-pick="([^"]+)"/g),m=>m[1]),topIds)
 assert.equal((html.slice(middle,end).match(/<tbody/g)||[]).length,8)
 for(const [j,id] of topIds.entries()){
   const row=html.split('data-pick="'+id+'"')[1].split('</tr>')[0]
   const code=expectedCodes[j],award=code==='085500'?'机械硕士':'电子信息硕士'
   assert.ok(row.includes(code)&&row.includes(award),id+' admissions code and degree')
 }
 const cities=Array.from(html.slice(start,end).matchAll(/class="schoolCity">([^<]+)</g),m=>m[1])
 assert.deepEqual(cities,[...topIds,...picks.goals.flatMap(g=>g.ids)].map(cityFor))
 assert.ok(!html.slice(start,end).includes('<button'))
 return html.slice(start,end).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
})
assert.equal(new Set(rankingTexts).size,1,'Top 10 and goal advice must agree in all three editions')

const soft=programs.filter(p=>p.id.startsWith('c-pku-ss-'))
assert.deepEqual(soft.map(p=>[p.exam,p.math,p.quota]),[['408',1,81],['408',1,135],['803',1,50],['831',2,62]])
assert.equal(picks.items[3].id,'c-zju-se')
assert.equal(picks.items[4].paired,soft[1].id)
assert.equal(picks.items[6].id,'c-pku-ss-ic')
assert.equal(picks.items[7].id,'m-zju-me')
assert.equal(picks.items[9].id,'c-zju-ic-02')
assert.ok(picks.extra.some(e=>e.id==='c-pku-ss-fin'))
assert.equal(soft[0].quota+soft[1].quota,216)
assert.equal(gradeProgram(soft[3],scored.find(r=>r.id===soft[3].id)).level,5)
const report=read(base+'guide.md')
for(const r of picks.items)assert.ok(report.includes(r.reason),r.id)
const techReport=report.split('## 大模型时代如何选专业\n')[1].split('## 一页结论')[0]
assert.deepEqual(Array.from(techReport.matchAll(/#\/python\/route\/([\w-]+)/g),m=>m[1]),techIds)
for(const t of technical){
 assert.ok(techReport.includes(t.why)&&techReport.includes(t.focus)&&isURL(t.source[1])&&techReport.includes(t.source[1]))
}
assert.ok(!techReport.includes('{{tech5}}'))
for(const g of picks.goals)assert.ok(report.includes(g.why),g.name)
// These dates, quotas and score weights have different denominators. Keep the caveats in every edition.
const currentChecks=[
 ['mechanical','88','43 人','第一学年','行业导师'],
 ['soft','原计划差额','221 人','362 人','34 人','216 人'],
 ['control','12.5%','分方向复试','02 具身智能 19 人','03 智能感知与具身智能系统 9 人'],
 ['exam','南大 865','832','831'],
 ['career','综合管理','285 个职位代码','六级 425 分'],
 ['plan','1 月 6 日','1 月 16 日','2 月 19 日','6 月 15 日']
]
const jobRows=['计算机技术','机械工程','电子信息','软件工程','机械','控制工程']
for(const html of editions) {
 const article=html.match(/<article class="letter"[\s\S]*?<\/article>/)[0]
 for(const [id,...fragments] of currentChecks) {
   const section=article.split('id="note-'+id+'"')[1].split('</section>')[0]
   for(const text of fragments)assert.ok(section.includes(text),id+' '+text)
 }
 const jobTable=article.split('class="jobsFig"')[1].split('</figure>')[0]
 const fields=Array.from(jobTable.matchAll(/<tr><th>([^<]+)<\/th><td>(\d+) 个<\/td><td>(\d+) 人<\/td><td>(\d+) 人<\/td><\/tr>/g),m=>[m[1],+m[2],+m[3],+m[4]])
 const expected=data('jobs').filter(j=>jobRows.includes(j.name)).map(j=>[j.name,j.positions,j.people,j.management])
 assert.equal(fields.length,jobRows.length)
 assert.deepEqual(fields,expected)
}
for(const term of ['12.5%','临港 43 人','校级硕士推免公示','362 人','1 月 16 日','六级 425 分'])assert.ok(report.includes(term),term)
console.log('各版本招生口径、校历节点、复试权重与六项杭州岗位样本已核对')
for(const key of ['soft','chips','risks','computing','zjusoft']){
 assert.ok(report.includes(read('content/'+key+'.md').trim()))
 for(const h of editions)assert.ok(h.includes('id="note-'+key+'"'))
}
console.log('Top 10、八类目标、北大软微与芯片专题内容同步')

// Every rank and quartile must be reproducible from a complete anonymous series.
const distReport=JSON.parse(read('src/topHistory.json'))
assert.deepEqual(distReport.groups.map(g=>g.id),topIds)
let fullGroups=0
for(const g of distReport.groups){
 assert.deepEqual(g.rows.map(r=>r.year),[2024,2025,2026])
 for(const r of g.rows){
  assert.ok(r.links.length && r.links.every(([name,url])=>name&&isURL(url)),g.id+' '+r.year)
  const h=history.get(g.id+'-'+r.year)
  assert.equal(r.line,h.line)
  assert.deepEqual(['n','low','med','high'].map(k=>r.admit[k]??null),[h.count,h.minimum,h.median,h.maximum])
  for(const part of [r.shortlist,r.admit]){
   if(!part.counts)continue
   fullGroups++
   const a=Object.entries(part.counts).flatMap(([x,n])=>{
    assert.ok(Number.isInteger(n)&&n>0&&+x>=300&&+x<=460,g.id)
    return Array(n).fill(+x)
   }).sort((a,b)=>a-b)
   assert.equal(part.n,a.length)
   assert.ok(isURL(part.url))
   assert.equal(part.med,(a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2)
   assert.deepEqual([part.low,part.high],[a[0],a.at(-1)])
   for(const [k,q] of [['q1',1],['q3',3]]){
    const i=(a.length-1)*q
    assert.equal(part[k],(a[Math.floor(i/4)]*(4-i%4)+a[Math.ceil(i/4)]*(i%4))/4)
   }
  }
 }
 if(g.target!=null){
  const r=g.rows[2],d=r.admit.counts?r.admit:r.shortlist
  assert.ok(d.counts&&g.target%5===0&&g.target>=d.q3&&g.target<d.q3+5)
 }
}
assert.equal(fullGroups,28)
const se=distReport.groups.find(g=>g.id==='c-zju-se')
assert.equal(se.basis,'入围')
assert.equal(se.target,405)
const seBands=[0,0,0,0]
for(const [n,c] of Object.entries(se.rows[2].shortlist.counts))seBands[n<380?0:n<390?1:n<400?2:3]+=c
assert.deepEqual(seBands,[52,72,69,83])
assert.equal(se.rows[2].shortlist.counts[400],3)
assert.deepEqual(se.rows.map(r=>r.line),[320,351,373])
assert.deepEqual(se.rows.map(r=>r.admit.n),[83,97,134])
assert.ok(se.rows.every(r=>r.admit.med==null&&!r.admit.counts))
assert.ok(!se.rows[0].shortlist.counts)
const softGrade=scored.find(g=>g.id==='c-zju-se')
assert.deepEqual(softGrade.values,[5,4,4,5])
for(const [y,n,lo,q1,med,q3,hi,rank,ties,math,cs] of [
 [2025,220,351,358,367,381,428,13,16,121,113],
 [2026,276,373,382,391,402,435,81,13,136,114]
]){
 const d=se.rows.find(r=>r.year===y).shortlist
 assert.deepEqual([d.n,d.low,d.q1,d.med,d.q3,d.high],[n,lo,q1,med,q3,hi])
 assert.equal(Object.entries(d.counts).filter(([x])=>+x>400).reduce((a,[,k])=>a+k,1),rank)
 assert.equal(Math.max(...Object.values(d.counts)),ties)
 assert.deepEqual([d.subjectMedians['数学一'],d.subjectMedians['408']],[math,cs])
}
for(const h of editions){
 const topic=h.split('id="note-zjusoft"')[1].split('id="note-pkusoft"')[0]
 for(const fact of ['103 人','878','351','373','276','134','6%','12.25%','8.6 分','18.8 分','机考缺考','C++'])assert.ok(topic.includes(fact),fact)
 assert.ok(h.includes('id="rating-c-pku-ss-ic"'))
}
const ic=distReport.groups[6]
assert.deepEqual(ic.rows.map(r=>r.line),[360,350,378])
assert.equal(ic.target,null)
assert.ok(ic.rows.every(r=>r.admit.n==null&&r.admit.med==null))
assert.equal(distReport.mixed[1].admit.n,327)
assert.equal(distReport.mixed[1].admit.med,376)
assert.equal(history.get('m-zju-me-2026').line,null)
assert.equal(history.get('c-zju-ic-02-2026').line,null)
const scoresCSV=fs.readFileSync(base+'top10-history.csv')
assert.equal(scoresCSV.toString().split(/\r?\n/).length,34)
assert.ok(editions[2].includes(scoresCSV.toString('base64')))
assert.doesNotMatch(report,/\{\{rank400\}\}/)
for(const h of editions){
 const article=h.match(/<article class="letter"[\s\S]*?<\/article>/)[0]
 assert.equal((article.match(/<section id="note-/g)||[]).length,17)
 assert.match(article,/<details id="note-sjtu" class="schoolDeep">/)
 assert.ok(article.indexOf('id="note-risks"')<article.indexOf('id="note-sjtu"')&&article.indexOf('id="note-sjtu"')<article.indexOf('id="note-schools"'))
 assert.deepEqual(Array.from(article.matchAll(/id="history-([^"]+)"/g),m=>m[1]),topIds)
 const plot=article.match(/<figure class="scorePlot">[\s\S]*?<\/figure>/)[0]
 assert.deepEqual(Array.from(plot.matchAll(/data-group="([^"]+)"/g),m=>m[1]),distReport.groups.filter(g=>g.rows[2].shortlist.counts).map(g=>g.id))
}
console.log('16 个编号章节、长期技术 Top 5 专题、默认折叠专题、Top 10 三年记录和 '+fullGroups+' 组完整入围或录取分布校验通过')

const study=data('python')
const routeIds=[...topIds,'c-pku-ss-fin']
assert.equal(study.projects.length,7)
assert.equal(study.exercises.length,4)
assert.deepEqual(Object.keys(study.routes).sort(),[...routeIds].sort())
const keys=study.projects.map(x=>x.key)
assert.equal(new Set(keys).size,keys.length)
for(const [number,steps,task] of Object.values(study.routes)){
 assert.ok(study.exercises.some(e=>e.file.startsWith(number+'_'))&&steps.every(k=>keys.includes(k)))
 assert.ok(report.includes(task))
}
for(const {file} of study.exercises){
 const nb=JSON.parse(read(base+file))
 assert.equal(nb.nbformat,4)
 assert.equal(nb.cells.filter(c=>c.cell_type==='code'&&c.source.join('').includes('TODO')).length,2)
 assert.ok(nb.cells.every(c=>c.cell_type!=='code'||(c.outputs.length===0&&c.execution_count===null)))
 assert.doesNotMatch(read(base+file),/\/Users\/|file:\/\/\/|sandbox:\/|turn\d+(?:view|search)/)
}
const lessons=[study.bundle,...study.exercises.map(e=>e.file)]
for(const file of lessons){
 assert.ok(files.some(r=>r[2]===file)&&report.includes('/downloads/'+file))
 assert.ok(editions[2].includes(fs.readFileSync(base+file).toString('base64')),file)
}
assert.doesNotMatch(report,/\{\{python-study\}\}/)
const fieldKeys=['all','basics','mechanical','control','computing','finance','ic']
assert.deepEqual(study.fields.map(f=>f.key),fieldKeys)
assert.deepEqual(study.fields.flatMap(f=>f.routes||[]).sort(),[...routeIds].sort())
for(const f of study.fields.slice(1)){
 assert.ok(f.name&&f.tip&&f.third&&f.fourth)
 assert.ok(f.projects.length&&f.projects.every(k=>keys.includes(k)),f.key)
 assert.ok(f.exercises.length&&f.exercises.every(n=>lessons.some(file=>file.startsWith(n+'_'))),f.key)
 for(const id of f.routes||[]){
  const [exercise,steps]=study.routes[id]
  assert.ok(f.exercises.includes(exercise)&&steps.every(k=>f.projects.includes(k)),f.key+' '+id)
 }
}
for(const [i,html] of editions.entries()){
 const part=html.match(/<section id="note-python"[\s\S]*?<\/section>/)[0].split('<div id="note-ai"')[0]
 const forward=i===2
 assert.ok(html.indexOf('id="note-python"')<html.indexOf('id="note-plan"'))
 const top=html.match(/<section id="note-top10"[\s\S]*?<\/section>/)[0]
 assert.deepEqual(Array.from(top.matchAll(/class="studyLink" href="([^"]+)"/g),m=>m[1]),topIds.map(id=>(forward?'#py-route-':'#/python/route/')+id))
 if(!forward){
  assert.match(html,/<nav[^>]*>[\s\S]*?href="#\/python"[^>]*>Python 试学/)
  assert.ok(part.includes('href="#/python"')&&part.includes('href="#/python/routes"')&&part.includes(study.bundle))
  assert.doesNotMatch(part,/pyProject|pyStudy|pyRoutes/)
  continue
 }
 assert.match(part,/<details class="pyFold" id="py-fold">/)
 assert.deepEqual(Array.from(part.matchAll(/data-field="([^"]+)"/g),m=>m[1]),fieldKeys)
 assert.deepEqual(Array.from(part.matchAll(/id="py-route-([^"]+)"/g),m=>m[1]),routeIds)
 assert.deepEqual(Array.from(part.matchAll(/data-project-key="([^"]+)"/g),m=>m[1]),keys)
 assert.deepEqual(Array.from(part.matchAll(/data-route-id="([^"]+)"/g),m=>m[1]),routeIds)
 assert.deepEqual([...new Set(Array.from(part.matchAll(/download="([^"]+)"/g),m=>m[1]))],lessons)
 assert.ok(part.includes(fs.readFileSync('src/cruise.png').toString('base64')))
 for(const p of study.projects){
  for(const url of [p.url,p.example]){
   assert.equal(new URL(url).hostname,'github.com')
   assert.ok(report.includes(url)&&part.includes(url),p.name)
  }
  assert.ok(part.includes(p.task)&&report.includes(p.task),p.key)
 }
 for(const [,,task] of Object.values(study.routes))assert.ok(part.includes(task))
}
console.log('Python 试学 · 独立导航、6 个筛选方向、7 个 GitHub 项目、4 份原创练习、10 条主榜路线、金融科技补充路线和离线下载校验通过')

const coach=data('coach')
const skillZip=coach.name+'.zip'
assert.equal(files.filter(r=>r[2]===skillZip).length,1)
assert.equal(coach.examples.length,6)
assert.equal(new Set(coach.examples.map(e=>e.title)).size,6)
for(const html of editions.slice(0,2)){
 const nav=html.match(/<nav[^>]*>[\s\S]*?<\/nav>/)[0]
 assert.match(nav,/href="#\/python"[^>]*>Python 试学[\s\S]*?href="#\/ai"[^>]*>AI 学习助手/)
 const entry=html.match(/<div id="note-ai" class="aiEntry">[\s\S]*?<\/div>/)[0]
 assert.ok(entry.includes('href="#/ai"')&&entry.includes(coach.title))
}
const aiBlock=editions[2].split('<div id="note-ai">')[1].split('</section>')[0]
assert.match(aiBlock,/<details class="aiFold" id="ai-fold">/)
assert.ok(aiBlock.includes('download="'+skillZip+'"')&&aiBlock.includes(fs.readFileSync(base+skillZip).toString('base64')))
assert.equal(aiBlock.match(/class="aiInstall"/g)?.length,3)
assert.ok(aiBlock.includes('~/.agents/skills/'+coach.name+'/SKILL.md'))
assert.ok(aiBlock.includes('%USERPROFILE%\\.agents\\skills\\'+coach.name+'\\SKILL.md'))
assert.equal(aiBlock.match(/class="aiExample"/g)?.length,coach.examples.length)
for(const {title,guide,prompt} of coach.examples){
 assert.ok(guide&&title&&prompt.startsWith('$'+coach.name+' '))
 for(const text of [title,guide,prompt])assert.ok(aiBlock.includes(text),title)
}
console.log('AI 学习助手 · 导航、三种系统的安装说明、六个示例与转发版内嵌下载校验通过')
