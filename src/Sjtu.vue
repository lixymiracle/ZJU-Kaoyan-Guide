<script setup>
import years from '../data/sjtu.json'
import {byId} from './base'
import {rating} from './ratings'
const byKey=(y,k)=>y.rows.find(r=>r.key===k)
const overview=['ac','c','joint','all']
// 2027 的方向号只用于今年的项目表。历史数据另按入学年保存。
const pool=[
 ['ac','01','单列 081100，方向不细分'],
 ['c','01','2024、2025 年各拟录 24 人'],
 ['sc','02','2025 年中位 386，接近本部'],
 ['cet','03','确认企业导师与实践单位'],
 ['nb','04','名额缩减，先核实驻地'],
 ['hn','05','确认在琼培养与课题'],
 ['sz','06','小样本，中位分波动大'],
 ['sat','07','2025 年 4 人中 3 人转入'],
 ['nd','17','本届新列，缺往年对照']
].map(([key,code,tip])=>{
 const p=byId('m-sjtu-'+(['ac','c'].includes(key)?key:'c-'+key))
 return {key,p,code,tip,label:byKey(years[2],key)?.name||'宁德高研院',level:rating(p).level}
})
const range=s=>s.low+' / '+s.med+' / '+s.high
const mid=s=>s.q1===s.q3?s.q1:s.q1+'–'+s.q3
const right=n=>((450-n)/110*100)+'%'
const pct=n=>((n-340)/110*100)+'%'
</script>

<template>
<details id="note-sjtu" class="schoolDeep">
<summary>上交控制专题 · 本部和联培怎么选？<small>三年去向、分数分布与数据下载</small></summary>
<p><strong>如果只接受上交控制专硕 01 校本部，我会按五星冲刺准备。</strong>2024 年和 2025 年，本部拟录者的初试中位数分别比共用复试线高 57 分和 40 分。2027 年控制专硕计划 71 人，只有 18 人在 01 本部方向。另有 7 个学硕名额，单独划线。</p>
<figure class="sjOverview">
 <figcaption>上交控制普通统考，按最终拟录去向分组</figcaption>
 <p class="sourceLine">分数依次为拟录者初试最低分、中位数和最高分，满分 500。专硕共用一条复试线，联培及异地小计含海南专项。专硕合计不含学硕。</p>
 <table aria-label="分去向的普通统考复试线与拟录初试分布">
  <thead><tr><th>入学年与去向</th><th>复试线</th><th>拟录人数</th><th>初试分布</th></tr></thead>
  <tbody v-for="y in years" :key="y.year">
   <tr v-for="r in overview.map(k=>byKey(y,k))" :key="r.key" :class="{sjMain:r.key==='c',sjTotal:r.key==='all'}">
    <th scope="row"><span>{{y.year}}</span> {{r.name}}</th><td>{{r.line}}</td>
    <td>{{r.admitted?.n??'待核'}}</td><td>{{r.admitted?range(r.admitted):'待核'}}</td>
   </tr>
  </tbody>
 </table>
 <p class="sourceLine">2026 年校级公示期已过，未核实各方向最终人数和分数。学硕 12 人入围，计划 10 人。专硕 89 人入围，计划 74 人，其中本部 52 人入围，计划 20 人。</p>
