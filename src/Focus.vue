<script setup>
import {chapters} from './base'
const topics=chapters.find(c=>c.id==='04').topics
const projects={
 soft:[['c-pku-ss-se','01 软件工程'],['c-pku-ss-ai','02 人工智能'],['c-pku-ss-ic','03 集成电路工程'],['c-pku-ss-fin','04 金融科技']],
 chips:[['c-zju-ic-02','浙大先进制造'],['c-ustc-ic-design','中科大设计'],['c-sjtu-ic-11','上交创芯联培'],['c-fdu-ic-02','复旦器件'],['c-cas-ime','中科院微电子所']]
}
</script>

<template>
<section v-for="(t,i) in topics" :key="t.key" :id="'note-'+t.key" class="focusTopic">
  <h2><span>0{{4+i}}</span>{{t.title}}</h2>
  <div v-html="t.html"></div>
  <p class="sourceLine"><a v-for="[id,label] in projects[t.key]" :key="id" :href="'#/project/'+id">{{label}} ↗</a></p>
</section>
</template>

<style>
.letter .focusTopic table{border-top:1.5px solid var(--rule);margin:16px 0 20px;font-size:14px}
.letter .focusTopic td:first-child{text-align:left;font-weight:550;color:var(--tone);padding-left:0}
.letter .focusTopic table:first-of-type :is(td,th){text-align:left;vertical-align:top}
.letter .focusTopic table:first-of-type td:last-child{color:var(--ink);font-weight:400}
.letter .focusTopic table:first-of-type th:first-child{width:25%}
.letter .focusTopic table:first-of-type th:nth-child(2){width:15%}
.letter :is(#note-risks,#note-computing) table:first-of-type th:nth-child(2){width:35%}
.letter #note-soft table th:nth-child(3){width:21%}
.letter #note-chips table:last-of-type th:first-child{width:30%}
.letter .focusTopic .sourceLine a{display:inline-block;margin:2px 16px 2px 0}
@media screen and (max-width:730px){
 .letter .focusTopic table:first-of-type,.letter .focusTopic table:first-of-type tbody{display:block;width:100%}
 .letter .focusTopic table:first-of-type thead{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
 .letter .focusTopic table:first-of-type thead th{padding:0;font-size:0}
 .letter .focusTopic table:first-of-type tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:12px 0;border-bottom:1px solid var(--line)}
 .letter .focusTopic table:first-of-type td{display:block;border:0;padding:0}
 .letter .focusTopic table:first-of-type td:nth-child(2){color:var(--blue);font-size:13px}
 .letter :is(#note-risks,#note-computing) table:first-of-type tr{grid-template-columns:1fr}
 .letter #note-soft table td:nth-child(2)::before{content:"2027 参考 "}
 .letter #note-chips table:first-of-type td:nth-child(2)::before{content:"转入难度 "}
 .letter .focusTopic table:first-of-type td:nth-child(n+3){grid-column:1/-1}
 .letter #note-chips table:last-of-type{scroll-margin-top:72px}
 .letter #note-chips table:last-of-type :is(td,th){padding:8px 2px;font-size:13px;line-height:1.5}
 .letter #note-chips table:last-of-type th:first-child{width:32%}
}
</style>
