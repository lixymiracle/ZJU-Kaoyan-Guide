import picks from '../data/recommendations.json'
import data from '../data/difficulty.json'
import {byId,year} from './base'
import {gradeProgram} from './grade'
export {dimensions} from './grade'

function collect(row){
 const p=byId(row.id),r=year(p,2026)
 const refs=[...p.links,...(r.links||[])]
 if(p.id==='m-thu-sz')refs.push(['2025拟录公示',year(p,2025).link])
 if(r.link&&!refs.some(([,url])=>url===r.link))refs.push(['2026 年记录',r.link])
 const picks=row.refs?row.refs.map(label=>refs.find(([name])=>name===label)):refs
 return {...gradeProgram(p,row),sources:Array.from(new Map(picks.map(item=>[item[1],item])).values())}
}
const anchors=data.main.map(collect)
const others=data.other.map(collect)
export const featured=data.featured.map(id=>others.find(row=>row.id===id))
const lookup=new Map([...anchors,...others].map(r=>[r.id,r]))
export const mainRatings=picks.items.flatMap((t,i)=>[t.id,t.paired].filter(Boolean).map(id=>({
 ...lookup.get(id),rank:String(i+1).padStart(2,'0')
})))
const ranked=new Set(mainRatings.map(r=>r.id))
export const comparison=anchors.filter(g=>!ranked.has(g.id))
const grouped=new Map(['上交控制 · 学硕和异地培养','中科院 · 其他专业','车辆、机械与控制','其他 408 项目','电子、信号与集成电路','行业备选 · 六所高校'].map(k=>[k,[]]))
const keys=[...grouped.keys()]
for(const g of others){
 if(data.featured.includes(g.id)||ranked.has(g.id))continue
 const {school,exam,field}=g.p
 const i=g.p.industry?5:school==='上交'&&exam==='816'?0:school==='中科院'?1:exam==='408'?3:['电子通信','集成电路','智能感知','电气工程'].includes(field)||exam==='819'&&school==='上交'?4:2
 grouped.get(keys[i]).push(g)
}
export const moreRatings=[...grouped.entries()]
export const moreCount=moreRatings.reduce((total,[,rows])=>total+rows.length,0)
export const rating=p=>lookup.get(p.id)
export const ratingText=p=>{
 const g=rating(p)
 return g.level+' 星 · '+g.tier+(g.provisional?'（暂评）':'')
}
