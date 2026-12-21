import programs from '../data/programs.json'
import chapters from './chapters.json'
import jobs from '../data/jobs.json'
import files from '../data/files.json'
export { programs,chapters,jobs,files }
export const fields=[...new Set(programs.map(p=>p.field))]
export const schoolNames={浙大:'浙江大学',上交:'上海交通大学',中科大:'中国科学技术大学',南大:'南京大学',复旦:'复旦大学',清华:'清华大学',北大:'北京大学',中科院:'中国科学院',同济:'同济大学',哈工大深圳:'哈尔滨工业大学深圳校区',西交:'西安交通大学',北理工:'北京理工大学',华中科大:'华中科技大学',北航:'北京航空航天大学'}
export const label=p=>p.school+' · '+p.name
export const title=p=>p.school+' '+p.dept+' '+p.name
export const byId=id=>programs.find(x=>x.id===id)
export const one=x=>['','一','二'][x]||'待核'
export const exam=p=>'英'+one(p.en)+' · 数'+one(p.math)+' · '+p.exam
export const fee=p=>p.fee!=null?p.fee+' 万元':'待核'
export const num=n=>String(n).padStart(2,'0')
export const plan=p=>p.quota==null?'待核':(p.scope==='差额估算'?'约 ':'')+p.quota+' 人'
export const years=[2024,2025,2026]
export const year=(p,y)=>p?.history?.find(r=>r.year===y)||{}
export const match=(p,s)=>s.trim().toLowerCase().split(/\s+/).every(v=>[schoolNames[p.school],title(p),p.aliases,p.school+p.dept,p.school+p.field,p.school+p.name,p.school+p.exam,p.dept+p.field,p.field,p.code,p.city,p.subject,p.exam,p.notes,p.public,exam(p),p.dept].some(x=>String(x||'').toLowerCase().replace(/[ ·（）()]/g,'').includes(v.replace(/[·（）()]/g,''))))
export const save=(k,v)=>{try{localStorage.setItem('ky-'+k,JSON.stringify(v))}catch{}}
export const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('ky-'+k))??d}catch{return d}}
export const blank=x=>x??'—'
export const scopeLabel=p=>p.countScope|| (p.scope==='计划'?'统考计划':p.scope==='合计'?'多方向合计':p.scope==='待核'?'方向统考':p.scope)
export const initial=programs.filter(p=>p.history.filter(x=>x.line).length>=3)
export const summary=p=>p.school==='中科大'?(p.dept.includes('先')?'中科大先研院':'中科大信息学院'):p.school==='清华'?'清华深圳':p.school+(p.field==='机械'?'机械':p.field)

