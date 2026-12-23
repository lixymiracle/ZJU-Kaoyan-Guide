<script setup>
import data from './topHistory.json'
import {degree} from './degrees'
import {byId} from './base'
import ScorePlot from './ScorePlot.vue'
const {groups,mixed,method,goals}=data
const nextStep={
 'm-ustc-ist':'2026 年仅核实 360 分线。用中科大 845 测分，另记数学与专业课合计，并单练 C 语言上机。',
 'c-pku-ss-se':'以 408 同卷练习记录四科失分。往年合组范围更大，不把学院合计分布当成 01、02 的目标。',
 'c-pku-ss-ic':'三年复试线据第三方转录。没有单列的录取分布，先按 803 书目限时练组合逻辑和时序逻辑，再用硬件描述语言验证。',
 'c-zju-ic-02':'旧卷与新卷不可直接换算。用 842 单独测信号和数电，待首批改考结果公布后再定分数。'
}
const number=n=>String(n).padStart(2,'0')
const value=x=>x??'—'
const cuts=['low','q1','med','q3','high']
const latest=g=>g.rows[2]
const detail=(row)=>[
 [row.shortlist.group?'合组入围':'入围',row.shortlist],[row.label,row.admit]
].filter(([,s])=>s.n!=null)
const tableLabels=['组别','人数','最低','下四分位','中位','上四分位','最高']
</script>
<template>
<section id="note-scores" class="historyBlock">
<h2><span>06</span>Top 10 的 2024–2026 年录取数据，怎么用来定目标？</h2>
<p><strong>先看自己的分数在同一张卷子里排第几。</strong>以 2026 年普通入围名单为例，400 分在上交机械 01 的 113 人中并列第 21，在浙大机械的 139 人中并列第 63，在浙大控制的 98 人中并列第 70。三张卷子的内容和难度不同，择校时要用各校试卷分别测。</p>
<h3>按推荐顺序看三年数据</h3>
<p class="sourceLine">点开任一行，查看历年入围与录取两组成绩、统计口径和来源。2027 年复试与拟录取结果尚待公布。横线表示待核。浙大软院 2025、2026 年为软件与 AI 合组入围，软件方向拟录人数据第三方，详见<a href="#/home/zjusoft">第 4 节</a>。浙大机械前两年按 A / B 线列示，浙大集电 2026 年是微纳和制造合组。</p>
<div class="schoolHistory">
 <div class="historyGrid historyLabel" aria-hidden="true">
  <span>项目</span><span>复试线<br>2024 · 2025 · 2026</span><span>2026 人数<br>入围 / 录取</span><span>录取中位<br>2026 年</span><span>模拟目标<br>分布依据</span>
 </div>
 <details v-for="g in groups" :key="g.id" :id="'history-'+g.id" class="yearRecord">
  <summary class="historyGrid">
   <b><i>{{number(g.rank)}}</i>{{g.title}}</b>
   <span class="trend"><small>复试线 24–26 年</small><span v-for="y in g.rows" :key="y.year">{{String(y.lineLabel).replaceAll(' ','')}}</span></span>
   <span class="sampleSize" v-if="g.id==='c-zju-se'">合组入围 {{latest(g).shortlist.n}}<br/>软件拟录 {{latest(g).admit.n}}*</span>
   <span class="sampleSize" v-else><small>2026 入围 / 录取</small>{{value(latest(g).shortlist.n)}} / {{value(latest(g).admit.n)}}</span>
   <span class="recordMed"><small>2026 录取中位</small>{{value(latest(g).admit.med)}}</span>
   <span class="studyGoal"><strong v-if="g.target"><span class="mobileGoal">目标 </span>{{g.target}} 分</strong><span>{{g.target?'按'+g.basis+'组':g.basis}}</span></span>
  </summary>
  <div class="yearBody">
   <div class="recordTitle"><b>{{g.short}}<br/>{{byId(g.id).code}} · {{degree(byId(g.id))}}</b><span>{{g.target?'强化模拟目标 '+g.target+' 分，按 2026 年'+g.basis+'组上四分位设置。':nextStep[g.id]}}</span></div>
   <p v-if="g.id==='c-zju-se'" class="sourceLine">* 2026 年入围上四分位是 402，按全榜规则取整到 405 分。练习时先争取稳定在 395–400 分，再冲这个目标。<a href="#/home/zjusoft">对比两院的上机和面试权重 ↑</a></p>
   <div class="recordYear" v-for="row in [...g.rows].reverse()" :key="row.year">
    <b>{{row.year}} 年　复试线 {{row.lineLabel}}</b>
    <table v-if="detail(row).length" :aria-label="g.title+row.year+'年初试分布'">
      <thead><tr><th v-for="text in tableLabels" :key="text">{{text}}</th></tr></thead>
      <tbody><tr v-for="[title,d] in detail(row)" :key="title">
       <th scope="row">{{title}}</th><td>{{d.n}}</td><td v-for="k in cuts" :key="k">{{value(d[k])}}</td>
      </tr></tbody>
    </table>
    <p>{{row.notes.join(' ')||'暂缺可核验的同口径数据。'}}</p>
    <div class="recordSources"><a v-for="[title,url] in row.links" :key="url" :href="url" target="_blank" rel="noopener">{{title}} ↗</a></div>
   </div>
  </div>
 </details>
