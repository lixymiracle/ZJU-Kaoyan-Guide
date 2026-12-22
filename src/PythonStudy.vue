<script setup>
import study from '../data/python.json'
import picks from '../data/recommendations.json'
import cruise from './cruise.png'
const projects=Object.fromEntries(study.projects.map(p=>[p.key,p]))
const routes=picks.items.map(item=>{
 const [exercise,keys,task]=study.routes[item.id]
 return {item,exercise,projects:keys.map(k=>projects[k]),task}
})
</script>

<template>
<section id="note-python" class="pyStudy">
<h2><span>15</span>{{study.title}}</h2>
<p>{{study.intro}}</p>
<p class="pyDownload"><strong><a :href="'./downloads/'+study.bundle" :download="study.bundle">下载四份原创练习与数据 ↓</a></strong>　ZIP</p>
<p class="sourceLine">{{study.filesNote}} 访问 GitHub 或初次安装依赖需要联网。</p>
<details class="pySetup">
 <summary>第一次用 Python，下载后怎么打开？</summary>
 <p>{{study.setup}}</p>
 <div class="pyCommands"><div v-for="(command,i) in study.commands" :key="command"><small>{{i?'启动 JupyterLab':'安装依赖（整行复制）'}}</small><code>{{command}}</code></div></div>
 <p>{{study.tip}}</p>
 <p class="sourceLine"><a href="https://www.python.org/downloads/" target="_blank" rel="noopener">Python 下载 ↗</a>　<a href="https://jupyter.org/install" target="_blank" rel="noopener">Jupyter 官方安装说明 ↗</a></p>
</details>

<h3>先挑一道自己想解决的问题</h3>
<ol class="pyExercises">
 <li v-for="e in study.exercises" :key="e.file">
  <div><a :href="'./downloads/'+e.file" :download="e.file">{{e.file.slice(0,2)}}　{{e.name}} ↓</a><small>{{e.time}} 分钟 · ipynb</small></div>
  <div>{{e.task}}<small>{{e.check}}</small></div>
 </li>
</ol>
<figure class="pyPlot">
 <figcaption>练习 04　同一辆车上坡，两种控制方法差多少？</figcaption>
 <img :src="cruise" alt="纵向仿真中，P 控制最大掉速约 4.24 km/h，PID 约 2.65 km/h。下图给出两种控制对应的驱动力。"/>
 <p>{{study.plot}}</p>
 <p class="sourceLine">上图为车速，下图为驱动力。橙线代表 P，蓝线代表 PID。数据来自练习的简化模型，参数仅供仿真。</p>
</figure>

<h3>七个 GitHub 项目，从哪一节开始？</h3>
<p class="sourceLine">{{study.notes}} 展开各行看示例、动手任务和易错点。</p>
<div class="pyProjects">
 <details v-for="p in study.projects" :key="p.key" class="pyProject" :data-project-key="p.key">
  <summary>
   <span><b>{{p.name}}</b><small>{{p.language}}</small></span>
   <span>{{p.entry}}</span><span>{{p.level}} 级</span><span>{{p.hours}} 小时</span>
  </summary>
  <div>
   <a :href="p.url" target="_blank" rel="noopener">项目与讲义 ↗</a>　<a :href="p.example" target="_blank" rel="noopener">打开{{p.entry}} ↗</a>
   <p>{{p.path}}</p>
   <p><b>动手试试　</b>{{p.task}}</p>
   <p><b>容易出错的地方　</b>{{p.pitfall}}</p>
  </div>
 </details>
</div>

<h3>Top 10 各自适合怎么学？</h3>
<p class="sourceLine">{{study.routeIntro}}</p>
<ol class="pyRoutes">
 <li v-for="({item,exercise,projects:steps,task},i) in routes" :key="item.id" :data-route-id="item.id">
  <span>{{String(i+1).padStart(2,'0')}}</span>
  <div>
   <template v-if="item.paired"><a :href="'#/project/'+item.id">北大软微软件</a>／<a :href="'#/project/'+item.paired">AI</a></template>
   <a v-else :href="'#/project/'+item.id">{{item.short}}</a>
   <small>练习 {{exercise}}<template v-for="step in steps" :key="step.key"> → <a :href="step.example" target="_blank" rel="noopener">{{step.short}}</a></template></small>
  </div>
  <div>{{task}}</div>
 </li>
</ol>