</figure>
<p class="sourceLine"><b>还有单科要求。</b>依次为政治、英语、数学、专业课。<span v-for="y in years">{{y.year}} 年 {{y.single.join(' / ')}} 分。</span></p>
<h3>报了本部，最后去了哪里？</h3>
<p>2026 年的规则是先在报考方向内按初试 500 分加复试 200 分排序。原方向未录取且同意调整，才有机会根据空缺、综合成绩和志愿转到其他方向。<strong>报名时就要选方向。</strong>如果首选宁波，可以直接报 04。按 2026 年规定，宁波联培第一学期在校内上课，其他联培方向一般为第一学年。此后转到基地，学校不再提供校内宿舍。</p>
<figure class="sjFlow">
 <figcaption>原报控制专硕本部的入围者，按最终去向拆分</figcaption>
 <div v-for="y in years.slice(0,2)" class="sjFlowRow">
   <template v-for="r in [byKey(y,'c')]">
    <div class="sjCaption"><strong>{{y.year}} 年</strong><span>入围 {{r.entrants}} 人</span></div>
    <div class="sjFlowBar" aria-hidden="true"><i v-for="v in [r.retained,r.moved,r.out]" :style="{flex:v}"></i></div>
    <div class="sjFlowLegend"><span>留本部 <b>{{r.retained}}</b></span><span>转方向 <b>{{r.moved}}</b></span><span>未拟录 <b>{{r.out}}</b></span></div>
   </template>
 </div>
 <p class="sourceLine">分母为原报本部的普通入围人数，未拟录含缺考。没有全体报名人数，不能据此计算报录比。</p>
</figure>
<h3>各个方向的分数相差多少？</h3>
<p>2025 年，本部拟录初试的中间一半落在 380–399 分。宁波中位数 369.5 分，苏州却达到 401 分。苏州当年只有 5 人，个别成绩就能影响中位数。<strong>不要把联培当作统一的低分选项。</strong></p>
<p class="sourceLine">展开年份查具体方向。2024、2025 年按拟录去向统计，2026 年只展示原报方向和入围分布。方向号按当年目录，本部专硕从 21 变为 01。</p>
<details class="sjYear" v-for="y in years" :key="y.year" :open="y.year===2025">
 <summary>{{y.year}} 年 · {{y.year===2026?'入围分布，拟录待核':'拟录初试分布'}}<span>{{y.rows.length-2}} 个方向</span></summary>
 <div class="sjLegend"><span>细线为最低至最高，色块为中间 50%，竖线为中位数</span><span>340–450 分</span></div>
 <table class="sjTable" :aria-label="y.year+'年分方向统计'">
  <thead><tr><th>方向</th><th>计划</th><th>入围</th><th>拟录</th><th>初试低 / 中 / 高<small>{{y.year===2026?'入围者':'拟录者'}}</small></th><th>中间 50%<small>上下四分位</small></th></tr></thead>
  <tbody>
   <tr v-for="r in y.rows.slice(0,-2)" :key="r.key" :class="{sjMain:r.key==='c'}">
    <th scope="row"><span>{{r.code}}</span> {{r.name}}</th><td>{{r.plan}}</td><td>{{r.entrants}}</td><td>{{r.admitted?.n??'待核'}}</td>
    <template v-for="s in [r.admitted||r.shortlist]">
     <td>{{range(s)}}</td>
     <td><div class="sjWhisker" aria-hidden="true">
       <i :style="{left:pct(s.low),right:right(s.high)}"></i>
       <b :style="{left:pct(s.q1),right:right(s.q3)}"></b>
       <em :style="{left:pct(s.med)}"></em></div>{{mid(s)}}</td>
    </template>
   </tr>
  </tbody>
 </table>
 <p class="sourceLine">学硕 {{y.rows[0].line}} 分，专硕 {{y.rows[1].line}} 分。{{y.year===2026?'拟录结果待核，图表取入围者初试分数。':'入围按原报方向计，拟录含院内转入，人数可以超过原报入围数。'}}<span v-if="y.year===2024">中电科拟录的 6 人全部由本部转入。</span></p>
</details>
<p class="sourceLine">2024、2025 年查原电院自动化系，按考号交叉核对复试名单和结果，剔除退役大学生、少数民族骨干等单列计划。2026 年查自动化与感知学院，只取普通复试名单。海南专项走普通线，单列保留。四分位数按线性插值计算。</p>
<div class="sjSources">
 <div v-for="y in years">{{y.year}}　<a v-for="[title,url] in y.links" :href="url" target="_blank" rel="noopener">{{title}} ↗</a></div>
 <a class="sjCSV" href="./downloads/sjtu-control.csv" download="sjtu-control.csv">下载分方向统计，含初试与综合成绩分布 ↓</a>
