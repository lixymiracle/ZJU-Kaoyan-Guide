<script setup>
import {ref,onMounted,onUnmounted,nextTick} from 'vue'
import {ArrowUpRight,BookOpen,Printer,FileDown,ChevronDown} from 'lucide-vue-next'
import {degree} from './degrees'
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
const hours=[
 ['中科大 845',340,460],['上交 813 / 复旦机械 803',280,380],['计算机 408',500,700],
 ['浙大 845',340,460],['南大 865',340,460],['浙大 842',400,550],
 ['上交 816 / 清深 822',300,440],['北大软微 803',280,420],['其他信号与电子类',360,540],
 ['上交 874',500,700],['浙大 833 传热学',220,300]
]
const matches=jobs.filter(j=>['计算机技术','机械工程','电子信息','软件工程','机械','控制工程'].includes(j.name))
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
<div class="dateline"><span>2028 年入学 · 统考</span><i></i><time datetime="2026-12-23">2026 年 12 月 23 日更新</time>
<details ref="list" class="shortList"><summary>目录 <ChevronDown :size="14"/></summary>
<div><a v-for="[k,name] in sections" :href="'#/home/'+k" @click="showPart(k)">{{sectionLabel(k)}}　{{name}}</a><button @click="list.open=false;printNote()">打印这篇建议</button></div></details></div>
<h1>给浙大车辆同学的考研建议</h1>
<div class="opening">
<p><strong>我建议你先试试控制方向，再拿上交机械做比较。</strong>愿意反复调试巡航控制器，先看中科大两院控制和浙大控制。更喜欢改机构、画图纸，先看上交机械 01。这些项目都能用上车辆本科基础，也都能避开传热学。</p>
<p><strong>想保留银行总行和央企总部的机会，先看岗位要求。</strong>想开发车载软件或银行系统，先比较<a href="#/home/zjusoft">浙大软院软件工程</a>和北大软微软件与 AI。喜欢分析企业、评估风险再看金融科技。央企技术管理有时看重本硕专业的关联。</p>
<p><strong>想做车规芯片，先分清要用芯片还是设计芯片。</strong>车载控制器开发可以从车辆和控制切入。想设计或验证数字电路，先看<a href="#/home/pkusoft">第 7 名北大软微 03 集成电路工程</a>。找实习前要能独立实现一个硬件模块，并讲清验证过程。</p>
</div>

