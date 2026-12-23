import {degree} from '../src/degrees.js'
import fs from 'node:fs'
import {buildHistory,csvRows,reportTables,ranksAt400,method,goals} from './history.mjs'
import {pythonStudy,plotUrl,site} from './pythonStudy.mjs'
import MarkdownIt from 'markdown-it'
const md=new MarkdownIt({html:false,linkify:false})
const read=f=>fs.readFileSync(f,'utf8')
const list=JSON.parse(read('data/chapters.json'))
const data=JSON.parse(read('data/programs.json'))
let appendix='\n\n# 附录 A · 院校项目卡\n\n'
let whole='# 2028 车辆工程考研择校指南\n\n按入学年整理，资料核对至 2026 年 12 月 23 日。独立研究，供统考决策参考。\n\n'
function link([name,url]){return '['+name+']('+url+')'}
function metric(n){return n??'—'}
const cases=data.map(p=>{
 const title=p.school+' · '+p.dept+'｜'+p.name
 let article='## '+title+'\n\n'+p.city+'　/　'+p.code+' · '+degree(p)+'　/　英'+(p.en===1?'一':'二')+'数'+(p.math===1?'一':'二')+'　/　'+p.exam+' '+p.subject+'\n\n'
 article+='**2027 '+(p.countScope||p.scope)+'**　'+(p.quota==null?'待核':p.quota+' 人')+'　　**全程学费**　'+(p.fee==null?'待核':p.fee+' 万元')+'　　**学制**　'+(p.years?p.years+' 年':'待核')+'\n\n'
 article+=(p.public?'**公共课组合（另考政治）**　'+p.public+'\n\n':'')+'**复试**　'+p.retest+'\n\n'+p.notes+'\n\n'+p.links.map(link).join(' · ')+'\n\n'
 appendix+=article
 return {title,html:md.render(article)}
})
// Compile each edition from the same ordered choices, topic text and project records.
const topicHTML=raw=>md.render(raw).replaceAll('<a href="http','<a target="_blank" rel="noopener" href="http')
const topics=[['zjusoft','浙大软件学院，跨考软件工程有多难？'],['soft','北大软微，四个统考方向怎么选？'],['chips','跨考微电子与集成电路，就业认可度如何？'],['risks','招生名额和复试线，哪些地方容易误判？'],['computing','计算机与电子信息，怎么选专业课和工作？']].map(([key,title])=>{
 const raw=read('content/'+key+'.md').trim()
 const html=topicHTML(raw)
 return {key,title,raw,html}
})
const picks=JSON.parse(read('data/recommendations.json'))
const history=buildHistory(picks,data,JSON.parse(read('data/score-samples.json')))
fs.writeFileSync('src/topHistory.json',JSON.stringify({...history,method,goals}))
const names=new Map([...picks.items,...picks.extra].map(p=>[p.id,p.short]))
const degrees=read('content/degrees.md').trim()
const rankedNote=[
 '## 院校与专业 Top 10 的排序依据','',
 '按全日制统考、硕士毕业就业、希望避开传热学来排。假设尚未系统学完 408，也没有芯片设计经历。城市只标位置。以下权重表达取舍，顺序是综合判断，不能当作录取率或起薪排名。','',
 picks.criteria.map(([n,w,why])=>'- **'+n+' '+w+'%**　'+why+'。').join('\n'), '',
 '| 顺序 | 院校与专业 | 专业代码 授予学位 | 推荐理由与取舍 |','|---|---|---|---|',
 ...picks.items.map((t,i)=>{
   const p=data.find(p=>p.id===t.id)
   const label=t.school+'（'+(t.campusCity||p.city)+'）'+t.name+(t.paired?' / '+t.pairedName:'')
   return '| '+(i+1)+' | '+label+' · '+p.exam+' | '+p.code+' '+degree(p)+' | '+t.reason+' |'
 }), '',
 '第 4 名浙大软院只计软件工程。第 5 名北大软微 01、02 统一排名，合为一项。第 7 名北大软微 03 能衔接车规芯片验证，跨考补课量大于控制。偏好装备研发时，第 8 名浙大机械更合适。金融科技见金融业务与研究推荐。'
].join('\n')
// Keep the technical shortlist separate, deriving titles, locations and original ranks from the main list.
const technical=JSON.parse(read('data/long-term.json')).map(t=>{
 const rank=picks.items.findIndex(p=>p.id===t.id)
 if(rank<0)throw Error('Missing Top 10 entry: '+t.id)
 const {school,name,campusCity}=picks.items[rank]
 const p=data.find(p=>p.id===t.id)
 return {...t,rank:rank+1,school,name,city:campusCity||p.city,code:p.code,degree:degree(p)}
})
const feature=read('content/llm.md').trim()
const [heading,...body]=feature.split('\n')
const [before,after]=body.join('\n').split('{{tech5}}')
const longTerm={title:heading.slice(3),before:topicHTML(before),after:topicHTML(after),items:technical}
const techTable=[
 '| 顺序 | 院校与专业 | 推荐课题与取舍 |','|---|---|---|',
 ...technical.map((t,i)=>'| '+(i+1)+' | **'+t.school+'**（'+t.city+'）'+t.name+' · '+t.code+' '+t.degree+' · 综合第 '+t.rank+' · '+link(['试学',site+'#/python/route/'+t.id])+' | **'+t.focus+'**　'+t.why+' '+link(t.source)+' |')
].join('\n')
const techNote=feature.replace('{{tech5}}',techTable)
const goalsNote=[
 '## 八个目标下的前三项推荐','',
 '| 目标 | 依次推荐 | 调整顺序的条件 |','|---|---|---|',
 ...picks.goals.map(g=>'| '+g.name+' | '+g.ids.map(id=>names.get(id)).join('、')+' | '+g.why+' |')
].join('\n')
const chapters=list.map(([title,desc],i)=>{
 const id=String(i+1).padStart(2,'0')
 let raw=read('content/'+id+'.md').trim()
 if(id==='01')raw=raw.replace('## 一页结论',rankedNote+'\n\n'+techNote+'\n\n## 一页结论')+'\n\n## 专业代码与授予学位怎么查？\n\n'+degrees
 const special=topics.filter(t=>({zjusoft:'04',soft:'04',chips:'04',risks:'05',computing:'03'})[t.key]===id)
 if(id==='05')raw=reportTables(history)+'\n\n'+raw.replace('{{rank400}}',ranksAt400(history))
 if(special.length)raw+='\n\n'+special.map(t=>'## '+t.title+'\n\n'+t.raw).join('\n\n')
 if(id==='09')raw=goalsNote+'\n\n'+raw
 if(id==='10')raw=raw.replace('{{python-study}}',()=>pythonStudy(picks))
 whole+='\n# '+id+' '+title+'\n\n'+desc+'\n\n'+raw+'\n'
 const toc=[]
 let html=md.render(raw)
 if(id==='10')html=html.replace(plotUrl,'data:image/png;base64,'+fs.readFileSync('src/cruise.png').toString('base64'))
 html=html.replace(/<h2>(.*?)<\/h2>/g,(_,title)=>{toc.push(title.replace(/<[^>]+>/g,''));return '<h2 id="toc'+(toc.length-1)+'">'+title+'</h2>'}).replaceAll('<table>','<div class="scroll"><table>').replaceAll('</table>','</table></div>').replaceAll('<a href="http','<a target="_blank" rel="noopener" href="http')
 return {id,title,desc,html,toc,...(id==='01'?{longTerm,degrees:topicHTML(degrees)}:{}),...(special.length?{topics:special.map(({key,title,html})=>({key,title,html}))}:{}),text:html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')}
})
fs.writeFileSync('src/chapters.json',JSON.stringify(chapters))
const headers=['编号','院校','培养单位','方向','专业组','地点','专业代码','授予学位','专业课','科目','英语','数学','2027统考参考人数','性质','名额范围','共享计划标识（相同勿重复加总）','备选类型','公共课其他组合','学制_年','全程学费_万元','复试','说明','出处']
const a=[headers],b=[['编号','院校','培养单位','方向','年份','复试线','录取或建议录取人数','初试最低分','初试中位分','初试最高分','统计说明','出处']]
appendix+='\n# 附录 B · 历年招生记录\n\n'
for(let p of data){
 a.push([p.id,p.school,p.dept,p.name,p.field,p.city,p.code,degree(p),p.exam,p.subject,p.en,p.math,p.quota,p.scope,p.countScope||p.scope,p.pool,p.industry?'行业备选':'重点范围',p.public,p.years,p.fee,p.retest,p.notes,p.links.map(([n,l])=>n+' '+l).join(' | ')])
 if(p.history.length)appendix+='## '+p.school+' · '+p.dept+' '+p.name+'\n\n'
 for(let r of p.history){
  b.push([p.id,p.school,p.dept,p.name,r.year,r.line,r.count,r.minimum,r.median,r.maximum,r.info,(r.links||[['来源',r.link]]).map(([n,l])=>n+' '+l).join(' | ')])
  appendix+='- **'+r.year+'**　复试线 '+metric(r.line)+'，人数 '+metric(r.count)+'，初试最低 / 中位 / 最高为 '+[r.minimum,r.median,r.maximum].map(metric).join(' / ')+'。'+r.info+' '+(r.links||[['出处',r.link]]).filter(x=>x[1]).map(link).join(' · ')+'\n'
 }
 if(p.history.length)appendix+='\n'
}
const out='site/public/downloads/'
function csv(name,rows){fs.writeFileSync(out+name+'.csv','\ufeff'+rows.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n'))}
csv('programs',a);csv('history',b);csv('top10-history',csvRows(history))
fs.writeFileSync(out+'guide.md',whole+appendix)
console.log(data.length+' 项目 / '+(b.length-1)+' 条历史记录 / '+chapters.map(x=>x.text.length).join(' '))


// 入围按原报方向，拟录按最终去向。后者缺失时保留空单元格。
const sjtu = JSON.parse(read('data/sjtu.json'))
const cutoffs = ['最低','下四分位','中位','上四分位','最高']
const dist = s => [s?.low,s?.q1,s?.med,s?.q3,s?.high]
const detail = [['入学年','专业','方向号','方向','层级','复试线','政治线','外语线','数学线','专业课线','计划','原报入围','其中缺考','录回原方向','转往其他方向','未拟录含缺考','拟录中从其他方向转入','最终拟录人数',
 ...cutoffs.map(s=>'拟录初试'+s),'拟录初试≥400人数',...cutoffs.map(s=>'拟录综合'+s),...cutoffs.map(s=>'入围初试'+s),'入围初试≥400人数','说明','原始公告']]
for (const y of sjtu) for (const r of y.rows) {
 const note = '普通统考。海南专项按普通线计入联培及异地。入围按原报方向，拟录按最终去向。分位按线性插值。'+(r.admitted?'综合为初试加复试。':'拟录结果待核。')
 detail.push([y.year,r.program,r.code,r.name,['joint','all'].includes(r.key)?'汇总（勿重复加总）':'方向',r.line,...y.single,r.plan,r.entrants,r.absent,r.retained,r.moved,r.out,r.incoming,r.admitted?.n,
 ...dist(r.admitted),r.admitted?.ge400,...dist(r.composite),...dist(r.shortlist),r.shortlist?.ge400,note,y.links.map(([n,l])=>n+' '+l).join(' | ')])
}
csv('sjtu-control',detail)
