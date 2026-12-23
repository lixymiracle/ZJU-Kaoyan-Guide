<script setup>
import {computed, ref, nextTick, onMounted, onUnmounted} from 'vue'
import study from '../data/python.json'
import picks from '../data/recommendations.json'

const props=defineProps({
 portable:Boolean,
 cruise:{type:String,required:true},
 downloads:Object
})
const topics=[
 ['start','学习建议'],['setup','环境搭建'],['weeks','四周学习计划'],
 ['projects','GitHub 项目'],['exercises','原创练习'],['routes','Top 10 学习路线']
]
const num=n=>String(n).padStart(2,'0')
const fileURL=file=>props.downloads?.[file]||'./downloads/'+file
const exerciseById=Object.fromEntries(study.exercises.map(e=>[e.file.slice(0,2),e]))
const projectByKey=Object.fromEntries(study.projects.map(p=>[p.key,p]))
const ranked=[...picks.items,...picks.extra.filter(t=>study.routes[t.id])].map((item,i)=>{
 const [exercise,keys,task]=study.routes[item.id]
 return {item,rank:i<picks.items.length?num(i+1):'补',exercise,steps:keys.map(k=>projectByKey[k]),task}
})
const field=ref(study.fields[0])
const target=ref('')
const current=ref('start')
const exercises=computed(()=>field.value.exercises?.map(n=>exerciseById[n])||study.exercises)
const projects=computed(()=>field.value.projects?.map(k=>projectByKey[k])||study.projects)
const routes=computed(()=>ranked.filter(r=>!field.value.routes||field.value.routes.includes(r.item.id)))
const weeks=computed(()=>{
 const {third,fourth}=field.value
 if(!third)return study.weeks
 return [...study.weeks.slice(0,2),[study.weeks[2][0],'动手做一次',third],[study.weeks[3][0],'换个条件再验证',fourth]]
})
const link=key=>props.portable?'#py-'+key:'#/python/'+key+(field.value.key==='all'?'':'/'+field.value.key)
function setField(key){
 field.value=study.fields.find(f=>f.key===key)||study.fields[0]
 target.value=''
}
function filter(key){
 setField(key)
 const url=props.portable?(key==='all'?'#py-start':'#py-field-'+key):(key==='all'?'#/python':'#/python/field/'+key)
 // Keep repeated filter changes out of the browser's Back history.
 history.replaceState(history.state,'',url)
}
function follow(){
 if(props.portable)return
 current.value=topics.filter(([key])=>document.getElementById('py-'+key)?.getBoundingClientRect().top<=126).at(-1)?.[0]||'start'
 if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-5)current.value='routes'
}
function reveal(key){
 const el=document.getElementById('py-'+key)
 if(!el)return
 if(key==='setup')el.querySelector('details').open=true
 if(key.startsWith('route-')){
  const list=document.getElementById('py-routes')
  // Keep the heading visible for the first rows. Center the later choices.
  if(el.getBoundingClientRect().bottom-list.getBoundingClientRect().top<window.innerHeight*0.62){
   list.scrollIntoView({block:'start'})
  }else el.scrollIntoView({block:'center'})
  el.focus({preventScroll:true})
 }else el.scrollIntoView({block:'start'})
 follow()
}
function jumpAgain(event,key){
 if(event.currentTarget.hash===location.hash)reveal(key)
}
async function navigate(){
 const hash=location.hash
 let key,id
 if(props.portable){
  target.value=''
  if(!hash.startsWith('#py-'))return
  document.getElementById('py-fold').open=true
  const anchor=hash.slice(4)
  if(anchor.startsWith('route-')){key='route';id=anchor.slice(6)}
  else if(anchor.startsWith('field-')){setField(anchor.slice(6));key='start'}
  else key=anchor
 }else{
  if(hash.split('/')[1]!=='python')return
  const parts=hash.split('/')
  key=parts[2]
  id=parts[3]
  setField(key==='route'?'all':id)
 }
 if(key==='route'&&ranked.some(r=>r.item.id===id)){
  setField('all')
  target.value=id
  key='route-'+id
 }else if(!props.portable&&!topics.some(t=>t[0]===key)){
  key='start'
 }
 await nextTick()
 if(!props.portable&&key==='start')window.scrollTo(0,0)
 else reveal(key)
}
onMounted(()=>{
 navigate()
 window.addEventListener('hashchange',navigate)
 if(!props.portable)window.addEventListener('scroll',follow,{passive:true})
})
onUnmounted(()=>{
 window.removeEventListener('hashchange',navigate)
 window.removeEventListener('scroll',follow)
})
</script>

