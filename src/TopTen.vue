<script setup>
import {computed,ref} from 'vue'
import picks from '../data/recommendations.json'

// The portable HTML embeds just these entries. No catalogue or network request is needed.
const props=defineProps({projects:{type:Object,required:true},shared:Boolean})
const names=Object.fromEntries([...picks.items,...picks.extra].map(p=>[p.id,p.short]))
function link(id){
  return props.shared?{href:props.projects[id].source,target:'_blank',rel:'noopener'}:{href:'#/project/'+id}
}
const cities=[{name:'不限',note:''},...picks.cities]
const selected=ref(cities[0].name)
const local=computed(()=>selected.value!=='不限')
const city=computed(()=>cities.find(c=>c.name===selected.value))
const all=picks.items.map((row,i)=>({...row,...props.projects[row.id],baseRank:i+1}))
const matches=row=>local.value&&row.city.startsWith(selected.value)
const count=computed(()=>all.filter(matches).length)
const cityInGoals=computed(()=>picks.goals.some(g=>g.ids.some(id=>matches(props.projects[id]))))
const ranked=computed(()=>local.value?[...all.filter(matches),...all.filter(r=>!matches(r))]:all)
const number=n=>String(n).padStart(2,'0')
</script>

<template>
<section id="note-top10" class="topTen">
  <h2><span>01</span>最推荐的院校与专业 Top 10</h2>
  <p><strong>不限城市时，我会首选中科大先研院的控制工程方向。</strong>前提是愿意去实践基地，能把车辆项目讲清楚。更擅长机械设计、也接受临港班，就把上交机械 01 放第一。数学和编程都强，我会先看中科大信息学院控制。</p>
  <div class="rankCriteria">
    <div class="weightLine" aria-label="综合推荐的五项权重">
      <span v-for="[name,value] in picks.criteria" :key="name">{{name}} <b>{{value}}%</b></span>
    </div>
    <details class="rankingMethod">
      <summary>排名依据与适用条件</summary>
      <p>以浙大 2024 级车辆工程本科、参加全日制统考、硕士毕业直接就业为前提。默认没有指定城市，也没有假设你已学完计算机 408 四门课。比例表示我做选择时的侧重，顺序来自综合判断。</p>
      <dl>
        <template v-for="[name,value,why] in picks.criteria" :key="name">
          <dt>{{name}} {{value}}%</dt><dd>{{why}}。</dd>
        </template>
      </dl>
      <p>例如，中科大两个学院的控制专硕初试同卷。项目表达强、愿意去基地，我把先研院排在前面。信息学院复试要上机，擅长编程的人可以反过来选。学校之间缺少同口径的录取率和起薪数据，所以不列看似精确的综合分。</p>
      <p>城市偏好由你单独选择。若必须留在某地，先问清实验室、实践基地和住宿安排。若预算有限，用实际在外租住的月数算差额。比如房租加通勤每月多 1,500 元，连续 12 个月就会多花 1.8 万元。</p>
    </details>
  </div>

  <div class="cityChoice">
    <div class="cityTabs" role="group" aria-label="优先考虑的读研城市">
      <b>读研城市</b>
      <button type="button" v-for="c in cities" :key="c.name" :aria-pressed="selected===c.name"
        aria-controls="tenList" @click="selected=c.name">{{c.name}}</button>
    </div>
    <div class="cityResult" aria-live="polite" aria-atomic="true">
      <template v-if="local"><strong>{{selected}}优先，{{count}} 项排到前面。</strong>{{city.note}} <span>同城沿用综合顺序，原名次见序号下方。</span></template>
      <template v-else>选城市后，前十名中主要培养地在当地的项目优先，难度星级保持不变。若只想毕业后留在某地，建议优先查目标组近两届的实习单位和工作地点。</template>
    </div>
  </div>
  <table class="tenList" id="tenList" :aria-label="local?selected+'优先的院校与专业推荐':'综合推荐前十名'">
    <colgroup><col/><col/><col/><col/></colgroup>
    <thead><tr><th scope="col">顺序</th><th scope="col">院校、专业与培养地</th><th scope="col">2027 统考参考</th><th scope="col">推荐理由与取舍</th></tr></thead>
    <tbody>
      <tr v-for="(r,i) in ranked" :key="r.id" :data-pick="r.id" :class="{localPick:matches(r),firstOther:local&&i===count}">
        <td class="place"><span>{{number(i+1)}}</span><small v-if="local">原 {{r.baseRank}}</small></td>
        <th scope="row">
          <a v-bind="link(r.id)">{{r.school}}</a>
          <span class="major">{{r.name}}</span>
          <small><b>{{r.city}}</b> · {{r.exam}} {{r.subject}}</small>
        </th>
        <td class="count">
          <b>{{r.plan}}</b><small>{{r.scope}}</small>
          <span class="rankRisk" :data-level="r.level">难度 {{r.level}} 星{{r.provisional?'*':''}}</span>
        </td>
        <td class="reason">{{r.reason}}</td>
      </tr>
    </tbody>
  </table>
  <p class="sourceLine">* 表示难度暂评。人数按 2027 年招生计划或推免后差额列出，合计数由多个方向共享。2028 年报考前请复核当年目录。浙大和中科大的 845 各自命题，中科大这两个学院的控制专硕同卷。</p>
  <p class="sourceLine">培养安排可查 <a href="https://iat.ustc.edu.cn/iat/pyms.html" target="_blank" rel="noopener">先研院培养模式 ↗</a>　<a href="https://iat.ustc.edu.cn/iat/2027sjjd2027sjjd/20260610/7964.html" target="_blank" rel="noopener">实践基地 ↗</a>　<a href="https://me.sjtu.edu.cn/YanJS/mainnotice/7636.html" target="_blank" rel="noopener">上交临港班住宿说明 ↗</a></p>