</div>
<p class="sourceLine">* 浙大软院的合组入围人数与软件方向录取数不能相除。先研院 2025、2026 年取学院建议录取，信息学院 2024、2025 年按原报控制匹配校级拟录名单。浙大机械与控制录取数为第三方统计，专项剔除情况待核。南大前两年为原工程管理学院，录取数据据第三方统计。北大软微复试线据第三方转录，往年 408 组包含其他方向。</p>
<p><strong>怎么用模拟目标？</strong>{{goals}}</p>
<p>例如，先研院 2026 年建议录取组的上四分位数为 385 分。上交机械 01 的 2026 年拟录中位数是 388 分，上四分位数是 400.75 分。可以先练到 390 左右，再试着连续三套限时卷都达到 405 分。目标是校本部时，还要结合第 10 节单看本部与临港。</p>
<details class="mixedNote">
 <summary>北大软微电子信息合计，能看出什么？</summary>
 <p>三个考试组共用招生专业代码。下列数据来自第三方汇总，不能拆到软件与人工智能、金融科技或集成电路，也不纳入下方排位图。</p>
 <table><thead><tr><th>入学年</th><th>入围</th><th>录取统计</th><th>录取最低 / 最高</th></tr></thead>
 <tbody><tr v-for="r in mixed" :key="r.year"><th scope="row">{{r.year}}</th><td>{{r.shortlist.n}}</td><td>{{r.admit.n}}</td><td>{{r.admit.low}} / {{r.admit.high}}</td></tr></tbody></table>
 <p v-for="r in mixed" :key="r.year" class="sourceLine">{{r.year}}　{{r.admit.note}} <a v-for="[n,u] in r.links" :key="u" :href="u" target="_blank" rel="noopener">{{n}} ↗　</a></p>
</details>
<h3>换一个分数，看看历史排位</h3>
<p>以浙大软院 2026 年为例，373–379 分有 52 人，380–389 分有 72 人，390–399 分有 69 人，400 分及以上有 83 人。切换下方分数，看看多拿 10 分能前进多少名。</p>
<ScorePlot/>
<p class="sourceLine">{{method}} <a href="./downloads/top10-history.csv" download="top10-history.csv">下载 Top 10 三年分数与出处 CSV ↓</a></p>
<p class="sourceLine"><a href="#/report/05">第 5 章　初试落后的分数，复试怎么追？ ↗</a></p>
</section>
</template>

