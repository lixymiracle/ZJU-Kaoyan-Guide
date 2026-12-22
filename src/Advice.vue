<script setup>
import {ref,onMounted,onUnmounted,nextTick} from 'vue'
import {ArrowUpRight,BookOpen,Printer,FileDown,ChevronDown} from 'lucide-vue-next'
import {byId,year,years,blank,jobs,chapters} from './base'
import placement from '../data/placement.json'
import TopHistory from './TopHistory.vue'
import TopTen from './TopTen.vue'
import Focus from './Focus.vue'
import Difficulty from './Difficulty.vue'
import Sjtu from './Sjtu.vue'
import Schools from './Schools.vue'
import Industry from './Industry.vue'

const topic=key=>chapters.flatMap(ch=>ch.topics||[]).find(t=>t.key===key)
const props=defineProps({path:String})
const sections=[
 ['start','我的建议'],
 ['top10','院校与专业 Top 10'],
 ['llm','大模型时代如何选专业'],
 ['goals','按就业目标选校'],
 ['difficulty','报考难度与分档'],
 ['soft','浙大软院与北大软微'],
 ['chips','跨考芯片与就业'],
 ['scores','三年成绩与目标分'],
 ['risks','名额和复试线的风险'],
 ['schools','清北华五与中科院'],
 ['industry','六所行业备选高校'],
 ['mechanical','机械与智能制造'],
 ['control','控制与自动化'],
 ['computing','计算机与电子信息'],
 ['exam','专业课与时间成本'],
 ['career','薪资、国企与考公'],
 ['python','Python 与 AI 陪练'],
 ['plan','接下来怎么准备']
]
const numbered=sections.filter(([key])=>key!=='llm')
const sectionLabel=key=>key==='llm'?'AI':key==='start'?'—':String(numbered.findIndex(([k])=>k===key)).padStart(2,'0')
const active=ref('start'), list=ref(null)
const controls=[['m-ustc-iat','中科大先研院'],['m-ustc-ist','中科大信息学院'],['m-zju-c','浙大控制学院'],['m-nju','南大控制工程']].map(([id,label])=>({p:byId(id),label}))
const dest=placement.find(r=>r.year===2026)
const total=dest.dest.reduce((a,b)=>a+b,0)
const destinations=['校本部','临港班','转入 02 基地','未拟录取']
const hours=[['浙大 833 传热学',220,300],['上交 813 或复旦 803',280,380],['上交 816 自控',300,440],['浙大、中科大 845',340,460],['北大软微 803',280,420],['浙大 842',400,550],['上交 874',500,700],['其他信号与电子类',360,540],['计算机 408',500,700]]
const matches=['计算机技术','机械工程','控制工程'].map(n=>jobs.find(j=>j.name===n))
function follow(){
 let id='start'
 for(const [key] of sections){
   const el=document.getElementById('note-'+key)
   if(el&&el.getBoundingClientRect().top<=128)id=key
 }
 if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-5)id='plan'
 active.value=id
}
function showPart(key){
 if(list.value)list.value.open=false
 if(props.path===key)nextTick(()=>document.getElementById('note-'+key)?.scrollIntoView())
 if(key==='start')window.scrollTo(0,0)
}
function printNote(){window.print()}
onMounted(()=>{follow();window.addEventListener('scroll',follow,{passive:true})})
onUnmounted(()=>window.removeEventListener('scroll',follow))
</script>

<template>
<div class="adviceLayout">
<aside class="noteRail" aria-label="本文目录">
  <h2>本文目录</h2>
  <a v-for="[k,name] in sections" :key="k" :href="'#/home/'+k" :class="{current:active===k}" :aria-current="active===k?'location':undefined" @click="showPart(k)"><span>{{sectionLabel(k)}}</span>{{name}}</a>
  <div class="noteLinks">
    <a href="./advice.html" download="给浙大车辆同学的考研建议.html"><FileDown/>保存转发版网页</a>
    <a href="#/report/01"><BookOpen/>阅读十章长文</a>
    <a href="./downloads/guide.pdf" download><FileDown/>完整报告 PDF</a>
    <button @click="printNote"><Printer/>打印这篇建议</button>
  </div>
