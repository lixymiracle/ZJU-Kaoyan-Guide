<script setup>
import {chapters,num} from './base'
const feature=chapters[0].longTerm
</script>

<template>
<section id="note-llm" class="llmTopic">
  <h2><span>AI</span>{{feature.title}}</h2>
  <div v-html="feature.before"></div>
  <ol class="techPicks" aria-label="长期技术发展 Top 5">
    <li v-for="(item,i) in feature.items" :key="item.id" :data-tech-pick="item.id">
      <span class="techNo" aria-hidden="true">{{num(i+1)}}</span>
      <div class="techSchool">
        <a :href="'#/project/'+item.id">{{item.school}}</a>
        <span>{{item.name}}</span>
        <small>{{item.city}}　·　综合第 {{item.rank}} 名</small>
        <small>{{item.code}} · {{item.degree}}</small>
      </div>
      <div class="techChoice">
        <strong>{{item.focus}}</strong>
        <p>{{item.why}}</p>
        <a class="techStudy" :href="'#/python/route/'+item.id" :aria-label="item.school+item.name+'的 Python 试学路线'">试学路线 →</a>
        <a :href="item.source[1]" target="_blank" rel="noopener">{{item.source[0]}} ↗</a>
      </div>
    </li>
  </ol>
  <div class="techPractice" v-html="feature.after"></div>
  <p class="sourceLine"><a href="#/home/top10">核对综合 Top 10 与报考难度 ↑</a>　<a href="#/python">查看 Python 试学与练习代码</a></p>
</section>
</template>

<style>
.letter .llmTopic{letter-spacing:0}
.letter .techPicks{list-style:none;padding:0;margin:17px 0 0;border-top:1.5px solid var(--rule)}
.letter .techPicks li{display:grid;grid-template-columns:34px minmax(178px,27%) minmax(0,1fr);gap:15px;border-bottom:1px solid var(--line);margin:0;padding:18px 0;line-height:1.6;font-size:15px;break-inside:avoid}
.techNo{font:italic 24px/1.15 Georgia,serif;color:var(--blue)}
.letter .techSchool>a{border:none;color:var(--tone);font-size:16px;font-weight:650}
.letter .techSchool>a:hover{text-decoration:underline;text-underline-offset:4px}
.techSchool span,.techSchool small{display:block}
.techSchool small{font-size:13px;color:var(--muted);margin-top:6px}
.letter .techChoice p{margin:4px 0;text-align:left}
.letter .techChoice a{font-size:13px}
.techChoice .techStudy{margin-right:18px}
.letter .techPractice>p:first-child{font-size:13px;color:var(--muted);line-height:1.8;text-align:left}
.letter .techPractice code{font-size:.86em;line-height:1.45;overflow-wrap:anywhere;white-space:normal;color:var(--blue);background:var(--faint)}
.letter .techPractice ul{padding-left:1.4em;list-style:disc;margin:14px 0}
.letter .techPractice li{margin-bottom:8px}
.letter .techPractice li::marker{color:var(--blue)}
.letter .techPractice table :is(th,td){text-align:center;white-space:nowrap}
.letter .techPractice table th:first-child{width:15%;text-align:center}
.letter .techPractice table tbody td:first-child{font-weight:600}
.letter .techPractice table tr:first-child td:last-child{color:var(--blue)}
.letter .techPractice table tr:nth-child(2) td:last-child{color:var(--copper)}
@media(max-width:700px){
 .letter .techPicks li{grid-template-columns:29px minmax(0,1fr);gap:10px 7px;font-size:15px}
 .techChoice{grid-column:2}
 .techSchool small{margin-top:2px}
 .letter .techPractice table{font-size:clamp(11.5px,3.35vw,14px)}
 .letter .techPractice table :is(th,td){padding:8px 0}
 .letter .techPractice table th:last-child{width:22%}
}
@media print{
 .letter .techPicks li{display:grid;grid-template-columns:34px 27% minmax(0,1fr)}
 .techChoice{grid-column:auto}
}
</style>
