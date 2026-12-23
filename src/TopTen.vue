<script setup>
import LongTerm from './LongTerm.vue'
import picks from '../data/recommendations.json'
import {degree} from './degrees'
import {byId,plan,chapters} from './base'
import {rating} from './ratings'

const entries=Object.fromEntries([...picks.items,...picks.extra].map(item=>{
  const p=byId(item.id)
  return [p.id,{...item,code:p.code,degree:degree(p),city:item.campusCity||p.city}]
}))
const ranked=picks.items.map(({id})=>{
  const p=byId(id), {level,provisional}=rating(p)
  return {...entries[id],exam:p.exam,subject:p.subject,plan:entries[id].paired?'约 '+(p.quota+byId(entries[id].paired).quota)+' 人':plan(p),level,provisional}
})
const number=n=>String(n).padStart(2,'0')
</script>

<template>
<section id="note-top10" class="topTen">
  <h2><span>01</span>最推荐的院校与专业 Top 10</h2>
  <p><strong>综合榜优先看毕业待遇、录取风险和学校认可度，兼顾银行总行与央企总部。</strong>如果没有明确的行业偏好，前三项能延续车辆本科的优势。愿意系统补 408，想兼顾汽车软件和银行科技，先看第 4、5 名。</p>
  <div class="rankCriteria">
    <div class="weightLine" aria-label="综合推荐的五项权重">
      <span v-for="[name,value] in picks.criteria" :key="name">{{name}} <b>{{value}}%</b></span>
    </div>
    <details class="rankingMethod">
      <summary>排名依据与适用条件</summary>
      <p>以浙大 2024 级车辆工程本科、参加全日制统考、硕士毕业直接就业为前提。假设尚未系统学完 408，也没有芯片设计经历。保留传热相关项目供查阅，主榜不以传热为备考路线。城市仅标明院校或对应校区所在地，不参与排名。比例表示我做选择时的侧重，顺序来自综合判断。</p>
      <dl>
        <template v-for="[name,value,why] in picks.criteria" :key="name">
          <dt>{{name}} {{value}}%</dt><dd>{{why}}。</dd>
        </template>
      </dl>
      <p>浙大软院排在前三之后，主要考虑跨考要补四门课，还要练上机。我把它排在北大软微之前，看重软件方向单列的名额、初试权重和现有项目的衔接。更在意学校平台，可把北大软微前移。</p>
      <p>中科大两个学院的控制专硕初试同卷。项目表达强、愿意去基地，我把先研院排在前面。信息学院复试要上机，擅长编程的人可以反过来选。学校之间缺少同口径的录取率和起薪数据，所以不列看似精确的综合分。</p>
    </details>
    <details class="rankingMethod">
      <summary>专业代码、授予学位与各校核对出处</summary>
      <div v-html="chapters[0].degrees"></div>
    </details>
  </div>
  <p><strong>想做数字芯片设计与验证，优先看第 7 名北大软微集成电路工程。</strong>车辆电子经验能用在芯片测试中，但要额外补数字逻辑和时序验证，所以排在浙大控制之后。若更喜欢做精密平台和设备控制，把第 8 名浙大机械或第 10 名浙大集电先进制造前移。金融科技需要另学经济学，更适合已明确想做金融业务或研究的同学。</p>

  <table class="tenList" id="tenList" aria-label="综合推荐前十名">
    <colgroup><col/><col/><col/><col/><col/></colgroup>
    <thead><tr><th scope="col">顺序</th><th scope="col">院校、所在城市与专业</th><th scope="col">专业代码<br/>授予学位</th><th scope="col">2027 统考参考</th><th scope="col">推荐理由与取舍</th></tr></thead>
    <tbody>
      <tr v-for="(r,i) in ranked" :key="r.id" :data-pick="r.id" :id="'pick-'+r.id">
        <td class="place"><span>{{number(i+1)}}</span></td>
        <th scope="row">
          <a :href="'#/project/'+r.id">{{r.school}}</a><span class="schoolCity">{{r.city}}</span>
          <span class="major" v-if="r.paired"><a :href="'#/project/'+r.id">{{r.name}}</a> / <a :href="'#/project/'+r.paired">{{r.pairedName}}</a></span>
          <span v-else class="major">{{r.name}}</span>
          <small>{{r.exam}} {{r.subject}}</small>
        </th>
        <td class="degree"><b>{{r.code}}</b><span>{{r.degree}}</span></td>
        <td class="count">
          <span class="planYear" aria-hidden="true">2027 参考</span>
          <b>{{r.plan}}</b><small>{{r.scope}}</small>
          <span class="rankRisk" :data-level="r.level">难度 {{r.range||r.level}} 星{{r.provisional?'*':''}}</span>
        </td>
        <td class="reason">{{r.reason}}<a v-if="r.id==='c-zju-se'" class="seDetails" href="#/home/zjusoft">三年招录与复试机制 ↓</a><a v-if="r.id==='c-pku-ss-ic'" class="seDetails" href="#/home/pkusoft">803 书目与四方向对照 ↓</a><a class="studyLink" :href="'#/python/route/'+r.id" :aria-label="r.short+'的对应学习路线'">对应学习路线 <span aria-hidden="true">→</span></a></td>
      </tr>
    </tbody>
  </table>
  <p class="sourceLine">* 表示难度暂评。浙大软院按基础评 4–5 星。北大软微 03 暂评 5 星，50 人是原计划差额。03 为方向编号，803 为考试科目，表中六位数为招生专业代码。学位按类别列示。人数为 2027 年计划或差额，合计数不能当成单个方向名额。2027 年秋季报名前，请复核 2028 年入学目录。浙大和中科大的 845 各自命题，中科大这两个学院的控制专硕同卷。</p>
  <p class="sourceLine">培养安排可查 <a href="https://iat.ustc.edu.cn/iat/pyms.html" target="_blank" rel="noopener">先研院培养模式 ↗</a>　<a href="https://iat.ustc.edu.cn/iat/2027sjjd2027sjjd/20260610/7964.html" target="_blank" rel="noopener">实践基地 ↗</a>　<a href="https://yzb.sjtu.edu.cn/storage/gs/web/yzbcn/article/2026/10/b8684f617e98b4c7ef03514794df70b6.pdf#page=1" target="_blank" rel="noopener">上交 2027 临港简章 ↗</a></p>