</aside>
<article class="letter" id="note-start">
<div class="dateline"><span>2028 年入学 · 统考</span><i></i><time datetime="2026-12-22">2026 年 12 月 22 日更新</time>
<details ref="list" class="shortList"><summary>目录 <ChevronDown :size="14"/></summary>
<div><a v-for="[k,name] in sections" :href="'#/home/'+k" @click="showPart(k)">{{sectionLabel(k)}}　{{name}}</a><button @click="list.open=false;printNote()">打印这篇建议</button></div></details></div>
<h1>给浙大车辆同学的考研建议</h1>
<div class="opening">
<p><strong>我建议你先试试控制方向，再拿上交机械做比较。</strong>还没认定某个行业，希望硕士毕业后直接工作，可以先看中科大先研院控制、上交机械 01 和中科大信息学院控制。三项都能用到车辆本科基础，也可以避开传热学。</p>
<p><strong>想保留银行总行和央企总部的机会，先看岗位要求。</strong>想开发车载软件或银行系统，先比较<a href="#/home/zjusoft">浙大软院软件工程</a>和北大软微软件与 AI。喜欢分析企业、评估风险再看金融科技。央企技术管理有时看重本硕专业的关联。</p>
<p><strong>想做车规芯片，先分清要用芯片还是设计芯片。</strong>车载控制器开发可以从车辆和控制切入。要设计数字电路，得在找实习前拿出自己写过、验证过的硬件模块。</p>
</div>

<div class="sourceLine quickNote"><a href="#/home/top10">Top 10 ↓</a>　<a href="#/home/llm">大模型时代如何选专业 ↓</a>　<a href="#/home/goals">就业目标 ↓</a>　<a href="#/home/difficulty">难度评级 ↓</a>　<a href="#/home/zjusoft">浙大软院 ↓</a>　<a href="#/home/pkusoft">北大软微 ↓</a>　<a href="#/home/chips">跨考芯片 ↓</a>　<a href="#/home/scores">历年成绩 ↓</a>　<a href="#/home/risks">报考风险 ↓</a>　<a href="#/home/schools">高校与院所 ↓</a>　<a href="#/home/industry">行业备选 ↓</a>　<a href="#/python">Python 试学 →</a>　<a href="#/ai">AI 学习助手 →</a></div>
<TopTen/>
<Difficulty/>
<Focus/>

<TopHistory/>
<section id="note-risks" class="focusTopic">
<h2><span>07</span>{{topic('risks').title}}</h2>
<div v-html="topic('risks').html"></div>
<Sjtu/>
</section>
<Schools/>
<Industry/>

<section id="note-mechanical">
<h2><span>10</span>机械与智能制造，怎么选学校和课题？</h2>
<p><strong>先比较第 2 名上交机械 01 和第 7 名浙大机械 00。</strong>如果你喜欢机构与传动设计，想做机器人关节、精密平台和自动化设备，这两个方向都能用上本科课程设计。先各做一份 813 和 832 的限时题，比较画图与计算丢分。</p>
<h3>上交机械 01，能否接受临港班？</h3>
<p><strong>只看总名额，我不会把上交当保底。</strong>2026 年报考上交机械 01 的普通考生中，{{total}} 人进入复试，最终 {{dest.all[0]}} 人留在 01。如果不能接受临港班，你真正关心的是其中的 {{dest.main[0]}} 人。</p>
<figure class="placementFig">
<figcaption>上交机械 01 的 {{total}} 位入围考生，最后去了哪里？</figcaption>
<div class="outcomeBar" aria-hidden="true"><i v-for="v in dest.dest" :style="{flex:v}"></i></div>
<div class="outcomeKey"><div v-for="(v,i) in dest.dest"><i></i>{{destinations[i]}} <b>{{v}} 人</b></div></div>
<p class="sourceLine">普通统考样本，按拟录去向统计。<a :href="year(byId('m-sjtu-m'),2026).link" target="_blank" rel="noopener">学院复试结果 ↗</a></p>
</figure>
<p>2027 年上交机动学院机械专硕（085500）的 <strong>88 人是全专业合计</strong>。目录里有 01 校本部与临港班、<a href="#/project/m-sjtu-m-base">02 联培基地</a>和 03 工业工程与管理。前两项考 813，03 考 801。另有<a href="#/project/m-sjtu-me-ac">机械工程学硕 01</a>也考 813，统考计划 15 人，单独报名。</p>
<p>2026 年两组拟录学生的初试中位分，校本部是 <strong>{{dest.main[3]}} 分</strong>，临港班是 <strong>{{dest.port[3]}} 分</strong>。按 2027 年目录，报名时两者都选 01。中位分不能当分班线，复试表现和个人意愿也会影响去向。若只想留本部，报名前就要问清当年分班规则、导师选择和后续住宿。</p>
<h3>浙大机械 00，怎样确认能做机器人或装备？</h3>
<p><a href="#/project/m-zju-me">浙大机械</a>的 106 人是 2027 年目录转录中机械工程、智能制造技术、机器人工程三个领域合计。想做机器人，先看目标组近两年硕士课题，核实方向分配、能动手的设备和企业项目。想做晶圆量测，再比较第 10 名<a href="#/project/c-zju-ic-02">浙大集电先进制造</a>，确认导师做装备还是器件。</p>
<p>如果更擅长机械设计，可以比较<a href="#/project/m-ustc-me">中科大机械 821</a>。若已有控制基础、想做运动控制，<a href="#/project/m-thu-sz">清华深圳机械 01</a>考 822。浙大车辆所对应的能源动力 01 考传热学，按本案例偏好只作备查。</p>
<p class="sourceLine"><a href="#/report/04">第 4 章　校本部、临港班和联培基地的培养差别 <ArrowUpRight/></a></p>
</section>