<template>
<div :class="portable?'pyPortable':'adviceLayout pyPage'">
 <aside v-if="!portable" class="noteRail" aria-label="试学目录">
  <h2>本页目录</h2>
  <a v-for="([key,title],i) in topics" :key="key" :href="link(key)" :class="{current:key===current}" :aria-current="key===current?'location':undefined" @click="jumpAgain($event,key)"><span>{{num(i+1)}}</span>{{title}}</a>
  <div class="noteLinks"><a href="#/home/top10">← 返回择校 Top 10</a></div>
 </aside>
 <component :is="portable?'div':'article'" id="py-start" :class="['pyStudy',{'letter':!portable}]">
  <div v-if="!portable" class="dateline"><span>01　学习建议</span><i></i>浙大车辆工程 · 零基础入门</div>
  <h1 v-if="!portable">{{study.title}}</h1>
  <p v-if="!portable">{{study.intro}}</p>
  <div v-else class="dateline"><span>01　学习建议</span><i></i>按感兴趣的专业选练习</div>

  <div class="pyPicker">
   <div class="pyFilters" role="group" aria-label="按专业方向筛选">
    <button v-for="f in study.fields" :key="f.key" :data-field="f.key" type="button" :aria-pressed="field.key===f.key" @click="filter(f.key)">{{f.name}}</button>
   </div>
   <div class="pyResults" role="status" aria-live="polite" aria-atomic="true">
    <p>{{field.tip}}</p>
    <div class="pyJumps">
     <a :href="link('projects')" @click="jumpAgain($event,'projects')">{{projects.length}} 个 GitHub 项目 ↓</a>
     <a :href="link('exercises')" @click="jumpAgain($event,'exercises')">{{exercises.length}} 份练习 ↓</a>
     <a :href="link('routes')" @click="jumpAgain($event,'routes')">{{routes.length}} 条学习路线 ↓</a>
    </div>
   </div>
  </div>

  <div id="py-setup" class="pyBlock">
   <h3><span>02</span>搭建环境，运行第一份练习</h3>
   <p class="pyDownload"><strong><a :href="fileURL(study.bundle)" :download="study.bundle">下载四份原创练习与数据 ↓</a></strong>　ZIP</p>
   <p class="sourceLine">{{study.filesNote}} 访问 GitHub 或初次安装依赖需要联网。</p>
   <details class="pySetup">
    <summary>第一次用 Python，下载后怎么打开？</summary>
    <p>{{study.setup}}</p>
    <div class="pyCommands"><div v-for="(command,i) in study.commands" :key="command"><small>{{i?'启动 JupyterLab':'安装依赖（整行复制）'}}</small><code>{{command}}</code></div></div>
    <p>{{study.tip}}</p>
    <p class="sourceLine"><a href="https://www.python.org/downloads/" target="_blank" rel="noopener">Python 下载 ↗</a>　<a href="https://jupyter.org/install" target="_blank" rel="noopener">Jupyter 官方安装说明 ↗</a></p>
   </details>
  </div>

  <div id="py-weeks" class="pyBlock">
   <h3><span>03</span>大三寒假，四周怎么安排？</h3>
   <p>{{study.budget}}</p>
   <p v-if="field.third" class="sourceLine">前两周是各方向的共同基础，练习 01、02 都在完整练习包里。后两周按「{{field.name}}」安排。</p>
   <ol class="pyWeeks">
    <li v-for="([time,name,task],i) in weeks" :key="name">
     <div><b>第 {{i+1}} 周</b><small>{{time}} 小时</small></div>
     <div><b>{{name}}</b><br>{{task}}</div>
    </li>
   </ol>
  </div>

  <div id="py-projects" class="pyBlock">
   <h3><span>04</span>GitHub 项目，从哪一节开始？</h3>
   <p class="sourceLine">{{study.notes}} 展开各行看示例、动手任务和易错点。</p>
   <div class="pyProjects">
    <details v-for="p in projects" :key="p.key" class="pyProject" :data-project-key="p.key">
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
  </div>

  <div id="py-exercises" class="pyBlock">
   <h3><span>05</span>原创练习，挑一道想解决的问题</h3>
   <ol class="pyExercises">
    <li v-for="e in exercises" :key="e.file">
     <div><a :href="fileURL(e.file)" :download="e.file">{{e.file.slice(0,2)}}　{{e.name}} ↓</a><small>{{e.time}} 分钟 · ipynb</small></div>
     <div>{{e.task}}<small>{{e.check}}</small></div>
    </li>
   </ol>
   <figure v-if="exercises.includes(exerciseById['04'])" class="pyPlot">
    <figcaption>练习 04　同一辆车上坡，两种控制方法差多少？</figcaption>
    <img :src="cruise" width="890" height="590" alt="纵向仿真中，P 控制最大掉速约 4.24 km/h，PID 约 2.65 km/h。下图给出两种控制对应的驱动力。"/>
    <p>{{study.plot}}</p>
    <p class="sourceLine">上图为车速，下图为驱动力。橙线代表 P，蓝线代表 PID。数据来自练习的简化模型，参数仅供仿真。</p>
   </figure>
  </div>

  <div id="py-routes" class="pyBlock">
   <h3><span>06</span>Top 10 各自适合怎么学？</h3>
   <p class="sourceLine">{{study.routeIntro}} 点击院校名称可回看推荐理由。</p>
   <ol class="pyRoutes">
    <li v-for="{item,rank,exercise,steps,task} in routes" :key="item.id" :id="'py-route-'+item.id" :data-route-id="item.id" :class="{'is-target':target===item.id}" tabindex="-1">
     <span>{{rank}}</span>
     <div>
      <a :href="rank==='补'?(portable?'#note-pkusoft':'#/home/pkusoft'):portable?'#pick-'+item.id:'#/home/top10/'+item.id" :title="rank==='补'?'查看北大软微四个方向':'返回第 '+rank+' 名的推荐理由'">{{item.short}}</a>
      <small><a :href="fileURL(exerciseById[exercise].file)" :download="exerciseById[exercise].file" :aria-label="'下载练习 '+exercise+' '+exerciseById[exercise].name">练习 {{exercise}} · {{exerciseById[exercise].name}} ↓</a><br><template v-for="(step,i) in steps" :key="step.key"><template v-if="i"> → </template><a :href="step.example" target="_blank" rel="noopener">{{step.short}}</a></template></small>
     </div>
     <div>{{task}}</div>
    </li>
   </ol>
   <p>最后留下一张图或一组测试结果。不看答案，给同学讲清楚改了哪个参数、结果为什么变、下一步还想验证什么。能独立重做又想继续追问的方向，值得再花时间看专业课和导师课题。</p>
   <p class="sourceLine">这些项目用于试学。控制原理、机械设计、408、经济学、数字电路和各校上机考试仍要按目标院校要求准备。</p>
   <div class="pyJumps"><a :href="link('start')" @click="jumpAgain($event,'start')">重新选择方向 ↑</a><a :href="portable?'#note-top10':'#/home/top10'">返回择校 Top 10</a></div>
  </div>
 </component>
