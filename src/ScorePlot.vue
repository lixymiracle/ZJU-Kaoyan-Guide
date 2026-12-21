<script setup>
import {ref,computed} from 'vue'
import groups from '../data/shortlist2026.json'
const selected=ref(400)
const scores=[390,400,410,420]
const dots=groups.map(g=>{
  const values=Object.entries(g.counts).flatMap(([n,qty])=>Array.from({length:qty},(_,j)=>({n:Number(n),j}))).sort((a,b)=>a.n-b.n)
  const i=Math.floor(values.length/2)
  const median=(values[i].n+values[Math.floor((values.length-1)/2)].n)/2
  return {...g,values,median}
})
const samples=computed(()=>dots.map(g=>{
  const higher=g.values.filter(d=>d.n>selected.value).length
  const same=g.counts[selected.value]||0
  return {...g,higher,same,total:g.values.length,below:higher===g.values.length}
}))
const xp=n=>(n-360)*6+9
</script>
<template>
<figure class="scorePlot">
  <div class="plotTop">
    <figcaption>2026 年普通考生入围成绩分布</figcaption>
    <div class="tryScores" role="group" aria-label="切换初试分数">
      <button v-for="n in scores" :key="n" :aria-pressed="selected===n" @click="selected=n">{{n}} 分</button>
    </div>
  </div>
  <div class="plotKey"><span>每个点代表 1 人</span><span><i></i>高于 {{selected}} 分</span><span><i></i>同分</span><span><i></i>低于 {{selected}} 分</span></div>
  <div class="plots" aria-live="polite">
    <div class="plotRow" v-for="g in samples" :key="g.id">
      <div class="plotTitle"><b>{{g.label}}</b><small :data-median="'中位 '+g.median">{{g.group}} · 中位 {{g.median}} 分</small></div>
      <div class="graphRow">
        <svg viewBox="0 0 570 67" role="img" :aria-label="g.label+'，共'+g.total+'人，高于所选分数'+g.higher+'人，同分'+g.same+'人'">
          <line v-for="n in [360,380,400,420,440,450]" :x1="xp(n)" :x2="xp(n)" y1="0" y2="64" stroke="var(--note-axis)" stroke-width="1.2" stroke-dasharray="3 4"/>
          <line x1="9" x2="562" y1="64" y2="64" stroke="var(--note-axis)" stroke-width="1"/>
          <line :x1="xp(selected)" :x2="xp(selected)" y1="0" y2="64" stroke="var(--copper)" stroke-width="2" opacity=".74"/>
          <circle v-for="d in g.values" :key="d.n+'-'+d.j" :cx="xp(d.n)" :cy="59-d.j*8" r="2.86" :fill="d.n>selected?'var(--dot)':d.n===selected?'var(--copper)':'var(--low)'">
            <title>{{d.n}} 分 · {{g.counts[d.n]}} 人</title>
          </circle>
        </svg>
      </div>
      <div class="standing">
        <b v-if="g.below" class="under">低于入围最低分</b>
        <b v-else>{{g.same>1?'并列':g.same===0?'约':''}}第 <em>{{g.higher+1}}</em> 名</b>
        <small>共 {{g.total}} 人</small>
      </div>
    </div>
    <div class="plotRow axisRow"><div class="graphRow"><span v-for="n in [360,380,400,420,440,450]" :style="{left:xp(n)/5.7+'%'}">{{n}}</span></div></div>
  </div>
  <p class="sourceLine">按高于所选分数的人数加 1 估算初试排位，同分并列。这里只比较入围名单上的成绩，不含复试成绩。原始名单见 <a v-for="(g,i) in samples.filter((s,i,a)=>a.findIndex(t=>t.link===s.link)===i)" :href="g.link" target="_blank" rel="noopener">{{['浙大控制','浙大能源','上交机械','上交控制'][i]}} ↗</a></p>
</figure>
</template>
