<script setup>
import {ref,computed} from 'vue'
import {groups} from './topHistory.json'
import previous from '../data/shortlist2026.json'

const selected=ref(400),year=ref(2026),stage=ref('shortlist'),extra=ref(false)
const scores=[380,390,400,410,420]
const more=previous.filter(g=>!groups.some(p=>p.id===g.id))
const canAdd=computed(()=>year.value===2026&&stage.value==='shortlist')
const groupTitle=computed(()=>stage.value==='shortlist'?'入围':'录取')
const samples=computed(()=>{
 const rows=[]
 for(const g of groups){
   const r=g.rows.find(r=>r.year===year.value),d=r[stage.value]
   if(!d.counts)continue
   const combined=g.id==='c-zju-ic-02'&&year.value===2026
   const name=d.group||(combined?'浙大微纳与制造合组':g.title)
   rows.push({id:g.id,label:name,counts:d.counts,group:stage.value==='admit'?r.label:'入围',link:d.url})
 }
 if(canAdd.value&&extra.value)rows.push(...more)
 return rows.map(g=>{
   const values=Object.entries(g.counts).flatMap(([n,qty])=>Array.from({length:qty},(_,j)=>({n:Number(n),j}))).sort((a,b)=>a.n-b.n)
   const i=Math.floor(values.length/2),total=values.length
   const median=(values[i].n+values[Math.floor((total-1)/2)].n)/2
   const higher=values.filter(d=>d.n>selected.value).length,same=g.counts[selected.value]||0
   // Scale tall stacks so every tied score stays visible, including 16-way ties.
   const pitch=Math.min(7,51/Math.max(1,Math.max(...Object.values(g.counts))-1))
   return {...g,values,higher,same,total,median,pitch,radius:Math.min(2.35,pitch*.43),below:higher===total,above:!higher&&!same}
 })
})
const ticks=[300,340,380,420,460]
const xp=n=>(n-300)*3.4+13
</script>
<template>
<figure class="scorePlot">
  <div class="plotTop">
    <figcaption>{{year}} 年{{groupTitle}}样本 · 初试 {{selected}} 分</figcaption>
    <div class="tryScores" role="group" aria-label="切换初试分数">
      <button v-for="n in scores" :key="n" :aria-pressed="selected===n" @click="selected=n">{{n}} 分</button>
    </div>
  </div>
  <div class="plotFilter">
   <div role="group" aria-label="切换入学年"><button v-for="y in [2024,2025,2026]" :key="y" :aria-pressed="year===y" @click="year=y">{{y}}</button></div>
   <div role="group" aria-label="切换名单"><button v-for="[key,title] in [['shortlist','入围'],['admit','录取']]" :key="key" :aria-pressed="stage===key" @click="stage=key">{{title}}</button></div>
  </div>
  <div class="plotKey"><span>每个点代表 1 人</span><span><i></i>高于 {{selected}}</span><span><i></i>同分</span><span><i></i>低于 {{selected}}</span></div>
  <div class="plots" aria-live="polite">
    <div class="plotRow" v-for="g in samples" :key="g.id" :data-group="g.id">
      <div class="plotTitle"><b>{{g.label}}</b><small :data-median="'中位 '+g.median">{{g.group}} · 中位 {{g.median}} 分</small></div>
      <div class="graphRow">
        <svg viewBox="0 0 570 62" role="img" :aria-label="g.label+'，共'+g.total+'人，高于所选分数'+g.higher+'人，同分'+g.same+'人'">
          <line v-for="n in ticks" :key="n" :x1="xp(n)" :x2="xp(n)" y1="0" y2="60" stroke="var(--note-axis)" stroke-width="1.2" stroke-dasharray="3 4"/>
          <line x1="13" x2="557" y1="60" y2="60" stroke="var(--note-axis)" stroke-width="1"/>
          <line :x1="xp(selected)" :x2="xp(selected)" y1="0" y2="60" stroke="var(--copper)" stroke-width="1.6" opacity=".74"/>
          <circle v-for="d in g.values" :key="d.n+'-'+d.j" :cx="xp(d.n)" :cy="55-d.j*g.pitch" :r="g.radius" :fill="d.n>selected?'var(--dot)':d.n===selected?'var(--copper)':'var(--low)'">
            <title>{{d.n}} 分 · {{g.counts[d.n]}} 人</title>
          </circle>
        </svg>
      </div>
      <div class="standing">
        <b v-if="g.below" class="under">低于样本最低分</b>
        <b v-else-if="g.above">高于样本最高分</b>
        <b v-else>{{g.same>1?'并列':g.same===0?'约':''}}第 <em>{{g.higher+1}}</em> 名</b>
        <small>共 {{g.total}} 人</small>
      </div>
    </div>
    <div class="plotRow axisRow"><div class="graphRow"><span v-for="n in ticks" :key="n" :style="{left:xp(n)/5.7+'%'}">{{n}}</span></div></div>
  </div>
  <label class="plotExtras" v-if="canAdd"><input type="checkbox" v-model="extra">另看浙大能源与上交控制学硕、本部专硕</label>
  <p class="sourceLine">只展示有完整分数频数的组。排位按高于所选分数的人数加 1，同分并列。{{stage==='admit'?'此处仅看已录取或建议录取者的初试成绩，不能当作复试排名。':'此处仅看入围初试成绩，不能推算录取概率。'}}{{stage==='shortlist'&&year>2024?'浙大软院含软件工程与人工智能，2025 年只取 A 线，2026 年已剔除退役士兵。':''}}{{year===2025?'浙大机械入围含 A、B 两类，南大为原学院。':year===2024?'上交机械当年临港另列，南大为原学院。':stage==='shortlist'?'浙大集电为微纳与制造合组。':'先研院为学院建议录取。'}}</p>
  <p class="sourceLine">名单来源　<a v-for="g in samples" :key="g.id" :href="g.link" target="_blank" rel="noopener">{{g.label}} ↗</a></p>
</figure>
</template>
<style>
.letter .scorePlot{scroll-margin-top:86px}
.plotFilter{display:flex;flex-wrap:wrap;gap:10px 18px;font-size:13px;margin:14px 0}
.plotFilter>div{border:1px solid var(--rule);border-radius:5px;overflow:hidden;display:flex}
.plotFilter button{padding:5px 12px;line-height:1.5;color:var(--muted)}
.plotFilter button+button{border-left:1px solid var(--rule)}
.plotFilter [aria-pressed=true]{background:var(--chip);color:var(--blue);font-weight:650}
.plotExtras{display:flex;gap:7px;align-items:center;font-size:13px;cursor:pointer;color:var(--muted);margin-top:8px}
.plotExtras input{accent-color:var(--blue)}
@media(max-width:660px){
 .letter .scorePlot .tryScores{justify-content:space-between;gap:6px}
 .plotFilter{gap:8px}
 .plotFilter button{padding:6px 9px}
 .plotRow .standing{flex-wrap:wrap;max-width:142px}
 .letter .scorePlot .plotKey{gap:6px}
}
@media print{.plotFilter,.plotExtras{display:none}}
</style>
