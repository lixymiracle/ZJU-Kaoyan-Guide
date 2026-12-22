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
export const mainRatings=data.main.map(collect)
const others=data.other.map(collect)
export const featured=data.featured.map(id=>others.find(row=>row.id===id))
export const crossRatings=['c-pku-ss-se','c-pku-ss-ai','c-pku-ss-fin','c-pku-ss-ic','c-zju-ic-02'].map(id=>others.find(r=>r.id===id))
const grouped=new Map(['上交控制 · 学硕和异地培养','中科院 · 其他专业','车辆、机械与控制','其他 408 项目','电子、信号与集成电路','行业备选 · 六所高校'].map(k=>[k,[]]))
const keys=[...grouped.keys()]
for(const g of others){
 if(data.featured.includes(g.id)||crossRatings.includes(g))continue
 const {school,exam,field}=g.p
 const i=g.p.industry?5:school==='上交'&&exam==='816'?0:school==='中科院'?1:exam==='408'?3:['电子通信','集成电路','智能感知','电气工程'].includes(field)||exam==='819'&&school==='上交'?4:2
 grouped.get(keys[i]).push(g)
}
export const moreRatings=[...grouped.entries()]
export const moreCount=others.length-featured.length-crossRatings.length
const lookup=new Map([...mainRatings,...others].map(r=>[r.id,r]))
export const rating=p=>lookup.get(p.id)
export const ratingText=p=>{
 const g=rating(p)
 return g.level+' 星 · '+g.tier+(g.provisional?'（暂评）':'')
}