</section>

<LongTerm/>

<section id="note-goals" class="goalPicks">
  <h2><span>02</span>就业和备考目标不同，优先选哪三项？</h2>
  <p>每行单独排序。想进银行，先分清是维护系统、开发软件，还是研究行业、评估风险。想进芯片公司，也要分清是做装备还是设计电路。</p>
  <table class="goalsTable" aria-label="八种择校目标下的第一、第二和第三推荐">
    <thead><tr><th scope="col">目标</th><th scope="col">第一推荐</th><th scope="col">第二推荐</th><th scope="col">第三推荐</th></tr></thead>
    <tbody v-for="g in picks.goals" :key="g.name">
      <tr>
        <th scope="rowgroup" rowspan="2">{{g.name}}</th>
        <td v-for="(id,i) in g.ids" :key="id"><span class="choiceNo">{{i+1}}</span><a :href="'#/project/'+id">{{entries[id].short}}</a><span class="schoolCity">{{entries[id].city}}</span><small class="goalDegree">{{entries[id].code}} · {{entries[id].degree}}</small></td>
      </tr>
      <tr><td colspan="3">{{g.why}}</td></tr>
    </tbody>
  </table>
  <p class="sourceLine">学历提升一行限定在北大软微内部，按转行后仍可选择的岗位排序。具体专业能否报考，以招聘单位审核为准。<a href="#/home/career">查看岗位和薪资样本 ↓</a></p>
</section>
</template>