</section>

<section id="note-goals" class="goalPicks">
  <h2><span>02</span>就业和备考目标不同，优先选哪三项？</h2>
  <p>这八组建议按目标独立排序。<template v-if="cityInGoals">表中标出了主要培养地在{{selected}}的项目。</template><template v-else-if="local">这八组前三都没有在{{selected}}培养的项目，可回看上方的同城推荐。</template>想在上海做汽车研发，也可以考虑在合肥读研、去上海实习。先问导师能否安排异地实践，再比较两地租住和通勤成本。</p>
  <table class="goalsTable" aria-label="八种择校目标下的第一、第二和第三推荐">
    <thead><tr><th scope="col">目标</th><th scope="col">第一推荐</th><th scope="col">第二推荐</th><th scope="col">第三推荐</th></tr></thead>
    <tbody v-for="g in picks.goals" :key="g.name">
      <tr>
        <th scope="rowgroup" rowspan="2">{{g.name}}</th>
        <td v-for="(id,i) in g.ids" :key="id"><span class="choiceNo">{{i+1}}</span><a v-bind="link(id)">{{names[id]}}</a><small v-if="matches(projects[id])" class="goalCity">{{selected}}</small></td>
      </tr>
      <tr><td colspan="3">{{g.why}}</td></tr>
    </tbody>
  </table>
  <p class="sourceLine">考公一行以杭州职位表样本为参考，三个项目都在综合前十之外。职位是否接受某个专业，最终以招录单位审核为准。<a :href="shared?'#note-career':'#/home/career'">查看岗位和薪资样本 ↓</a></p>
</section>
</template>

