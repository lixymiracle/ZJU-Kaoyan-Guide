<script setup>
import {chapters} from './base'
const allTopics=chapters.find(c=>c.id==='04').topics
const zju=allTopics.find(t=>t.key==='zjusoft')
const topics=allTopics.filter(t=>t.key!=='zjusoft')
const projects={
 soft:[['c-pku-ss-se','01 软件工程'],['c-pku-ss-ai','02 人工智能'],['c-pku-ss-ic','03 集成电路工程'],['c-pku-ss-fin','04 金融科技']],
 chips:[['c-zju-ic-02','浙大先进制造'],['c-ustc-ic-design','中科大设计'],['c-sjtu-ic-11','上交创芯联培'],['c-fdu-ic-02','复旦器件'],['c-cas-ime','中科院微电子所']]
}
</script>

<template>
<section v-for="(t,i) in topics" :key="t.key" :id="'note-'+t.key">
  <template v-if="t.key==='soft'">
    <div id="note-zjusoft" class="zjuBlock">
      <h2><span>04</span>浙大软院和北大软微，怎么选？</h2>
      <p class="sourceLine">想做软件开发，先比较浙大软院和计院的机考权重，也可以直接看<a href="#/home/pkusoft">北大软微的四个方向 ↓</a></p>
      <h3>{{zju.title}}</h3>
      <div v-html="zju.html"></div>
      <p class="sourceLine"><a href="#/home/scores">换分数看入围排位 ↓</a>　<a href="#/python/route/c-zju-se">试做车辆日志检索 →</a></p>
      <p class="sourceLine"><a href="#/project/c-zju-se">浙大软院软件工程 ↗</a>　<a href="#/project/c-zju-ai">人工智能 ↗</a>　<a href="#/project/c-zju-cs">计院计算机技术 ↗</a></p>
    </div>
    <h3 id="note-pkusoft">{{t.title}}</h3>
  </template>
  <h2 v-else><span>0{{4+i}}</span>{{t.title}}</h2>
  <div class="focusTopic" v-html="t.html"></div>
  <p v-if="t.key==='soft'" class="sourceLine topicLinks"><a href="#/python/route/c-pku-ss-ic">03 试做数字计数器 →</a><a href="#/python/route/c-pku-ss-fin">04 试做二手车估价 →</a></p>
  <p class="sourceLine topicLinks"><a v-for="[id,label] in projects[t.key]" :key="id" :href="'#/project/'+id">{{label}} ↗</a></p>
</section>
</template>

<style>
#note-zjusoft,#note-pkusoft{scroll-margin-top:88px}
.letter .zjuBlock h3,.letter #note-pkusoft{font-size:19px;margin:29px 0 12px;line-height:1.55}
.letter #note-pkusoft{border-top:1px solid var(--rule);padding-top:25px;font-size:22px}
.letter .zjuBlock table{table-layout:fixed;width:100%;font-variant-numeric:tabular-nums;border-top:1px solid var(--rule);margin:12px 0 15px}
.letter .zjuBlock table :is(td,th){padding:8px 10px;font-size:14px;text-align:right;line-height:1.6;color:inherit}
.letter .zjuBlock table :is(td,th):first-child{padding-left:0;text-align:left;width:32%}
.letter .zjuBlock table :is(td,th):last-child{padding-right:0}
.letter .zjuBlock table td:last-child{font-weight:400}
.letter .zjuBlock table:nth-of-type(3) :is(td,th):first-child{width:17%}
.letter .zjuBlock table:nth-of-type(3) :is(td,th):nth-child(2){width:31%}
.letter .zjuBlock table a{border-bottom:1px solid var(--rule)}
.letter .zjuBlock .sourceLine a{display:inline-block}
@media(max-width:600px){
 .letter .zjuBlock table :is(td,th){font-size:clamp(12px,3.4vw,14px);padding:7px 2px}
 .letter .zjuBlock table:nth-of-type(3) :is(td,th):nth-child(3){width:27%}
}

.letter .focusTopic table{border-top:1.5px solid var(--rule);margin:16px 0 20px;font-size:14px}
.letter .focusTopic td:first-child{text-align:left;font-weight:550;color:var(--tone);padding-left:0}
.letter .focusTopic table:first-of-type :is(td,th){text-align:left;vertical-align:top}
.letter .focusTopic table:first-of-type td:last-child{color:var(--ink);font-weight:400}
.letter .focusTopic table:first-of-type th:first-child{width:25%}
.letter .focusTopic table:first-of-type th:nth-child(2){width:15%}
.letter :is(#note-risks,#note-computing) table:first-of-type th:nth-child(2){width:35%}
.letter #note-soft .focusTopic td:first-child strong{display:block}
.letter #note-soft .focusTopic table th:nth-child(3){width:21%}
.letter #note-chips table:last-of-type th:first-child{width:30%}
.letter .focusTopic .sourceLine a,.letter .topicLinks a{display:inline-block;margin:2px 16px 2px 0}
@media screen and (max-width:730px){
 .letter .focusTopic table:first-of-type,.letter .focusTopic table:first-of-type tbody{display:block;width:100%}
 .letter .focusTopic table:first-of-type thead{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
 .letter .focusTopic table:first-of-type thead th{padding:0;font-size:0}
 .letter .focusTopic table:first-of-type tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:12px 0;border-bottom:1px solid var(--line)}
 .letter .focusTopic table:first-of-type td{display:block;border:0;padding:0}
 .letter .focusTopic table:first-of-type td:nth-child(2){color:var(--blue);font-size:13px}
 .letter :is(#note-risks,#note-computing) table:first-of-type tr{grid-template-columns:1fr}
 .letter #note-soft .focusTopic table td:nth-child(2)::before{content:"原计划差额 "}
 .letter #note-chips table:first-of-type td:nth-child(2)::before{content:"转入难度 "}
 .letter .focusTopic table:first-of-type td:nth-child(n+3){grid-column:1/-1}
 .letter #note-chips table:last-of-type{scroll-margin-top:72px}
 .letter #note-chips table:last-of-type :is(td,th){padding:8px 2px;font-size:13px;line-height:1.5}
 .letter #note-chips table:last-of-type th:first-child{width:32%}
}
</style>
