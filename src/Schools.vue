<script setup>
import {degree} from './degrees'
import {byId,programs,plan,scopeLabel,exam} from './base'

const fields = ['车辆、机械与热工', '控制与机器人', '电气、电子与计算机']
// Some published plans cover several research directions even when the
// catalogue assigns a separate quota to the programme as a whole.
function option(id, label, shared = false) {
  const p = byId(id)
  const prefix = (shared || p.scope === '合计' ? '共' : '') + (p.scope === '差额估算' ? '约' : '')
  return {id, label, code:p.code, degree:degree(p), exam: id==='m-sjtu-m'?'813 / 801':p.exam, count: p.quota == null ? '待核' : prefix + p.quota + ' 人'}
}
const rows = [
  {
    name: '浙大',
    groups: [
      [option('m-zju-v', '能源动力 01'), option('m-zju-me', '机械学院机械')],
      [option('m-zju-c', '控制学院专硕'), option('m-zju-pi-ctrl', '工程师学院控制')],
      [option('c-zju-se','软院软件工程'), option('c-zju-ic-02','集电先进制造'), option('c-zju-ee', '信电学院电子信息'), option('c-zju-cs', '计算机技术')]
    ],
    tip: '能源动力 01 由四个研究所共享。只想进车辆所，先查分组名额。选工程师学院要核实驻企地点。'
  },
  {
    name: '上交',
    groups: [
      [option('m-sjtu-m', '机械专硕 01–03'), option('m-sjtu-me-ac', '机械工程学硕')],
      [option('m-sjtu-c', '控制 01 校本部'), option('m-sjtu-c-nb', '控制 04 宁波')],
      [option('c-sjtu-ic-07','集成电路工程 07'), option('c-sjtu-ee', '电子与通信 02'), option('c-sjtu-cs', '计算机与大数据')]
    ],
    tip: '机械专硕 88 人含考 801 的 03，01 和 02 考 813。控制专硕 01、04 分开报名。计算机与大数据方向名额待核。'
  },
  {
    name: '中科大',
    groups: [
      [option('m-ustc-me', '机械工程'), option('m-ustc-heat', '动力工程 13 系'), option('m-ustc-dyn','动力工程 5 系')],
      [option('m-ustc-ist', '信息学院控制专硕'), option('m-ustc-iat', '先研院控制专硕')],
      [option('c-ustc-cs', '计算机技术'), option('c-ustc-se', '软件常规班', true)]
    ],
    tip: '两院控制同卷，信息学院有上机，先研院要看实践基地。软件常规班四类方向共用计划。'
  },
  {
    name: '复旦',
    groups: [
      [option('m-fdu-m', '机械电子工程'), option('m-fdu-sim','计算力学等 11–17',true)],
      [option('m-fdu-robot', '机器人院 01–05', true), option('c-fdu-embodied', '具身智能专项 19')],
      [option('c-fdu-opt','光电与微纳制造等 06–10',true), option('c-fdu-ee', '未来信息院 01–03', true), option('c-fdu-cs', '计算与智能院电子信息', true)]
    ],
    tip: '机器人学院的电子信息按方向考不同科目。想做结构仿真看 848，想做具身智能看 408。19 专项单列，学制两年。'
  },
  {
    name: '南大',
    groups: [
      [],
      [option('m-nju', '控制工程专硕', true), option('m-nju-ac', '控制科学与智能工程', true)],
      [option('c-nju-cs', '计算机技术', true), option('c-nju-sz-se', '苏州软件工程')]
    ],
    tip: '苏州控制专硕含机器人工程，考英二数二。学硕也考 865，公共课换成英一数一，推免后余量小。'
  },
  {
    name: '清华',
    groups: [
      [option('m-thu-v', '车辆学院机械'), option('m-thu-e','车辆学院能源动力'), option('m-thu-heat','能动系能源动力'), option('m-thu-sz', '深圳机械智能制造')],
      [option('m-thu-auto', '自动化系控制与智能'), option('m-thu-robot', '机械系制造与机器人')],
      [option('m-thu-sz-ee-m', '深圳智能制造 08'), option('c-thu-cs', '深圳计算机技术'), option('c-thu-llm','深圳大模型 11')]
    ],
    tip: '深圳两个智能制造同考 822，分属机械与电子信息。北京自动化系考电路原理，机械系考机械设计基础。'
  },
  {
    name: '北大',
    groups: [
      [option('m-pku-amr', '先进制造与机器人学院机械'), option('m-pku-mech', '力学与工程科学学院机械')],
      [option('m-pku-robot', '智能科学与技术', true)],
      [option('c-pku-cs','计算机学硕 · 北京',true),option('c-pku-sz-cs','计算机学硕 · 深圳'),option('c-pku-ss-ic','软微 · 集成电路'),option('c-pku-ss-fin','软微 · 金融科技')]
    ],
    tip: '两个学院的机械专硕都不区分研究方向，考英一数二和 408。计算机学硕考英一数一和 408，北京和深圳分别招生。'
  },
  {
    name: '电工所', affiliation: '中科院 · 北京',
    groups: [[], [], [option('m-cas-iee','电气工程专硕',true),option('m-cas-iee-ac','电力电子与电力传动学硕',true)]],
    tip: '专硕覆盖电气工程全领域，学硕下设电动汽车和车用能源方向。两者都考电路原理，报名前查车用团队名额。'
  },
  {
    name: '微电子所', affiliation: '中科院 · 北京',
    groups: [[],[],[option('c-cas-ime','集成电路工程')]],
    tip: '只看 085403 领域的预计统考名额，不能用全所或全部专硕计划代替。先核对工艺、装备和设计团队分别做什么。'
  },
  {
    name: '力学所', affiliation: '中科院 · 北京',
    groups: [[option('m-cas-solid','固体力学'),option('m-cas-fluid','流体力学')],[],[]],
    tip: '喜欢车身碰撞、结构仿真看固体力学，喜欢气动和流场分析看流体力学。'
  },
  {
    name: '理化所', affiliation: '中科院 · 北京',
    groups: [[option('m-cas-ipc','能源动力')],[],[]],
    tip: '车辆热管理能用上热力学和传热学基础。先核对制冷、低温等课题与期望岗位的联系。'
  },
  {
    name: '空间应用中心', affiliation: '中科院 · 北京',
    groups: [[],[option('m-cas-csu','控制工程')],[]],
    tip: '先看载荷、系统集成和验证任务。2026 年普通拟录 4 人，初试中位数 403.5 分。'
  },
  {
    name: '自动化所', affiliation: '中科院 · 北京',
    groups: [
      [],
      [option('m-cas-ia', '控制理论与控制工程', true)],
      [option('m-cas-ia-ai', '模式识别与智能系统', true)]
    ],
    tip: '两专业均考 857。智能机器人和计算机视觉各属一个研究方向，报名前先确认目标组是否接收统考生。'
  },
  {
    name: '计算所', affiliation: '中科院 · 北京',
    groups: [[],[],[option('c-cas-ict','计算机科学与技术',true)]],
    tip: '英一数一，三个方向共享计划。想做车载计算，先试做推理延迟和内存占用分析。'
  },
  {
    name: '软件所', affiliation: '中科院 · 北京',
    groups: [[],[],[option('c-cas-iscas','软件工程（北京）')]],
    tip: '英二数二。统考目录 15 人含南京代招 3 人，按北京培养估算约 12 人。'
  },
  {
    name: '微小卫星创新院', affiliation: '中科院 · 上海',
    groups: [[],[option('m-cas-sat','控制工程')],[]],
    tip: '适合想从车辆动力学转到飞行器控制的人。目录名额少，核对实验平台和具体课题。'
  },
  {
    name: '上海微系统所', affiliation: '中科院',
    groups: [[],[],[option('c-cas-sim','通信与信息系统',true)]],
    tip: '机器人视觉传感器等五个方向共享。推免后所级名额可能调整，先向目标团队核实名额。'
  },
  {
    name: '上海技物所', affiliation: '中科院',
    groups: [
      [option('m-cas-sh-thermal', '制冷及低温工程', true)],
      [],
      [option('m-cas-sh', '电路与系统', true)]
    ],
    tip: '热管理基础可用于空间仪器制冷。精密传感与自动控制归电路与系统，考信号与系统。'
  },
  {
    name: '深圳先进院', affiliation: '中科院',
    groups: [
      [],
      [option('m-cas-sz', '控制工程专硕', true), option('m-cas-sz-ac', '控制学硕')],
      [option('c-cas-sz-cs', '计算机技术')]
    ],
    tip: '控制专硕中集成所占 4 人。复试后双选，想做机器人还要核实导师和课题。'
  }
]
const visible = new Set(rows.flatMap(r=>r.groups.flat().map(p=>p.id)))
const rest = rows.filter(r=>!r.affiliation).map(r=>({
 school:r.name, items:programs.filter(p=>p.school===r.name&&!visible.has(p.id))
})).filter(g=>g.items.length)
</script>