<style>
.historyBlock{letter-spacing:0}
.schoolHistory{border-top:1.5px solid var(--rule);font-variant-numeric:tabular-nums}
.historyGrid{display:grid;grid-template-columns:minmax(170px,1fr) minmax(168px,1fr) 102px 75px 84px 12px;gap:6px;align-items:center;font-size:14px;line-height:1.6;text-align:center;padding:11px 0}
.historyLabel{font-size:12px;color:var(--muted);border-bottom:1px solid var(--line)}
.historyGrid>:first-child{text-align:left}
.historyGrid i{font:italic 16px Georgia,serif;margin-right:8px;color:var(--blue)}
.yearRecord{border-bottom:1px solid var(--line);scroll-margin-top:90px}
.yearRecord>summary{list-style:none;cursor:pointer}
.yearRecord>summary::-webkit-details-marker{display:none}
.yearRecord>summary::after{content:'+';color:var(--blue);font-size:16px}
.yearRecord[open]>summary::after{content:'−'}
.yearRecord>summary:hover,.yearRecord[open]>summary{background:var(--faint)}
.mobileGoal,.historyGrid small{display:none}
.trend{display:flex;justify-content:space-around;font-size:13px;gap:5px}
.trend span:last-child{font-weight:620}
.studyGoal{color:var(--muted);font-size:12px}
.letter .studyGoal strong{font-size:15px;display:block;color:var(--blue)}
.yearBody{padding:0 14px 10px;font-size:14px;line-height:1.75}
.recordTitle{display:flex;gap:8px 15px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding:10px 0}
.recordYear{padding:12px 0}
.recordYear+.recordYear{border-top:1px solid var(--line)}
.letter .recordYear table{font-size:14px;margin:6px 0}
.letter .recordYear :is(th,td){font-size:13px;padding:5px 2px}
.letter .recordYear table th:first-child{width:18%}
.letter .recordYear table th:nth-child(2){width:9%}
.letter .recordYear table th:nth-child(5){color:var(--blue);font-weight:600}
.letter .recordYear table td:last-child{font-weight:400}
.letter .recordYear p,.recordSources{font-size:13px;line-height:1.65;margin:6px 0;color:var(--muted)}
.recordSources a{display:inline-block;margin-right:14px}
.mixedNote{border-block:1px solid var(--line);font-size:15px}
.mixedNote summary{padding:10px 0;color:var(--blue);cursor:pointer}
.letter .mixedNote th:first-child{width:19%}
.letter .mixedNote th:last-child{width:35%}
@media(max-width:730px){
 .historyLabel{display:none}
 .yearRecord .historyGrid{grid-template-columns:1fr 1fr 14px;padding:10px 0;row-gap:4px;text-align:left}
 .historyGrid>b{grid-column:1/3;grid-row:1;font-size:15px;padding-right:105px}
 .yearRecord>summary::after{grid-column:3;grid-row:1}
 .yearRecord .studyGoal{grid-column:1/3;grid-row:1;text-align:right;line-height:1.45}
 .yearRecord .studyGoal strong{display:block;margin:0}
 .mobileGoal{display:inline;font-size:12px}
 .letter .studyGoal strong{font-size:14px}
 .historyGrid small{display:inline;font-size:11.5px;color:var(--muted);margin-right:5px}
 .yearRecord .trend{grid-column:1/-1;justify-content:start;gap:10px;align-items:baseline}
 .sampleSize,.recordMed{font-size:13px}
 .recordMed{grid-column:2/-1;text-align:right}
 .yearBody{padding:0 0 8px}
 .recordTitle{gap:3px}
 .letter .recordYear table :is(th,td){font-size:12px;padding:6px 0;line-height:1.5}
 .letter .recordYear table th:first-child{width:16%}
 .letter .recordYear table th:is(:nth-child(4),:nth-child(6)){width:17%}
}
@media(max-width:370px){
 .historyGrid small{font-size:10.5px;margin-right:2px}
 .letter .recordYear table :is(th,td){font-size:11px}
 .historyGrid>b{font-size:14px}
}
@media print{.historyGrid{break-inside:avoid}.historyGrid::after{display:none}}
</style>