</div>
</template>
<style>
.pyEntry,.pyJumps{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 20px;font-size:14px}
.letter .pyEntry a,.letter .pyJumps a{border:0}
.letter .pyEntry a:first-child,.letter .pyJumps a{font-weight:600}
.letter :is(.pyEntry,.pyJumps) a:hover{text-decoration:underline;text-underline-offset:4px}
.pyPage .pyStudy h1{font-size:clamp(29px,3vw,38px);margin-bottom:14px}
.pyPage .pyStudy{scroll-margin-top:90px}
.pyStudy .pyBlock{scroll-margin-top:88px;margin-top:36px}
.pyStudy .pyBlock h3{font-size:22px;display:flex;gap:13px;align-items:baseline;line-height:1.5;margin:0 0 10px}
.pyStudy .pyBlock h3>span{color:var(--blue);font:italic 20px Georgia,serif;letter-spacing:0}
.pyStudy .pyPicker{border-block:1px solid var(--rule);margin-top:22px;padding:17px 0}
.pyStudy .pyFilters{display:flex;flex-wrap:wrap;gap:6px 7px}
.pyStudy .pyFilters button{border:1px solid var(--line);background:transparent;padding:5px 11px;font-weight:500;color:var(--ink);font-size:14px;line-height:1.65;white-space:nowrap;border-radius:5px}
.pyStudy .pyFilters button:hover{border-color:var(--blue);color:var(--blue)}
.pyStudy .pyFilters button[aria-pressed=true]{color:var(--paper);background:var(--blue);border-color:var(--blue);font-weight:600}
.pyStudy :is(button,a,summary):focus-visible,.pyFold>summary:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
.pyStudy .pyResults p{font-size:15px;line-height:1.7;margin:13px 0 8px;text-align:left}
.pyStudy .pyJumps{gap:4px 20px;font-size:14px}
.pyStudy .pyBlock:last-child>.pyJumps{margin-top:20px}
.pyStudy .pyRoutes li{scroll-margin-top:90px}
.pyStudy .pyRoutes li.is-target,.pyStudy .pyRoutes li:target{background:var(--chip);box-shadow:inset 3px 0 var(--blue);padding-inline:12px;outline:0}
.pyStudy .pyRoutes li.is-target>span{color:var(--blue);font-weight:bold}
.pyStudy .pyRoutes li:focus-visible{outline:2px solid var(--blue)}
.pyFold>summary{font-size:15px;color:var(--blue);cursor:pointer;font-weight:600;padding:9px 0}
.pyPortable .pyStudy,.pyPortable .pyStudy .pyBlock{scroll-margin-top:22px}
.pyPortable .pyStudy .pyPicker{margin-top:7px}
@media(max-width:760px){
 .pyPage .pyStudy h1{font-size:clamp(21px,6.3vw,29px)}
 .pyStudy .pyBlock{margin-top:27px;scroll-margin-top:68px}
 .pyStudy .pyBlock h3{font-size:18px;gap:9px}
 .pyStudy .pyBlock h3>span{font-size:17px}
 .pyStudy .pyFilters{gap:7px 5px}
 .pyStudy .pyFilters button{font-size:13px;padding:6px 9px}
 .pyStudy .pyResults p{font-size:14px}
 .pyStudy .pyJumps,.pyEntry{font-size:13px;gap:3px 13px}
}
@media print{.pyStudy .pyJumps,.pyEntry,.pyStudy .pyFilters button[aria-pressed=false]{display:none}}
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