<section id="note-control">
<h2><span>11</span>控制与自动化，怎么选学校？</h2>
<p><strong>我会先比较中科大的两个学院。</strong>两边同考英一、数一和中科大 845，初试能用同一套资料准备。2026 年先研院的复试线低 29 分，2024 年却是信息学院低 15 分。把这两年放在一起看，我更愿意根据复试怎么考、自己擅长什么来选。</p>
<figure class="controlsFig">
<figcaption>Top 10 里的四个控制项目，哪两项可以同卷备考？</figcaption>
<table>
<thead><tr><th>报考项目</th><th v-for="y in years">{{y}}<small>复试线</small></th><th>2026<small>人数¹</small></th></tr></thead>
<tbody><tr v-for="{p,label} in controls"><th><a :href="'#/project/'+p.id">{{label}}</a><small>{{p.exam}} · 英{{p.en===1?'一':'二'}}数{{p.math===1?'一':'二'}}</small></th><td v-for="y in years">{{blank(year(p,y).line)}}</td><td>{{blank(year(p,2026).count)}}</td></tr></tbody>
</table>
<p class="sourceLine">¹ 按入学年统计。人数以拟录公示为主。先研院为建议录取，浙大为第三方一志愿统计，专项剔除情况未核实。横线表示拟录人数待核。南大 2024、2025 年为原学院。</p>
</figure>
<p><strong>数学和 C 语言是强项，先看信息学院。</strong>按现有规则，入围后折算初试成绩只计数学和专业课，复试有 50 分上机。若英语更好、擅长讲工程项目，可以先看先研院，英语计入折算分。选先研院前，记得核实研二的实践地点和研发任务。</p>
<p><strong>有明确的目标课题组，再把浙大排到前面。</strong>本校的便利在于你可以先去听组会，问在读同学能不能自己做控制器、上台架验证。浙大与中科大的专业课都叫 845，两校各自命题，浙大还得专门留时间练离散和非线性系统。</p>
<p>倾向英二、数二，看看苏州的<strong>南大控制工程</strong>。想做伺服系统、机器人机构或制造装备，看看<strong>清华深圳智能制造</strong>。清深机械 01 和电子信息 08 都有智能制造，均考 822，毕业专业不同。以后想考公，这个区别要提前考虑。</p>
</section>


<section id="note-computing" class="focusTopic">
<h2><span>12</span>{{topic('computing').title}}</h2>
<div v-html="topic('computing').html"></div>
<p class="sourceLine"><a href="#/home/zjusoft">浙大软院复试与成绩 ↑</a><a href="#/project/c-pku-ss-se">北大软微 01 ↗</a><a href="#/project/c-pku-ss-ai">北大软微 02 ↗</a><a href="#/project/c-zju-cs">浙大计算机 ↗</a><a href="#/project/c-ustc-cs">中科大计算机 ↗</a><a href="#/project/c-zju-ee">浙大信电 ↗</a></p>
</section>