<template>
<section id="note-schools">
  <h2><span>08</span>清北华五与中科院，怎么选方向？</h2>
  <p><strong>先看你想做机器人的哪一部分。</strong>设计关节和传动，先试浙大 832、上交 813。想让电机按给定轨迹运动，先试中科大 845、上交 816。想让机器人识别物体、规划动作，再看复旦和北大考 408 的方向。北大两个机械专硕也要考 408。</p>
  <h3>想做新能源汽车电驱动，看看北京电工所</h3>
  <p>喜欢研究电机如何输出扭矩、逆变器如何供电，可以从电气工程入手。喜欢研究车速如何稳定、车辆如何跟踪轨迹，先看控制工程。两类岗位会一起做项目，考研要准备的专业课却不同。</p>
  <table class="ieeChoices" aria-label="北京电工所两个专业的统考对照">
    <thead><tr><th>电工所</th><th>公共课</th><th>专业课</th><th>2027 预计</th></tr></thead>
    <tbody>
      <tr><th><a href="#/project/m-cas-iee">电气工程</a><small>085801 · 专硕<br/>{{degree(byId('m-cas-iee'))}}</small></th><td>英二数二</td><td>837</td><td>全领域 4 人</td></tr>
      <tr><th><a href="#/project/m-cas-iee-ac">电力电子与电力传动</a><small>080804 · 学硕<br/>{{degree(byId('m-cas-iee-ac'))}}</small></th><td>英一数一</td><td>837</td><td>四方向共 2 人</td></tr>
    </tbody>
  </table>
  <p>学硕 02 研究电气驱动与电动汽车，03 研究车用能源系统及控制。专硕也有机会做汽车课题，先确认导师是否接收统考生。两项都按<strong>五星冲刺</strong>准备，名额少，电路分析也要另外补。</p>
  <p class="sourceLine">两专业 2025 年复试线均为 335 分，2026 年均为 351 分。2026 年拟录公示只区分学硕、专硕，无法据此拆出两个专业的录取分布。<a href="https://admission.ucas.ac.cn/info/ZhaoshengDanweiDetail/9e780c52-baf5-4020-b453-bc4510579559/8014812027" target="_blank" rel="noopener">招生目录 ↗</a>　<a href="https://admission.ucas.ac.cn/Assistant/FractionLinePydw/79e1e9fe-31f8-43c7-9b72-3d2e11c95a52?dwid=80148" target="_blank" rel="noopener">复试线 ↗</a>　<a href="https://iee.cas.cn/yjsjy/sszs/202604/P020260414577965495351.pdf" target="_blank" rel="noopener">拟录公示 ↗</a></p>
  <figure class="schoolMatrix">
    <figcaption>7 所高校与 12 家院所的代表方向与 2027 年统考人数参考</figcaption>
    <p class="sourceLine">按研究兴趣分栏，同一栏可能包含不同招生专业。数字依次为专业课代码和计划人数。“共”表示多个方向或项目合计，“约”通常按总计划减推免人数估算，软件所扣除异地代招。横线仅表示本表未选列。计划人数与实际录取数可能有差异。</p>
    <table aria-label="7 所高校与 12 家院所的报考方向、专业课、统考计划和选择建议">
      <thead><tr>
        <th scope="col">招生单位</th>
        <th v-for="field in fields" :key="field" scope="col">{{field}}</th>
        <th scope="col">报名前要看什么</th>
      </tr></thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <th scope="row">{{row.name}}<small v-if="row.affiliation">{{row.affiliation}}</small></th>
          <td v-for="(group,i) in row.groups" :key="fields[i]" :class="{empty: !group.length}">
            <span class="schoolField" aria-hidden="true">{{fields[i]}}</span>
            <div v-if="group.length">
              <div v-for="item in group" :key="item.id" class="schoolOption">
                <a :href="'#/project/'+item.id">{{item.label}}</a>
                <small>{{item.code}} · {{item.degree}}<br/>{{item.exam}} · {{item.count}}</small>
              </div>
            </div>
            <span v-else>—</span>
          </td>
          <td>{{row.tip}}</td>
        </tr>
      </tbody>
    </table>
    <p class="sourceLine">浙大机械学院和能源动力 01 采用目录转录，细分人数需复核。中科院自动化所按国科大目录预列，上海技物所和深圳先进院按推免后计划。报考 2028 年入学的硕士，请按当年目录核对。</p>
  </figure>
  <p><strong>北大机械的两个学院要分开看。</strong>2026 年力学与工程科学学院 22 人入围、21 人拟录，拟录者初试中位 362 分。先进制造与机器人学院 11 人入围、7 人拟录，中位 390 分。320 分是工学专硕校线，不能作为两个学院各自的复试线。</p>
  <p class="sourceLine">按考号匹配两院普通考生的复试名单和拟录公示。<template v-for="id in ['m-pku-mech','m-pku-amr']" :key="id">　{{byId(id).dept}} <a v-for="[label,url] in byId(id).history[0].links.slice(1)" :href="url" :key="url" target="_blank" rel="noopener"> {{label}} ↗ </a></template></p>
  <div class="moreSchools">
    <h3>按学校找表里没列出的方向</h3>
    <p class="sourceLine">点开校名看其余项目。每行是一项报考选择，可能包含多个方向。同一组共享的名额只算一次。</p>
    <details v-for="group in rest" :key="group.school">
      <summary>{{group.school}}　另有 {{group.items.length}} 项</summary>
      <div v-for="p in group.items" class="otherChoice" :key="p.id">
        <a :href="'#/project/'+p.id">{{p.dept}} · {{p.name}}</a>
        <small>{{p.code}} · {{degree(p)}}　{{exam(p)}} {{p.subject}}　{{scopeLabel(p)}} {{plan(p)}}</small>
      </div>
    </details>
  </div>
  <h3>同样想做汽车，报考时到底选什么？</h3>
  <p><strong>浙大工程师学院先报领域，复试再填项目。</strong>“汽车工程及其智能化”是培养项目，可以从下面四个领域申请。以动力工程为例，全领域统考计划 24 人，汽车项目列的 6 人是项目总计划。两份计划没有公布交集，不能据此得出汽车项目的统考名额。</p>
  <table class="ieeChoices autoPaths" aria-label="浙大工程师学院汽车项目领域与名额范围">
    <thead><tr><th>2027 年报考领域</th><th>专业课</th><th>领域统考</th><th>汽车项目总计划</th></tr></thead>
    <tbody><tr v-for="[id,name,n] in [['c-zju-pi-ee','新一代电子信息技术',6],['c-zju-pi-opt','光电信息工程',2],['m-zju-pi-electric','电气工程',6],['m-zju-pi','动力工程',6]]" :key="id">
    <th><a :href="'#/project/'+id">{{name}}</a></th><td>{{byId(id).exam}}</td><td>{{byId(id).quota}} 人</td><td>{{n}} 人</td></tr></tbody>
  </table>
  <p class="sourceLine"><a href="https://pi.zju.edu.cn/2026/1008/c67821a3211889/page.htm" target="_blank" rel="noopener">工程师学院统考简章 ↗</a>　<a href="https://pi.zju.edu.cn/68142/list.htm" target="_blank" rel="noopener">汽车项目招生计划 ↗</a>　新一代电子信息技术按 51 方向列出。</p>
  <p><strong>上交智能感知工程要按专业课选方向。</strong><a href="#/project/m-sjtu-sense">08 自控 817</a>、<a href="#/project/m-sjtu-signal">09 信号 819</a>、<a href="#/project/m-sjtu-mat">10 材料 827</a> 合计 24 人。中电科 11、12 共 20 人，苏州 13、14 共 6 人，贵州 15 计划 7 人，卫星工程研究所 16 计划 1 人。这些都与考 816 的控制工程分开。<a href="https://sais.sjtu.edu.cn/yjs_zsgz/1896.html" target="_blank" rel="noopener">学院计划 ↗</a></p>
  <h3>同考国科大 857，三个控制专硕怎么比？</h3>
  <p><strong>想用控制工程做汽车项目，我会先联系深圳先进院的先进集成技术研究所（集成所）。</strong>把自己的巡航仿真或控制实验发给老师，问清这届硕士能否参与实车或机器人测试。北京空间应用中心、上海微小卫星创新院的控制工程专硕同样考英二、数二、857，愿意做航天课题再考虑。</p>
  <p>看 2026 年普通一志愿样本。深圳先进院拟录 12 人，初试中位 386 分。北京空间应用中心拟录 4 人，中位 403.5 分。上海微小卫星创新院按原报控制专业匹配到 5 人，中位 353 分，公示未标最终专业。样本很小，建议先选能接受的课题，再看名额。</p>
  <p class="sourceLine">深圳先进院控制工程 2024 年分所划线，考试科目也有变化。普通一志愿拟录人数与初试中位分分别为 <a href="https://www.siat.ac.cn/jyjx/zsxx/sszs/202412/P020241214621351094167.pdf" target="_blank" rel="noopener">2024 年 11 人、324 分 ↗</a>，<a href="https://www.siat.ac.cn/jyjx/zsxx/sszs/202503/P020250403342117388883.pdf" target="_blank" rel="noopener">2025 年 9 人、376 分 ↗</a>，<a href="https://www.siat.ac.cn/jyjx/zsxx/sszs/202604/P020260403588888027914.pdf" target="_blank" rel="noopener">2026 年 12 人、386 分 ↗</a>。2027 年推免后计划 6 人，不宜沿用上年人数。</p>
