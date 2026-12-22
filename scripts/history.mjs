// A score array is used only when the entire group can be counted.
// Never reconstruct individual ranks from a line, a mean, or a range.
const years=[2024,2025,2026]
const metrics=['low','q1','med','q3','high']
const show=v=>v??'—'
const roundGoal=v=>Math.ceil(v/5)*5
const join=xs=>xs.map(show).join(' / ')
const distribution=g=>join(metrics.map(k=>g?.[k]))
const key=(id,y,s)=>[id,y,s].join('/')
function summarize(g){
 if(!g?.counts)return g
 const a=Object.entries(g.counts).flatMap(([x,n])=>Array(n).fill(Number(x))).sort((a,b)=>a-b)
 const at=i=>{
   const t=(a.length-1)*i/4,f=Math.floor(t)
   return a[f]+(a[Math.ceil(t)]-a[f])*(t-f)
 }
 return {...g,n:a.length,...Object.fromEntries(metrics.map((k,i)=>[k,at(i)]))}
}
function row(id,y,records,frequencies){
 const h=records.find(r=>r.year===y)
 const s=frequencies.get(key(id,y,'shortlist')),a=frequencies.get(key(id,y,'admit'))
 const line=h?.line??s?.line??a?.line??null
 const record={n:h?.count,low:h?.minimum,med:h?.median,high:h?.maximum}
 const admit=a||record
 const shortlist=s||{}
 const refs=new Map()
 for(const r of [s,a,h]){
   if(!r)continue
   for(const [n,u] of (r.links||[[r.source||'原文',r.url||r.link]]))if(u&&!refs.has(u))refs.set(u,n)
 }
 const notes=[...new Set([h?.info,s?.note,a?.note].filter((v,i)=>v&&(!i||!h?.info?.includes(v))))]
 const label=id==='c-zju-se'?'软件拟录':id==='m-ustc-iat'&&y>=2025?'建议录取':id==='m-ustc-ist'&&y<2026?'匹配拟录':id==='m-zju-c'||id==='c-pku-ss-all'||(id==='m-nju'&&y<2026)||admit.thirdParty?'录取统计':'拟录取'
 if(id==='m-ustc-iat'||id==='m-ustc-ist'){
   const subjectLine=h?.info.match(/^单科线[^。]*。/)?.[0]||''
   if(s?.counts)notes.splice(0,notes.length,subjectLine+(a?.note||'')+(y===2025&&id==='m-ustc-iat'?'复试原表 29 人，剔除同一专项 1 人。':''))
 }
 if(id==='m-nju'&&y<2026)notes.splice(1)
 if(id==='c-zju-ic-02')notes.splice(1)
 return {year:y,line,lineLabel:s?.lineLabel||h?.lineLabel||show(line),shortlist,admit,label,notes,links:[...refs].map(([u,n])=>[n,u])}
}
export function buildHistory(picks,programs,samples){
 const map=new Map(samples.map(g=>[key(g.id,g.year,g.stage),summarize(g)]))
 if(map.size!==samples.length)throw Error('Duplicate year / stage')
 const groups=picks.items.map(({id,short},i)=>{
   const p=programs.find(p=>p.id===id)
   const rows=years.map(y=>row(id,y,p.history,map))
   const {shortlist:s,admit:a}=rows[2]
   const useAdmit=!!a.counts
   const eligible=id!=='c-zju-ic-02' && (useAdmit||s.counts)
   const target=eligible?roundGoal((useAdmit?a:s).q3):null
   const basis=target==null?(id==='c-zju-ic-02'?'改卷分组':'分布待核'):useAdmit?'录取':'入围'
   const title=({'c-zju-se':'浙大软院软件','m-ustc-iat':'中科大先研院控制','m-ustc-ist':'中科大信息学院控制','c-pku-ss-se':'北大软微 408 组','m-sjtu-m':'上交机械 01','m-nju':'南大控制','c-zju-ic-02':'浙大集电制造','c-pku-ss-ic':'北大软微集电'})[id]||short
   return {id,rank:i+1,short,title,rows,target,basis}
 })
 const mixed=years.map(y=>row('c-pku-ss-all',y,[],map))
 return {groups,mixed}
}
export const method='按 2024、2025、2026 入学年统计。浙大机械前两年依次列 A、B 线。入围看参加复试资格，录取栏包括拟录、建议录取和注明来源的第三方统计。分布均为初试成绩，按从小到大排列，在相邻值间线性插值计算四分位数。横线表示未核实。'
export const goals='用 2026 年录取样本的上四分位数向上取整到 5 分，作为强化阶段的模拟目标。缺录取分布时，另标入围样本的上四分位数。换卷分组或缺完整样本时不设数字。这个目标只用于安排复习，不能预测下一年的分数线或录取概率。'
export function ranksAt400({groups}){
 const table=['| 2026 年入围组 | 人数 | 中位分 | 高于 400 | 同分 | 排位 |','|---|---|---|---|---|---|']
 for(const g of groups){
   const r=g.rows[2].shortlist
   if(!r.counts)continue
   const higher=Object.entries(r.counts).reduce((sum,[x,n])=>sum+(Number(x)>400?n:0),0)
   const name=r.group||(g.id==='c-zju-ic-02'?'浙大微纳与制造合组':g.title)
   table.push('| ['+name+']('+r.url+') | '+r.n+' | '+r.med+' | '+higher+' | '+(r.counts[400]||0)+' | '+(r.counts[400]?'':'约')+'第 '+(higher+1)+' |')
 }
 return table.join('\n')
}
export function reportTables({groups,mixed}){
 const md=['## Top 10 三年录取数据与模拟目标','',method,'',goals,'',
 '| 推荐项目 | 复试线 2024 · 25 · 26 | 2026 入围 / 录取 | 2026 录取中位 | 模拟目标与依据 |','|---|---|---|---|---|']
 for(const g of groups){
   const r=g.rows[2]
   md.push('| '+g.rank+'　'+g.title+' | '+g.rows.map(r=>String(r.lineLabel).replace(" / ","/")).join(" · ")+' | '+join([r.shortlist.n,r.admit.n])+' | '+show(r.admit.med)+' | '+(g.target?g.target+' · ':'')+g.basis+' |')
 }
 md.push('','浙大软院 2025、2026 年入围列为软件与 AI 合组，录取列只列软件工程的第三方统计。两列不能相除。2024 年软件工程考 878。浙大集电 2026 年为微纳和制造合组。北大软微 408 历年含其他方向。先研院 2025、2026 年用学院建议录取，信息学院前两年按原报方向匹配学校公示。浙大机械与控制的录取数据、南大前两年的录取数据据第三方统计。','',
 '### 逐年分布怎么看','',
 '每组分数依次为最低、下四分位、中位、上四分位、最高。分数中间的一半位于下四分位与上四分位之间。入围与拟录分别计算，不能相减推算复试淘汰分数。表中只列有分布或人数的年份。各年复试线和其他出处见附录。','',
 '| 方向 | 年 | 入围 / 录取人数 | 入围分布 | 录取分布 |','|---|---|---|---|---|')
 for(const g of groups)for(const r of g.rows){
   if(!r.shortlist.n&&!r.admit.n)continue
   const name=g.id==='c-zju-ic-02'&&r.year===2026?'浙大微纳与制造合组':g.title
   const link=r.shortlist.url||r.admit.url
   md.push('| '+(link?'['+name+']('+link+')':name)+' | '+r.year+' | '+join([r.shortlist.n,r.admit.n])+' | '+(r.shortlist.n?distribution(r.shortlist):'—')+' | '+(r.admit.n?distribution(r.admit):'—')+' |')
 }
 md.push('','浙大软院 2025 年入围只取 A 线，软件录取统计只列 97 人，另有 3 人标为专项。2026 年软件方向统计未核实专项范围。分数范围与来源见第四章。上交机械 2024 年用 809，临港单列。后两年用 813，01 含临港。南大前两年按原学院总成绩减复试成绩还原入围者初试分，2026 年看苏州新学院。浙大集电 2025 年为制造单列，2026 年合组，2027 年改考 842。','',
 '### 北大软微的合计数不能拆到三个考试组','',
 '下表是第三方对学院电子信息的汇总，2024 年混合范围存疑，专项处理也有差异。不能据此判断 408、金融科技或集成电路各自的竞争强度。','',
 '| 入学年与来源 | 入围 / 录取人数 | 录取最低 / 最高 | 统计说明 |','|---|---|---|---|')
 for(const r of mixed)md.push('| ['+r.year+']('+r.admit.url+') | '+join([r.shortlist.n,r.admit.n])+' | '+join([r.admit.low,r.admit.high])+' | '+r.admit.note+' |')
 return md.join('\n')
}
export function csvRows({groups,mixed}){
 const cols=['最低','下四分位','中位','上四分位','最高']
 const out=[['推荐顺序','项目编号','方向','入学年','复试线或组线','入围人数',...cols.map(c=>'入围初试'+c),'录取口径','录取统计人数',...cols.map(c=>'录取初试'+c),'模拟目标','依据','说明','出处']]
 for(const g of groups.concat({id:'c-pku-ss-all',short:'北大软微电子信息混合样本（勿加总）',rows:mixed})){
   for(const r of g.rows){
     const values=part=>[part.n,...metrics.map(k=>part[k])]
     out.push([g.rank,g.id,g.short,r.year,r.lineLabel==='—'?null:r.lineLabel,...values(r.shortlist),r.label,...values(r.admit),r.year===2026?g.target:null,r.year===2026&&g.target?g.basis+'上四分位向上取整至 5 分':null,r.notes.join(' '),r.links.map(([n,u])=>n+' '+u).join(' | ')])
   }
 }
 return out
}
