<script setup>
import raw from '../data/placement.json'
import {computed,ref} from 'vue'
import {byId,year} from './base'
import {ArrowRight,ArrowUpRight} from 'lucide-vue-next'
const sample=ref('all'), group=ref(2)
const project=byId('m-sjtu-m')
const source=y=>year(project,y).link
const kinds={all:'最终留在 01',main:'校本部',port:'临港班'}
const modes=['校本部','临港班','转至 02 基地','未拟录取']
const colors=['#246ae5','#14afa2','#9670ef','#b4c3d6']
const pct=x=>(x-300)/1.5+'%'
const list=computed(()=>raw.filter(x=>x[sample.value]).map(x=>({year:x.year,data:x[sample.value]})))
const seats=computed(()=>raw[group.value].dest),total=computed(()=>seats.value.reduce((a,b)=>a+b,0))
</script>
<template>
<div class="sectionTitle"><h2>上交机械 01 · 去向与分布</h2><a href="#/project/m-sjtu-m">项目详情 <ArrowRight/></a></div>
<div class="grid2">
<section class="card figure sample">
<div class="fighead"><h3>拟录者初试成绩</h3><select v-model="sample" aria-label="按拟录去向筛选成绩"><option v-for="(n,k) in kinds" :value="k">{{n}}</option></select></div>
<p class="figinfo">箱体为中间 50%，深色线为中位分，两端为最低与最高分。</p>
<div class="rangescale"><span v-for="n in [300,330,360,390,420,450]" :style="{left:pct(n)}">{{n}}</span></div>
<div v-for="{year:y,data:d} in list" class="rangeRow"><a :href="source(y)" target="_blank" rel="noopener">{{y}} <ArrowUpRight :size="12"/></a><div class="boxline" :title="'最低 '+d[1]+' · 下四分位 '+d[2]+' · 中位 '+d[3]+' · 上四分位 '+d[4]+' · 最高 '+d[5]"><i :style="{left:pct(d[1]),width:(d[5]-d[1])/1.5+'%'}"/><em :style="{left:pct(d[2]),width:(d[4]-d[2])/1.5+'%'}"/><b :style="{left:pct(d[3])}"></b></div><strong>{{d[3]}} 分</strong></div>
<details><summary>查看分位数与统计方法</summary><div class="scroll"><table><thead><tr><th v-for="h in ['年份','人数','最低','25%','中位','75%','最高']">{{h}}</th></tr></thead><tbody><tr v-for="a in list"><td>{{a.year}}</td><td v-for="v in a.data">{{v}}</td></tr></tbody></table></div><p>按初试升序排列，以 (人数 − 1) × 分位点确定位置，线性插值。普通统考样本按最终去向统计。2024 临港另列 04，未计入 01 箱线。</p></details>
</section>
<section class="card figure sample">
<div class="fighead"><h3>报考 01 的复试去向</h3><div class="seg"><button v-for="(r,i) in raw" @click="group=i" :class="{on:group===i}">{{r.year}}</button></div></div>
<p class="figinfo">已核公示样本 {{total}} 人，按最终去向拆分。</p>
<div class="stack"><i v-for="(v,i) in seats" :style="{width:100*v/total+'%',background:colors[i]}" :title="modes[i]+' '+v+' 人'"/></div>
<div class="outcomes"><div v-for="(v,i) in seats"><i :style="{background:colors[i]}"/><span>{{modes[i]}}</span><strong>{{v}} 人</strong></div></div>
<p class="figinfo">{{group===0?'该届临港为 04，11 人由 01 转入。':'临港与校本部同属 01，转入 02 另计。'}} <a :href="source(raw[group].year)" target="_blank" rel="noopener">公示 ↗</a></p>
</section></div>
</template>