</div>
<h3>报考时，我会怎样取舍？</h3>
<p>浙大车辆的自动控制理论和车辆动力学能帮你起步。上交学硕、本部专硕和这些联培方向都考英一、数一、816。先试着把巡航模型写成状态方程，再给定闭环极点求反馈增益。能说清参数变化对车速响应的影响，接下来再做一套限时题。</p>
<p><strong>宁波暂评四星，适合能接受长期驻地实践的同学。</strong>2024 和 2025 年各拟录 40 人，其中 20 人和 12 人来自本部。2027 年只计划 20 人，择校时要按新规模判断。其余异地或联培方向各自不到 10 个名额，我会按五星冲刺准备。</p>
<table class="sjNow" aria-label="2027年上交控制统考计划和难度暂评">
<thead><tr><th>2027 方向</th><th>计划</th><th>暂评</th><th>选择依据</th></tr></thead>
<tbody><tr v-for="item in pool" :key="item.key">
 <th scope="row"><a :href="'#/project/'+item.p.id">{{item.code}} {{item.label}}</a></th>
 <td>{{item.p.quota}}</td><td>{{item.level}} 星</td><td>{{item.tip}}</td>
</tr></tbody>
</table>
<p class="sourceLine"><a href="https://sais.sjtu.edu.cn/yjs_zsgz/1896.html" target="_blank" rel="noopener">2027 分方向计划 ↗</a>　<a href="https://yzb.sjtu.edu.cn/post/3772" target="_blank" rel="noopener">招生目录 ↗</a>　<a href="https://yzb.sjtu.edu.cn/post/3796" target="_blank" rel="noopener">816 书目 ↗</a>　控制专硕限 085400 下的 01–07 和 17，其他智能感知方向另计。2028 年报考以届时公告为准。</p>
</details>
</template>
<style>
.schoolDeep{margin:18px 0;border-block:1px solid var(--rule);scroll-margin-top:85px}
.schoolDeep>summary{cursor:pointer;color:var(--blue);padding:14px 0;line-height:1.65;font-size:16px;font-weight:600}
.schoolDeep>summary small{font-size:13px;display:block;font-weight:400;color:var(--muted);margin-left:1.25em}
.schoolDeep[open]>summary{border-bottom:1px solid var(--line)}
#note-sjtu table{font-variant-numeric:tabular-nums;letter-spacing:0}
#note-sjtu th span,#note-sjtu td small{color:var(--muted);font-weight:400;font-size:.9em}
#note-sjtu .sjOverview th:first-child{width:33%}
#note-sjtu .sjOverview th:last-child{width:33%}
#note-sjtu .sjOverview th span{margin-right:.5em}
#note-sjtu .sjMain>*{color:var(--blue);background:var(--faint);font-weight:650}
#note-sjtu .sjTotal>*{font-size:.92em;color:var(--muted);border-bottom-color:var(--rule)}
#note-sjtu .sjFlowRow{margin-top:15px;font-size:14px;line-height:1.6;font-variant-numeric:tabular-nums}
#note-sjtu .sjCaption{display:flex;justify-content:space-between;color:var(--muted)}
.sjFlowBar,.sjFlowLegend{display:flex;gap:3px;justify-content:space-between;margin:6px 0}
.sjFlowBar i{height:15px}
.sjFlowBar i:first-child,.sjFlowLegend span:first-child:before{background:var(--dot)}
.sjFlowBar i:nth-child(2),.sjFlowLegend span:nth-child(2):before{background:var(--copper)}
.sjFlowBar i:last-child,.sjFlowLegend span:last-child:before{background:var(--low)}
.sjFlowLegend span:before{content:"";display:inline-block;width:8px;height:8px;margin-right:6px}
#note-sjtu .sjYear{border-top:1px solid var(--line);font-size:15px;letter-spacing:0}
#note-sjtu .sjYear:last-of-type{border-bottom:1px solid var(--line)}
.sjYear>summary{font-weight:600;color:var(--tone);cursor:pointer;padding:13px 0;line-height:1.6}
.sjYear>summary span{float:right;color:var(--muted);font-weight:400;font-size:13px}
.sjYear>summary::marker{color:var(--blue)}
#note-sjtu .sjYear p.sourceLine{margin:10px 0 20px}
#note-sjtu .sjTable{font-size:14px;margin-top:5px}
#note-sjtu .sjTable th:first-child{width:25%}
#note-sjtu .sjTable th:nth-child(5){width:24%}
#note-sjtu .sjTable th:last-child{width:23%}
#note-sjtu .sjTable td:last-child{font-size:12px;color:var(--muted);text-align:center}
#note-sjtu .sjTable th:last-child{text-align:center}
#note-sjtu .sjTable td,#note-sjtu .sjTable th{padding-top:7px;padding-bottom:7px}
.sjLegend{display:flex;justify-content:space-between;gap:8px;font-size:12px;line-height:1.6;color:var(--muted)}
.sjWhisker{position:relative;height:15px;background:linear-gradient(90deg,transparent 54%,var(--line) 54%,var(--line) 55%,transparent 55%)}
.sjWhisker>*{position:absolute;background:var(--dot)}
.sjWhisker i{top:7px;height:1px}
.sjWhisker b{top:3px;height:9px}
.sjWhisker em{top:0;height:15px;width:2px;background:var(--copper);box-shadow:0 0 0 1px var(--page)}
.sjSources{font-size:13px;line-height:2;color:var(--muted)}
.sjSources a{display:inline-block;margin-right:12px}
#note-sjtu .sjNow th:first-child{width:26%}
#note-sjtu .sjNow th:last-child,#note-sjtu .sjNow td:last-child{width:48%;text-align:left;padding-left:20px}
#note-sjtu .sjNow td:last-child{font-size:14px}
@media(max-width:600px){
 #note-sjtu .sjOverview th span{display:block}
 #note-sjtu .sjOverview th:first-child{width:27%}
 #note-sjtu .sjOverview th:last-child{width:37%}
 #note-sjtu .sjOverview thead th{font-size:11px}
 #note-sjtu .sjOverview td:last-child{white-space:nowrap;font-size:12px}
 #note-sjtu .sjFlowRow,#note-sjtu .sjYear>summary{font-size:13px}
 #note-sjtu .sjYear>summary span{font-size:11px}
 #note-sjtu .sjTable tr{display:grid;grid-template-columns:1.6fr .8fr .7fr .7fr;border-bottom:1px solid var(--line);align-items:stretch}
 #note-sjtu .sjTable thead,#note-sjtu .sjTable tbody,#note-sjtu .sjTable{display:block}
 #note-sjtu .sjTable tr>*:nth-child(n){width:auto;margin:0;padding:6px 1px;align-content:center;border:0;font-size:12px}
 #note-sjtu .sjTable tr>*:nth-child(5){grid-column:1/3;text-align:left;color:var(--muted)}
 #note-sjtu .sjTable tr>*:nth-child(6){grid-column:3/5}
 #note-sjtu .sjTable small{display:inline;margin-left:3px}
 #note-sjtu .sjTable th:last-child small{display:none}
 #note-sjtu .sjNow td:last-child,#note-sjtu .sjNow th:last-child{padding-left:10px;font-size:12px}
 .sjLegend span:last-child{flex-shrink:0}
}
@media print{
 #note-sjtu table tr{break-inside:avoid}
 #note-sjtu .sjOverview{break-inside:auto}
 #note-sjtu .sjCSV{display:none}
 .sjYear:not([open]){display:none}
}
</style>