<section id="note-exam">
<h2><span>13</span>哪门专业课值得你花一年准备？</h2>
<p>我会先看大三下每周能留出多少整块时间。假设有 40 个有效复习周，每周给专业课 10 小时，一共是 <strong>400 小时</strong>。按车辆本科起点估算，这个预算能覆盖上交 813 的两门课。换成 408，按下限算还差约 100 小时。</p>
<figure class="hoursFig">
<figcaption>专业课备考时间估算 <small>单位为小时</small></figcaption>
<div class="timeRows">
<div class="timeRow" v-for="[name,lo,hi] in hours">
  <span>{{name}}</span><div><i :style="{left:lo/7+'%',width:(hi-lo)/7+'%'}"></i></div><b>{{lo}}–{{hi}}</b>
</div>
<div class="timeRow budget"><span></span><div><span>400 小时</span></div></div>
</div>
<p class="sourceLine">按单独准备一门专业课估算，未计入公共课和复试。橙线为每周 10 小时的预算。实际用时取决于基础，建议试做两周后再调整。</p>
</figure>
<p><strong>想少补新课，先从做过的作业判断。</strong>熟悉轮系和轴系校核，试上交 813。想走电路方向，北大软微 803 与浙大 842 可以先共学数字电路。上交 813 和复旦机械 803 可以共学机构与零件基础，但现行考纲还需核实，且复旦配英二数二，上交配英一数一。北大软微 831 考经济学综合，初试配英一数二。</p>
<p><strong>想转计算机，先写一个行车日志程序。</strong>让它读入轮速、标出丢帧、处理乱序时间戳。做完还愿意追查错误和优化速度，就值得继续补 408 的数据结构、计算机组成原理、操作系统和网络。若你更好奇传感器噪声从哪来，可以试学信号与系统，再看电子通信和智能感知。</p>
<p class="sourceLine"><a href="#/report/02">本科课程对照 <ArrowUpRight/></a>　<a href="#/report/06">大纲、参考书与换校时间 <ArrowUpRight/></a>　<a href="./downloads/practice.pdf" download>下载三门课试做题 ↓</a></p>
</section>

<section id="note-career">
<h2><span>14</span>考虑薪资、银行、国央企或考公，该怎么选？</h2>
<h3>只为涨薪，我不会急着跨考。</h3>
<p>看同一家企业。<a href="https://career.sustech.edu.cn/detail/online?id=3604808" target="_blank" rel="noopener">明锐理想 2027 届校招</a>列出的硕士年薪，机械岗为 26–35 万元，电气岗为 28–35 万元，图像算法岗为 32–35 万元。三段报价在 32–35 万元之间有交集。工作城市也有差异，单家企业的报价推不出某个专业的平均起薪。</p>
<p>拿到两个具体机会再细算。分别写下固定月薪、保证发薪月数、浮动奖金和常驻城市。把没把握拿到的奖金先放一边，再看每年实际能存下多少钱。</p>
<h3>银行总行和央企总部看重什么？</h3>
<p><a href="https://pic.bankofchina.com/bocappd/appform/202609/P020260903517985334320.pdf" target="_blank" rel="noopener">中国银行 2027 年总行管培岗位</a>中，信息科技方向列出软件、计算机、人工智能等专业。业务发展、金融市场、风险合规也接受相关工学背景。总行部门和直属机构分开招聘。</p>
<p><a href="https://zhaopin.chnenergy.com.cn/annc/showgg?id=af8fff3a-8fcf-466e-a1dc-813fecfa6267" target="_blank" rel="noopener">国家能源集团 2027 年总部管培计划</a>要求本硕专业有一定相关性。经过三年培养，考核优秀并符合条件者才进入总部。若想做汽车或装备技术管理，保留机械、控制的专业积累也有价值。</p>
<h3>想进国央企做研发，我会先看导师的项目。</h3>
<p>汽车集团的测试、标定和底盘验证能用上车辆基础，装备企业的伺服、调试和产线改造则更贴近控制与机械。找在读学生问两件事就很有用。上一届硕士独立测过什么指标？毕业签约在哪个单位，是常驻研发还是长期到现场出差？</p>
<h3>如果考公优先，先挑一批自己真愿意去的岗位。</h3>
<p>用 2027 年杭州省考职位表分别匹配硕士毕业专业。计算机技术比控制工程多匹配 <strong>{{matches[0].people-matches[2].people}} 个计划名额</strong>。但只看综合管理，差距就缩到 <strong>{{matches[0].management-matches[2].management}} 个</strong>。机械工程与控制工程在这一类只差 1 个。</p>
<figure class="jobsFig">
<figcaption>2027 年杭州省考，面向当届应届硕士及以上的样本</figcaption>
<table><thead><tr><th>硕士专业</th><th>匹配职位</th><th>计划人数</th><th>其中综合管理</th></tr></thead>
<tbody><tr v-for="j in matches"><th>{{j.name}}</th><td>{{j.positions}} 个</td><td>{{j.people}} 人</td><td>{{j.management}} 人</td></tr></tbody></table>
<p class="sourceLine">据<a href="https://www.hzdj.gov.cn/folder5005/2026-11-05/T7ibplfblp8gbVWH.html" target="_blank" rel="noopener">杭州职位表 ↗</a>按专业名和所属类别匹配。职位可接受多个专业，名额有重合，尚未筛个人条件，不能换算成录取率。报考资格以毕业证上的专业名称和招录单位审核为准。</p>
</figure>
<p>如果你的目标很明确，比如只想留杭州做产业管理，我建议把能接受的岗位逐条列出来。先问学院，毕业证上会写“电子信息”还是“控制工程”，再核对岗位要求。也把本科应届能报的岗位看一遍，再决定是否值得为此多读几年。</p>
<p class="sourceLine"><a href="#/report/07">第 7 章　招聘与薪资样本 <ArrowUpRight/></a>　<a href="#/report/08">第 8 章　公务员、选调与国央企 <ArrowUpRight/></a></p>
</section>