<h3>大三寒假，四周怎么安排？</h3>
<p>{{study.budget}}</p>
<ol class="pyWeeks">
 <li v-for="([time,name,task],i) in study.weeks" :key="name">
  <div><b>第 {{i+1}} 周</b><small>{{time}} 小时</small></div>
  <div><b>{{name}}</b><br>{{task}}</div>
 </li>
</ol>
<p>最后留下一张图或一组测试结果。不看答案，给同学讲清楚改了哪个参数、结果为什么变、下一步还想验证什么。能独立重做又想继续追问的方向，值得再花时间看专业课和导师课题。</p>
<p class="sourceLine">这些项目用于试学。控制原理、机械设计、408、经济学、数字电路和各校上机考试仍要按目标院校要求准备。</p>
</section>
</template>

<style>
.pyStudy .pyDownload{margin:18px 0 0;color:var(--muted);font-size:15px}
.pyDownload strong{font-size:17px}
.pyStudy details{font-size:15px;line-height:1.72;overflow-wrap:anywhere}
.pyStudy summary{cursor:pointer;color:var(--tone);list-style:none}
.pyStudy summary::-webkit-details-marker{display:none}
.pyStudy summary::before{content:'▸';color:var(--blue);align-self:center}
.pyStudy details[open]>summary::before{content:'▾'}
.pyStudy details[open] summary,.pyStudy summary:hover b,.pyStudy summary:hover{color:var(--blue)}
.pyStudy .pySetup{margin-top:12px;padding:11px 15px;border-left:2px solid var(--blue);background:var(--faint)}
.pyStudy .pySetup summary::before{margin-right:9px}
.pyStudy .pyCommands{display:grid;gap:6px}
.pyCommands code{font-size:13px;overflow-wrap:anywhere;user-select:all}
.pyStudy :is(.pyExercises,.pyRoutes,.pyWeeks),.pyStudy .pyProjects{margin:14px 0 0;padding:0;list-style:none;border-top:1.5px solid var(--rule);font-size:15px;line-height:1.72}
.pyStudy li,.pyProject summary{display:grid;gap:12px;align-items:baseline;padding:13px 0;margin:0;break-inside:avoid}
.pyStudy li,.pyProject{border-bottom:1px solid var(--line)}
.pyExercises li{grid-template-columns:27% 1fr}
.pyRoutes li{grid-template-columns:1.6em 35% 1fr}
.pyRoutes li>span{white-space:nowrap;font:italic 15px Georgia,serif;color:var(--muted)}
.pyWeeks li{grid-template-columns:16% 1fr}
.pyStudy small{display:block;color:var(--muted);font-size:13px;margin-top:3px;line-height:1.6}
.pyStudy li a{font-weight:600;border:0}
.pyStudy li small a{font-weight:400}
.pyStudy li a:hover{text-decoration:underline;text-underline-offset:3px}
.pyStudy .pyPlot img{display:block;width:min(100%,585px);height:auto;margin:14px auto;background:white}
.pyStudy .pyPlot p:not(.sourceLine){font-size:15px;line-height:1.78}
.pyProject summary{grid-template-columns:10px 36% 1fr 3em 6em;align-items:center}
.pyProject summary>span:nth-last-child(-n+2){text-align:right;font-size:14px;white-space:nowrap;font-variant-numeric:tabular-nums}
.pyProject>div{padding:0 0 10px 22px}
.pyStudy details p{margin:8px 0;text-align:left}
@media(max-width:760px){
 .pyStudy .pyRoutes li{grid-template-columns:1.6em 1fr;gap:5px 10px}
 .pyRoutes li>div:last-child{grid-column:2}
 .pyStudy .pyExercises li{grid-template-columns:1fr;gap:5px}
 .pyExercises li>div:first-child{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px}
 .pyStudy li,.pyStudy details{font-size:14px}
 .pyWeeks li{grid-template-columns:5em 1fr}
 .pyProject summary{grid-template-columns:10px 1fr auto auto;gap:3px 7px}
 .pyProject summary>span:first-child{grid-column:2/-1;display:flex;align-items:baseline;gap:0 10px;flex-wrap:wrap}
 .pyProject summary>span:nth-child(2){grid-column:2}
 .pyProject summary>span:nth-last-child(-n+2),.pyProject summary>span:nth-child(2),.pyStudy small{font-size:12px}
 .pyProject>div{padding-left:17px}
}
</style>