</section>
</template>

<style>
#note-schools .moreSchools details{border-bottom:1px solid var(--line);padding:9px 0}
#note-schools .moreSchools summary{cursor:pointer;font-weight:600;color:var(--blue);font-size:15px}
#note-schools .otherChoice{margin:10px 0 6px 18px;font-size:14px;line-height:1.6;break-inside:avoid}
#note-schools .otherChoice small{margin-top:2px}
#note-schools .moreSchools details[open]{break-inside:auto}
#note-schools .schoolMatrix{break-inside:auto}
.schoolMatrix .schoolField{display:none}
#note-schools .schoolMatrix th,#note-schools .schoolMatrix td{font-size:14px;text-align:left;vertical-align:top;line-height:1.6;padding:12px 6px}
#note-schools .schoolMatrix thead th{font-size:13px}
#note-schools .schoolMatrix th:first-child{width:12%;padding-left:0}
#note-schools .schoolMatrix th:last-child,#note-schools .schoolMatrix td:last-child{width:28%;padding-right:0;font-weight:400}
#note-schools .schoolMatrix td:last-child{color:var(--ink)}
#note-schools .empty{color:var(--muted)}
#note-schools .schoolOption+.schoolOption{margin-top:6px}
#note-schools a{display:inline-block;max-width:100%;border:0;text-wrap:balance}
#note-schools a:hover{text-decoration:underline;text-underline-offset:3px}
#note-schools small{display:block;color:var(--muted);font-size:12px;line-height:1.55;font-weight:400}
#note-schools .schoolMatrix tr{break-inside:avoid}
@media screen and (max-width:760px){
  #note-schools .schoolMatrix table,#note-schools .schoolMatrix tbody,#note-schools .schoolMatrix tr{display:block}
  #note-schools .schoolMatrix thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  #note-schools .schoolMatrix tr{padding:14px 0;border-bottom:1px solid var(--line)}
  #note-schools .schoolMatrix th[scope="row"],#note-schools .schoolMatrix td,#note-schools .schoolMatrix td:last-child{width:auto;padding:0;border:0}
  #note-schools .schoolMatrix th[scope="row"]{display:flex;gap:10px;align-items:baseline;font-size:16px}
  #note-schools .schoolMatrix td:not(:last-child){display:grid;grid-template-columns:8em minmax(0,1fr);gap:9px;margin-top:7px}
  #note-schools .schoolMatrix td.empty:not(:last-child){display:none}
  #note-schools .schoolField{display:block;color:var(--muted);font-size:13px}
  #note-schools .schoolMatrix td:last-child{display:block;margin-top:8px}
  #note-schools .schoolOption{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:0 7px}
  #note-schools .schoolOption small{min-width:0;white-space:normal;overflow-wrap:anywhere}
}
@media screen and (max-width:540px){
  #note-schools .schoolOption{display:block}
  #note-schools .schoolOption+.schoolOption{margin-top:4px}
}
@media print{
  #note-schools .schoolMatrix th,#note-schools .schoolMatrix td,#note-schools .schoolMatrix thead th{font-size:9pt;padding:6pt 3pt}
  #note-schools small{font-size:8pt}
}
#note-schools .ieeChoices th,#note-schools .ieeChoices td{vertical-align:middle;text-align:right}
#note-schools .ieeChoices th:first-child{width:33%;text-align:left}
#note-schools .ieeChoices th:last-child{width:26%}
@media screen and (max-width:600px){
 #note-schools .ieeChoices th,#note-schools .ieeChoices td{font-size:12px;padding:8px 2px}
 #note-schools .ieeChoices th:first-child{width:31%}
 #note-schools .ieeChoices th:nth-child(2){width:22%}
 #note-schools .ieeChoices th:last-child{width:29%}
 #note-schools .ieeChoices small{font-size:11px}
}
</style>