<style>
.letter .seDetails{display:block;width:fit-content;margin-top:5px;color:var(--blue);font-size:13px;font-weight:600}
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
.letter .tenList,.letter .goalsTable{border-top:1.5px solid var(--rule);margin-top:12px}
.letter .tenList col:nth-child(1){width:7%}
.letter .tenList col:nth-child(2){width:25%}
.letter .tenList col:nth-child(3){width:16%}
.letter .tenList col:nth-child(4){width:15%}
.letter .tenList .degree{font-size:13px;line-height:1.8}
.tenList .degree b{display:block;font-size:14px;font-variant-numeric:tabular-nums;color:var(--tone)}
.goalsTable .goalDegree{display:block;color:var(--muted);font-size:12px;font-weight:400}
.letter .tenList th,.letter .tenList td,.letter .goalsTable th,.letter .goalsTable td{text-align:left;vertical-align:top;line-height:1.6}
.letter .tenList th:first-child{width:auto}
.letter .tenList tbody th,.letter .tenList tbody td{padding-block:14px}
.letter .tenList tbody th a{font-size:15px;font-weight:650;color:var(--tone)}
.letter .tenList tbody th a:hover{color:var(--blue)}
.letter .tenList .place{padding-left:0;text-align:left}
.tenList .place>span{color:var(--muted);font:italic 21px/1.25 Georgia,serif}
.tenList tbody tr:nth-child(-n+3) .place>span{color:var(--blue)}
.letter .tenList .major{display:block;font-weight:450;font-size:14px}
.letter .tenList .major a{font-size:inherit;font-weight:500;color:var(--blue)}
.letter .tenList .reason,.letter .goalsTable tbody tr:last-child td{font-weight:400;color:var(--ink);font-size:14px;line-height:1.7}
.letter .tenList small,.tenList .rankRisk{display:block;font-size:12.5px;color:var(--muted);line-height:1.55;margin-top:3px}
.letter .tenList .count b{font-size:15px;font-weight:600}
.tenList .planYear{display:none}
.tenList tr[id]{scroll-margin-top:90px}
.letter .tenList .studyLink{display:block;width:max-content;margin-top:4px;font-size:13px;border:0}
.letter .tenList .studyLink:hover{text-decoration:underline;text-underline-offset:3px}
@media print{.tenList .studyLink{display:none!important}}
.tenList .rankRisk[data-level="5"]{color:var(--copper)}
.tenList .rankRisk[data-level="3"]{color:var(--blue)}
.letter .goalsTable th:first-child{width:20%}
.letter .goalsTable tr:first-child td,.letter .goalsTable tbody th{padding-top:13px}
.letter .goalsTable tbody th{color:var(--tone);font-weight:640}
.letter .goalsTable tr:first-child td{border:0;padding-bottom:1px;color:var(--ink);font-size:14px;font-weight:500}
.letter .goalsTable tr:first-child td:first-of-type{font-weight:650}
.letter .goalsTable tbody tr:last-child td{padding-top:3px;padding-bottom:12px;color:var(--muted);font-size:13px}
.goalsTable a{border:0}
.letter .schoolCity{display:inline-block;margin-left:7px;font-size:12px;color:var(--muted);font-weight:450;white-space:nowrap}
.goalsTable a:hover{text-decoration:underline;text-underline-offset:3px}
.goalsTable .choiceNo{display:none}
.letter .tenList tr,.letter .goalsTable tbody{break-inside:avoid}
@media screen and (max-width:730px){
 .letter .weightLine{justify-content:flex-start;gap:3px 16px;font-size:13px}
 .letter .weightLine b{font-size:15px}
 .letter .rankCriteria{margin:13px 0 16px;padding:10px 0 7px}
 .rankingMethod dl{display:block}.rankingMethod dt{margin-top:8px}
 .letter .tenList,.letter .tenList tbody,.letter .goalsTable,.letter .goalsTable tbody,.letter .goalsTable tr{display:block;width:100%}
 .letter .tenList colgroup{display:none}
 .letter .tenList thead,.letter .goalsTable thead{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
 .letter .tenList tbody tr{display:grid;grid-template-columns:34px minmax(0,1fr) max-content;align-items:start;gap:5px 7px;padding:13px 0;border-bottom:1px solid var(--line)}
 .letter .tenList tbody tr>*{display:block;min-width:0;border:0;padding:0}
 .letter .tenList .place{grid-column:1;grid-row:1}
 .letter .tenList .degree{display:flex;grid-column:2/-1;grid-row:2;align-items:baseline;gap:8px}
 .letter .tenList .degree:before{content:"招生代码";font-size:12px;color:var(--muted)}
 .letter .tenList .count{grid-row:1;grid-column:3;text-align:right}
 .tenList .planYear{display:block;font-size:12px;color:var(--muted);line-height:1.6}
 .letter .tenList small,.tenList .rankRisk{font-size:12px}
 .letter .tenList .reason{grid-column:2/-1}
 .letter .goalsTable tbody{padding:12px 0 13px;border-bottom:1px solid var(--line)}
 .letter .goalsTable th:first-child{width:100%}
 .letter .goalsTable tbody tr:first-child td,.letter .goalsTable tbody tr:last-child td,.letter .goalsTable tbody th{display:block;padding:0;border:0}
 .letter .goalsTable tbody tr:first-child td{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 6px;margin:3px 0}
 .letter .goalsTable tbody tr:last-child td{margin-top:6px}
 .goalsTable .choiceNo{display:inline-block;font:italic 15px Georgia,serif;width:1em;color:var(--muted)}
}
@media screen and (max-width:375px){
 .letter .tenList tbody tr{grid-template-columns:29px minmax(0,1fr) max-content;column-gap:6px}
 .letter .tenList .reason{grid-column:1/-1}
 .letter .tenList .major{font-size:13px}
}
@media print {
 .letter .tenList tbody th,.letter .tenList tbody td{padding-block:7pt}
 .letter .tenList .reason,.letter .tenList tbody th a,.letter .tenList .major,.letter .goalsTable tr:first-child td,.letter .goalsTable tbody th{font-size:10pt}
 .letter .tenList small,.tenList .rankRisk,.letter .goalsTable tbody tr:last-child td{font-size:9pt}
}
</style>