<p class="sourceLine"><strong>目标是 2028 年入学，预计 2027 年底初试。</strong><a href="https://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202609/t20260924_1451846.html" target="_blank" rel="noopener">2027 年研考初试</a>已于 2026 年 12 月 19–20 日举行。近三年成绩取 2024–2026 年入学的考生。2027 年的计划可用来初选，2028 年的名额和考试日期以当届公告为准。</p>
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
<p><strong>先比较第 2 名上交机械 01 和第 8 名浙大机械 00。</strong>如果你喜欢机构与传动设计，想做机器人关节、精密平台和自动化设备，这两个方向都能用上本科课程设计。先各做一份 813 和 832 的限时题，比较画图与计算丢分。</p>
<h3>上交机械 01，能否接受临港班？</h3>
<p><strong>只看总名额，我不会把上交当保底。</strong>2026 年报考上交机械 01 的普通考生中，{{total}} 人进入复试，最终 {{dest.all[0]}} 人留在 01。如果不能接受临港班，你真正关心的是其中的 {{dest.main[0]}} 人。</p>
<figure class="placementFig">
<figcaption>上交机械 01 的 {{total}} 位入围考生，最后去了哪里？</figcaption>
<div class="outcomeBar" aria-hidden="true"><i v-for="v in dest.dest" :style="{flex:v}"></i></div>
<div class="outcomeKey"><div v-for="(v,i) in dest.dest"><i></i>{{destinations[i]}} <b>{{v}} 人</b></div></div>
<p class="sourceLine">普通统考样本，按拟录去向统计。<a :href="year(byId('m-sjtu-m'),2026).link" target="_blank" rel="noopener">学院复试结果 ↗</a></p>
</figure>
<p><strong>能用 88 减去 43，算出校本部招多少人吗？</strong>上交<a href="https://yzb.sjtu.edu.cn/post/3808" target="_blank" rel="noopener">2027 年机械专硕统考计划</a>中的 88 人覆盖 01 校本部与临港班、<a href="#/project/m-sjtu-m-base">02 联培基地</a>和 03 工业工程与管理。<a href="https://yzb.sjtu.edu.cn/storage/gs/web/yzbcn/article/2026/10/b8684f617e98b4c7ef03514794df70b6.pdf#page=1" target="_blank" rel="noopener">临港基地计划</a>的 43 人则跨机械 01、能源动力 01 和 03。两个数的统计范围不同，不能相减。</p>
<p><strong>按 2027 年目录，报校本部或临港班都选机械 01。</strong>01、02 考 813，03 考 801。另有<a href="#/project/m-sjtu-me-ac">机械工程学硕 01</a>也考 813，统考计划 15 人，单独报名。<a href="https://me.sjtu.edu.cn/YanJS/mainnotice/7636.html" target="_blank" rel="noopener">2026 年复试</a>后，本部和临港两组拟录初试中位数分别为 {{dest.main[3]}}、{{dest.port[3]}} 分。分配还看志愿和综合成绩，不能把中位数当分班线。</p>
<p>临港班学制 2.5 年，第一学年在交大校内学习，之后到基地，由校内和行业导师共同指导。基地食宿费用自理，津贴含食宿补贴，毕业证和学位证与校本部同专业一致。只接受校本部的同学，报考前务必核实当年的分班办法。</p>
<h3>浙大机械 00，怎样确认能做机器人或装备？</h3>
<p><a href="#/project/m-zju-me">浙大机械</a>按类别招生。据<a href="https://yz.chsi.com.cn/zxdy/forum--type-sch,forumid-451298,method-listDefault,year-2014,start-240.dhtml" target="_blank" rel="noopener">学院答疑</a>和<a href="https://sc.100xuexi.com/WebSpecF/EnrolDetail.aspx?id=245545" target="_blank" rel="noopener">2027 年目录转录</a>，106 人是机械工程、智能制造技术、机器人工程三领域合计。想做机器人，先看目标组近两年硕士课题，核实方向分配、能动手的设备和企业项目。想做晶圆量测，再比较第 10 名<a href="#/project/c-zju-ic-02">浙大集电先进制造</a>，确认导师做装备还是器件。</p>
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
<tbody><tr v-for="{p,label} in controls"><th><a :href="'#/project/'+p.id">{{label}}</a><small>{{p.code}} · {{degree(p)}}</small><small>{{p.exam}} · 英{{p.en===1?'一':'二'}}数{{p.math===1?'一':'二'}}</small></th><td v-for="y in years">{{blank(year(p,y).line)}}</td><td>{{blank(year(p,2026).count)}}</td></tr></tbody>
</table>
<p class="sourceLine">¹ 按入学年统计。人数以拟录公示为主。先研院为建议录取，浙大为第三方一志愿统计，专项剔除情况未核实。横线表示拟录人数待核。南大 2024、2025 年为原学院。</p>
</figure>
<p><strong>中科大信息学院的上机到底占多少？</strong>按<a href="#/project/m-ustc-ist">2027 年信息学院方案</a>，C 语言上机 50 分、面试 150 分，复试占总评一半。上机折合总评的 <strong>12.5%</strong>，少拿 10 分，百分制总评就少 2.5 分。初试达到各项门槛后，折算只计数学和专业课。<a href="#/project/m-ustc-iat">先研院</a>还计入英语，适合英语较强、能讲清项目的同学。</p>
<p><strong>浙大控制报名时就要选方向。</strong>据<a href="https://yz.chsi.com.cn/zxdy/forum--forumid-451298,method-listDefault,year-2014,start-675.dhtml" target="_blank" rel="noopener">浙大研招答疑</a>和<a href="https://sc.100xuexi.com/WebSpecF/EnrolDetail.aspx?id=245545" target="_blank" rel="noopener">2027 年目录转录</a>，电子信息统一划线、分方向复试。64 人分在 7 个方向里，其中 02 具身智能 19 人，03 智能感知与具身智能系统 9 人。2026 年整体入围排位不能直接套到某个方向。</p>
<p>先问目标组通过哪个方向招生，硕士能否独立调试控制器、上台架做验证。本校方便提前联系团队。浙大与中科大的 845 各自命题，选浙大要专门练离散和非线性系统。</p>
<p>倾向英二、数二，可以看苏州的<strong>南大控制工程</strong>。<a href="https://yzb.nju.edu.cn/_upload/article/files/ca/9c/e07f9a8d44fdbde04eee166daf24/3459d4b1-0014-49b8-8ef6-f0ceef74b9d1.pdf#page=60" target="_blank" rel="noopener">南大 865</a>考经典控制 60%、现代控制 40%，别漏掉状态空间部分。想做伺服系统、机器人机构或制造装备，看看<strong>清华深圳智能制造</strong>。清深机械 01 和电子信息 08 都有智能制造，均考 822，毕业专业不同。以后想考公，这个区别要提前考虑。</p>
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
<p class="sourceLine">按单独准备一门专业课估算，未计入公共课和复试。橙线为每周 10 小时、持续 40 周的预算。同档工时不代表同卷。实际用时取决于基础，建议试做两周后再调整。</p>
</figure>
<p><strong>浙大机械 832 和北大软微 831 怎么估时间？</strong>选一门，按每周 10 小时先试两周。选 832，闭卷做一次机构分析和轴系校核。选 831，试做微观计算和宏观论述。把查书、做题和订正都计时，再按剩余章节排周计划。</p>
<p><strong>想少补新课，先从做过的作业判断。</strong>熟悉轮系和轴系校核，试上交 813。想走电路方向，北大软微 803 与浙大 842 可以先共学数字电路。上交 813 和复旦机械 803 可以共学机构与零件基础，但现行考纲还需核实，且复旦配英二数二，上交配英一数一。北大软微 831 考经济学综合，初试配英一数二。</p>
<p><strong>想转计算机，先写一个行车日志程序。</strong>让它读入轮速、标出丢帧、处理乱序时间戳。做完还愿意追查错误和优化速度，就值得继续补 408 的数据结构、计算机组成原理、操作系统和网络。若你更好奇传感器噪声从哪来，可以试学信号与系统，再看电子通信和智能感知。</p>
<p class="sourceLine"><a href="#/report/02">本科课程对照 <ArrowUpRight/></a>　<a href="#/report/06">大纲、参考书与换校时间 <ArrowUpRight/></a>　<a href="./downloads/practice.pdf" download>下载 833、845、813 试做题 ↓</a></p>
</section>