<section id="note-python">
<h2><span>15</span>用 Python 试方向，用 AI 陪练复盘</h2>
<p>零基础先做车辆行驶日志。想在机械和控制之间选一个，就各用一小时试试机械臂和上坡巡航，看看自己更愿意继续改杆长，还是调车速。</p>
<div class="pyEntry"><a href="#/python">进入 Python 试学 →</a><a href="#/python/routes">查看 Top 10 学习路线</a><a href="./downloads/python-starter.zip" download="python-starter.zip">下载练习包 ↓</a></div>
<div id="note-ai" class="aiEntry"><a href="#/ai">AI 学习助手 · 考研陪练 →</a>　带上你的时间表或一道错题，试着排下周计划、找出第一处错误。</div>
</section>

<section id="note-plan">
<h2><span>16</span>如果是我，接下来会这样安排</h2>
<dl class="nextMonths">
<dt>大三寒假</dt><dd><strong>拿四周试两个方向。</strong>零基础可以照<a href="#/python/weeks">Python 四周计划</a>选做。已经会编程，就用同一段车速数据做坡道巡航仿真和日志分析，每周合计留 8–12 小时。两种安排选其一。</dd>
<dt>2027 年 3 月</dt><dd><strong>选一门主攻的专业课。</strong>看哪一项能脱离答案独立做，又愿意花时间改进。到 6 月底，留下两三个培养地点和课题都能接受的项目。</dd>
<dt>7 至 8 月</dt><dd><strong>7 月底前定下公共课和主要专业卷。</strong>两校 845 分开练，跨考软件、芯片或金融科技的同学应在春季选好专业课。8 月做两轮限时整卷。若在上交 813 和复旦 803 间犹豫，最迟 8 月底完成取舍。</dd>
<dt>秋季报名前</dt><dd><strong>用 2028 年入学招生目录再核一次。</strong>查普通统考名额、专业代码、复试方式、联培地点和费用。文中采用的 2027 年计划只能帮助初选。</dd>
</dl>
<p class="lastWord">这周就能做的第一件事，是找一道本科自动控制的旧题，不看答案重做一遍。做完问问自己，如果明天再拿出一个下午，你想继续调这套控制器，还是更想弄明白车上的另一个问题？这个答案会比再看一张排名表更有用。</p>
<p class="sourceLine"><a href="#/report/09">五种目标下的选校清单 <ArrowUpRight/></a>　<a href="#/report/10">逐月备考安排 <ArrowUpRight/></a>　<a href="./downloads/planner.xlsx" download>下载计划表 ↓</a></p>
</section>
<div class="noteEnd">本文面向浙大 2024 级车辆工程本科生，按全日制统考、2028 年入学、硕士毕业后就业考虑。预计于 2027 年底初试，具体时间以当年公告为准。没有预设个人成绩。历史数据以入学年为准，来源和统计范围见各章。<a href="#/files">资料与出处</a>　<a class="shortDownload" href="./advice.html" download="给浙大车辆同学的考研建议.html">保存转发版网页 ↓</a></div>
</article>
</div>
</template>