<style>
.letter .topTen,.letter .goalPicks{letter-spacing:0}
.letter .rankCriteria{margin:17px 0 21px;border-block:1px solid var(--rule);padding:12px 0 8px}
.weightLine{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:7px 12px;font-size:14px;line-height:1.6}
.weightLine span{white-space:nowrap}
.letter .weightLine b{font:600 16px Georgia,serif;color:var(--blue);font-variant-numeric:tabular-nums}
.rankingMethod{font-size:14px;line-height:1.75}
.rankingMethod summary{cursor:pointer;font-size:13px;color:var(--blue);margin-top:6px;width:max-content;max-width:100%}
.rankingMethod dl{display:grid;grid-template-columns:10.5em 1fr;gap:5px 10px}
.rankingMethod dt{font-weight:550;color:var(--tone)}
.rankingMethod dd{margin:0}
.cityTabs{display:flex;align-items:center;gap:4px 21px;flex-wrap:wrap;font-size:15px;line-height:1.75}
.cityTabs button{border-bottom:2px solid transparent;color:var(--muted);padding:2px 0}
@media(hover:hover){.cityTabs button:hover{color:var(--blue)}}
.cityTabs button[aria-pressed=true]{color:var(--blue);border-color:var(--blue);font-weight:650}
.cityResult{font-size:14px;line-height:1.7;color:var(--ink);margin:9px 0 12px}
.cityResult span{color:var(--muted)}
.letter .tenList,.letter .goalsTable{border-top:1.5px solid var(--rule);margin-top:12px}
.letter .tenList col:nth-child(1){width:7%}
.letter .tenList col:nth-child(2){width:31%}
.letter .tenList col:nth-child(3){width:16%}
.letter .tenList th,.letter .tenList td,.letter .goalsTable th,.letter .goalsTable td{text-align:left;vertical-align:top;line-height:1.6}
.letter .tenList th:first-child{width:auto}
.letter .tenList tbody th,.letter .tenList tbody td{padding-block:14px}
.letter .tenList tbody th a{font-size:15px;font-weight:650;color:var(--tone)}
.letter .tenList tbody th a:hover{color:var(--blue)}
.letter .tenList .place{padding-left:0;text-align:left}
.tenList .place>span{color:var(--muted);font:italic 21px/1.25 Georgia,serif}
.tenList tbody tr:nth-child(-n+3) .place>span,.tenList .localPick .place>span{color:var(--blue)}
.letter .tenList .localPick{background:var(--faint)}
.letter .tenList tr.firstOther>*{border-top:1.5px solid var(--rule)}
.letter .tenList .major{display:block;font-weight:450;font-size:14px}
.letter .tenList .reason,.letter .goalsTable tbody tr:last-child td{font-weight:400;color:var(--ink);font-size:14px;line-height:1.7}
.letter .tenList small,.tenList .rankRisk{display:block;font-size:12.5px;color:var(--muted);line-height:1.55;margin-top:3px}
.letter .tenList small b{color:var(--blue);font-weight:550}
.letter .tenList .count b{font-size:15px;font-weight:600}
.tenList .rankRisk[data-level="5"]{color:var(--copper)}
.tenList .rankRisk[data-level="3"]{color:var(--blue)}
.letter .goalsTable th:first-child{width:20%}
.letter .goalsTable tr:first-child td,.letter .goalsTable tbody th{padding-top:13px}
.letter .goalsTable tbody th{color:var(--tone);font-weight:640}
.letter .goalsTable tr:first-child td{border:0;padding-bottom:1px;color:var(--ink);font-size:14px;font-weight:500}
.letter .goalsTable tr:first-child td:first-of-type{font-weight:650}
.letter .goalsTable tbody tr:last-child td{padding-top:3px;padding-bottom:12px;color:var(--muted);font-size:13px}
.goalsTable a{border:0}
.letter .goalsTable .goalCity{color:var(--blue);font-size:12px;margin-left:5px;white-space:nowrap;font-weight:550}
.goalsTable a:hover{text-decoration:underline;text-underline-offset:3px}
.goalsTable .choiceNo{display:none}
.letter .tenList tr,.letter .goalsTable tbody{break-inside:avoid}
@media screen and (max-width:730px){
 .letter .weightLine{justify-content:flex-start;gap:3px 16px;font-size:13px}
 .letter .weightLine b{font-size:15px}
 .letter .rankCriteria{margin:13px 0 16px;padding:10px 0 7px}
 .rankingMethod dl{display:block}.rankingMethod dt{margin-top:8px}
 .cityTabs{font-size:14px;gap:3px 12px;justify-content:space-between}
 .cityTabs b{flex-basis:100%}
 .cityTabs button{padding:5px 0}
 .letter .tenList,.letter .tenList tbody,.letter .goalsTable,.letter .goalsTable tbody,.letter .goalsTable tr{display:block;width:100%}
 .letter .tenList colgroup{display:none}
 .letter .tenList thead,.letter .goalsTable thead{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
 .letter .tenList tbody tr{display:grid;grid-template-columns:34px minmax(0,1fr) max-content;align-items:start;gap:5px 7px;padding:13px 0;border-bottom:1px solid var(--line)}
 .letter .tenList tbody tr>*{display:block;min-width:0;border:0;padding:0}
 .letter .tenList .place{grid-column:1;grid-row:1}
 .letter .tenList .place small{font-size:11px;white-space:nowrap}
 .letter .tenList .count{text-align:right}
 .letter .tenList small,.tenList .rankRisk{font-size:12px}
 .letter .tenList .reason{grid-column:2/-1}
 .letter .goalsTable tbody{padding:12px 0 13px;border-bottom:1px solid var(--line)}
 .letter .goalsTable th:first-child{width:100%}
 .letter .goalsTable tbody tr:first-child td,.letter .goalsTable tbody tr:last-child td,.letter .goalsTable tbody th{display:block;padding:0;border:0}
 .letter .goalsTable tbody tr:first-child td{display:flex;align-items:baseline;gap:6px;margin:3px 0}
 .letter .goalsTable tbody tr:last-child td{margin-top:6px}
 .goalsTable .choiceNo{display:inline-block;font:italic 15px Georgia,serif;width:1em;color:var(--muted)}
}
@media screen and (max-width:375px){
 .cityTabs{column-gap:7px}
 .letter .tenList tbody tr{grid-template-columns:29px minmax(0,1fr) max-content;column-gap:6px}
 .letter .tenList .reason{grid-column:1/-1}
 .letter .tenList .major{font-size:13px}
}
@media print {
 .cityTabs button[aria-pressed=false]{display:none}
 .letter .tenList tbody th,.letter .tenList tbody td{padding-block:7pt}
 .letter .tenList .reason,.cityResult,.letter .tenList tbody th a,.letter .tenList .major,.letter .goalsTable tr:first-child td,.letter .goalsTable tbody th{font-size:10pt}
 .letter .tenList small,.tenList .rankRisk,.letter .goalsTable tbody tr:last-child td{font-size:9pt}
}
</style>