<section id="note-career">
<h2><span>14</span>考虑薪资、银行、国央企或考公，该怎么选？</h2>
<h3>只为涨薪，我不会急着跨考。</h3>
<p><a href="https://career.sustech.edu.cn/detail/online?id=3604808" target="_blank" rel="noopener">明锐理想 2027 届校招</a>列出的年薪中，面向硕士及以上的机械岗为 26–35 万元、电气岗 28–35 万元、图像算法岗 32–35 万元。软件岗为 25–29 万元，包含本科及以上学历。岗位城市和学历门槛不同，这些报价无法推算各专业毕业生的平均起薪。</p>
<p>拿到两个具体机会再细算。分别写下固定月薪、保证发薪月数、浮动奖金和常驻城市。把没把握拿到的奖金先放一边，再看每年实际能存下多少钱。</p>
<h3>银行总行和央企总部看重什么？</h3>
<p><strong>下列两轮秋招报名都已结束，可用来倒推读研期间要准备什么。</strong><a href="https://www.bankofchina.com/aboutboc/bi4/202609/t20260903_25689311.html" target="_blank" rel="noopener">中国银行 2027 年校招</a>将总行部门和直属机构分列。<a href="https://pic.bankofchina.com/bocappd/appform/202609/P020260903517985334320.pdf#page=1" target="_blank" rel="noopener">总行信息科技管培</a>列有软件工程、计算机、人工智能等专业，总行部门还要求六级 425 分及以上或相应英语能力证明。直属信息科技运营中心列有电子信息，软件中心列有自动化。先认准具体部门，再核对专业。</p>
<p><a href="https://zhaopin.chnenergy.com.cn/annc/showgg?id=af8fff3a-8fcf-466e-a1dc-813fecfa6267" target="_blank" rel="noopener">国家能源集团 2027 届总部管培</a>要求本硕专业有一定相关性，技术管理类列举了机械工程、计算机科学与技术、人工智能等。录用后先培养三年，符合条件且考核优秀者才进入总部。</p>
<h3>想进国央企做研发，我会先看导师的项目。</h3>
<p><a href="https://sse.ustc.edu.cn/2026/1012/c27935a755790/page.htm" target="_blank" rel="noopener">中国航发湖南动力机械研究所 2027 届校招</a>明确列出控制工程、控制科学与工程和机械工程。想做伺服、设备调试或底盘验证，选导师时先查团队能提供什么实验条件。找在读学生问两件事就很有用。上一届硕士独立测过什么指标？毕业签约在哪个单位，是常驻研发还是长期到现场出差？</p>
<h3>如果考公优先，先挑一批自己真愿意去的岗位。</h3>
<p><strong>读软件工程方向，考公时能套用计算机技术的岗位数吗？</strong>先确认毕业证上的专业名称。杭州这份样本中，电子信息和软件工程分别匹配 33 和 32 个计划名额，其中综合管理分别有 19 和 5 个。机械与机械工程也要分开查。</p>
<figure class="jobsFig">
<figcaption>2027 年浙江省考杭州职位 · 仅限当届应届、硕士及以上</figcaption>
<table><thead><tr><th>硕士专业</th><th>匹配职位</th><th>计划人数</th><th>其中综合管理</th></tr></thead>
<tbody><tr v-for="j in matches"><th>{{j.name}}</th><td>{{j.positions}} 个</td><td>{{j.people}} 人</td><td>{{j.management}} 人</td></tr></tbody></table>
<p class="sourceLine">从<a href="https://www.hzdj.gov.cn/folder5005/2026-11-05/T7ibplfblp8gbVWH.html" target="_blank" rel="noopener">杭州初始职位表</a>筛出 285 个职位代码、415 个计划名额，再按<a href="https://webs.nuist.edu.cn/_s98/2026/1216/c5510a304799/page.psp" target="_blank" rel="noopener">专业目录（转引，附件 4）</a>匹配。多个专业可对应同一职位，人数不能相加。尚未筛选个人条件，资格以招录单位审核为准。</p>
</figure>
<p>只想留杭州做产业管理，可以先查区县的具体岗位。按<a href="https://www.hzdj.gov.cn/folder5005/2026-11-05/T7ibplfblp8gbVWH.html" target="_blank" rel="noopener">杭州 2027 年考录公告</a>，除专业技术类和特殊职位外，报考市级机关单位要求两年以上基层工作经历。无此经历的应届生要先筛这一条。</p>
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
<dt>冬学期期末</dt><dd>按<a href="https://ugrs.zju.edu.cn/2026/0710/c28218a3187939/page.htm" target="_blank" rel="noopener">浙大校历</a>，2027 年 1 月 6 日起停课考试。期末前以课内复习为主，留一份自己做过的自控作业和一张机构图，寒假用来试方向。</dd>
<dt>1 月 16 日起</dt><dd><strong>拿四周试两个方向。</strong>零基础可以照<a href="#/python/weeks">Python 四周计划</a>选做。已经会编程，就用同一段车速数据做坡道巡航仿真和日志分析，每周合计留 8–12 小时。两种安排选其一。2 月 19 日报到，22 日春学期开课。</dd>
<dt>3 至 6 月</dt><dd><strong>3 月选一门主攻的专业课。</strong>等 2027 年各院复试和拟录取名单公布，再核对同方向人数、复试权重和培养地点。6 月 15 日起学校停课考试，之前把目标缩至两三个项目。</dd>
<dt>7 至 8 月</dt><dd><strong>7 月底前定下公共课和主要专业卷。</strong>两校 845 分开练，跨考软件、芯片或金融科技的同学应在春季选好专业课。8 月做两轮限时整卷。若在上交 813 和复旦 803 间犹豫，最迟 8 月底完成取舍。</dd>
<dt>秋季报名前</dt><dd><strong>用 2028 年入学招生目录再核一次。</strong>查普通统考名额、专业代码、复试方式、联培地点和费用。文中采用的 2027 年计划只能帮助初选。</dd>
</dl>
<p class="lastWord">寒假试完，给自己留一页记录。哪道题能独立做完？哪一次调试让你还想多花一个下午？如果课程和实验排满，每周还剩多少小时？用这三条答案决定春季主攻哪一门。</p>
<p class="sourceLine"><a href="#/report/09">八类目标与五种选校情景 <ArrowUpRight/></a>　<a href="#/report/10">逐月备考安排 <ArrowUpRight/></a>　<a href="./downloads/planner.xlsx" download>下载计划表 ↓</a></p>
</section>
<div class="noteEnd">本文面向浙大 2024 级车辆工程本科生，按全日制统考、2028 年入学、硕士毕业后就业考虑。预计于 2027 年底初试，具体时间以当年公告为准。没有预设个人成绩。历史数据以入学年为准，来源和统计范围见各章。<a href="#/files">资料与出处</a>　<a class="shortDownload" href="./advice.html" download="给浙大车辆同学的考研建议.html">保存转发版网页 ↓</a></div>
</article>
</div>
</template>
