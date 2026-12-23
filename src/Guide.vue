<script setup>
import {degree} from './degrees'
import {ref,computed,onMounted,onUnmounted,watch,nextTick} from 'vue'
import {ArrowRight,ArrowUpRight,ArrowLeft,Search,BookOpen,Bookmark,Menu,ArrowUp,Sun,Moon,Download,School,ChartNoAxesCombined,FileText,Plus,Check,X,SlidersHorizontal,GitCompareArrows,Info,FileSpreadsheet,Copy} from 'lucide-vue-next'
import {programs,fields,year,years,exam,fee,plan,blank,chapters,files,match,schoolNames,byId,label,save,get,num,title,scopeLabel,initial} from './base'
import Figure from './Figure.vue'
import Admission from './Admission.vue'
import Advice from './Advice.vue'
import PythonStudy from './PythonStudy.vue'
import AiCoach from './AiCoach.vue'
import coach from '../data/coach.json'
import cruise from './cruise.png'
import './styles.css'
import './reading.css'
import './ratings.css'
import {rating,ratingText,dimensions} from './ratings'
const route=ref('home'),path=ref(''),night=ref(false),menu=ref(false),searching=ref(false),q=ref(''),query=ref(''),searchInput=ref(),detail=ref(false),notice=ref(''),mobileNav=ref(false),top=ref(false),toc=ref(0)
const basket=ref([]),track=ref([]),fav=ref([]),bookOnly=ref(false),sort=ref('默认顺序'),showFilters=ref(false)
const selected=computed(()=>basket.value.map(byId).filter(Boolean)), project=computed(()=>byId(path.value)), current=computed(()=>chapters.find(x=>x.id===path.value)||chapters[0])
const nav=[['home','择校建议'],['report','分章阅读'],['library','院校库'],['compare','项目对比'],['data','数据图表'],['python','Python 试学'],['ai','AI 学习助手']]
const schoolCount=industry=>new Set(programs.filter(p=>p.school!=='中科院'&&!!p.industry===industry).map(p=>p.school)).size
const casCounts=['北京','上海','深圳'].map(city=>city+' '+new Set(programs.filter(p=>p.school==='中科院'&&p.city.startsWith(city)).map(p=>p.dept)).size+' 家').join('、')
const sources=computed(()=>[...new Map(programs.flatMap(p=>p.links.map(l=>[l[1],{name:p.school+' · '+l[0],url:l[1]}]))).values()])
const coachKeywords=['ai学习助手',coach.title,coach.name,'codex skill','安装教程','错题复盘','周计划','使用示例']
const coachMatch=computed(()=>{
 const key=query.value.trim().toLowerCase().replace(/\s+/g,'')
 return key.length>1&&coachKeywords.some(s=>s.replace(/\s+/g,'').includes(key))
})
const searchList=computed(()=>{let s=query.value.trim().toLowerCase();return {projects:programs.filter(p=>match(p,s)),chapters:chapters.filter(x=>(x.title+x.text).toLowerCase().includes(s))}})
const filterDefs=[['school','院校'],['field','方向'],['exam','专业课'],['city','城市'],['public','公共课'],['cost','全程学费'],['seat','参考人数'],['test','复试'],['joint','培养']]
const sets=Object.fromEntries(filterDefs.map(([k])=>[k,[...new Set(programs.map(p=>p[k]))].filter(Boolean)]))
Object.assign(sets,{public:['英一数一','英二数二','英一数二','英二数一'],cost:['≤ 5 万','5–10 万','> 10 万','待核'],seat:['1–19 人','20–49 人','≥ 50 人','待核'],test:['提及上机','未单列或待核'],joint:['涉及联培或基地','其余及待核']})
const filters=ref({})
const countFilters=computed(()=>Object.values(filters.value).filter(Boolean).length)
function reset(){q.value='';bookOnly.value=false;filters.value={};sort.value='默认顺序'}
const choices=computed(()=>programs.filter(p=>match(p,q.value)&&(!bookOnly.value||fav.value.includes(p.id))&&Object.entries(filters.value).every(([k,v])=>{
 if(!v)return true;if(k==='public')return exam(p).replaceAll(' · ','').startsWith(v)
 if(k==='cost')return sets.cost[p.fee==null?3:p.fee<=5?0:p.fee<=10?1:2]===v
 if(k==='seat')return sets.seat[p.quota==null?3:p.quota<20?0:p.quota<50?1:2]===v
 if(k==='test')return sets.test[/(?:上机|机试|机考)/.test(p.retest)&&!/(无|未|不).{0,7}(上机|机试|机考)/.test(p.retest)?0:1]===v
 if(k==='joint')return sets.joint[p.id!=='m-sjtu-m'&&/联培|联合培养|基地|企业实践/.test(p.notes+p.name)?0:1]===v
 return v===p[k]
})).sort((a,b)=>sort.value==='按参考人数降序'?(b.quota??-1)-(a.quota??-1):sort.value==='按学费升序'?(a.fee??999)-(b.fee??999):sort.value==='按 2026 复试线降序'?(year(b,2026).line??0)-(year(a,2026).line??0):0))
const pairs=[['学校与学院',p=>schoolNames[p.school]+' · '+p.dept],['培养地',p=>p.city],['招生代码',p=>p.code],['初试组合',exam],['专业课',p=>p.subject],['2027 统考参考',p=>p.quota==null?'方向人数待核':plan(p)+' · '+scopeLabel(p)],['2026 复试线',p=>blank(year(p,2026).line)],['2025 复试线',p=>blank(year(p,2025).line)],['2024 复试线',p=>blank(year(p,2024).line)],['2026 录取统计人数',p=>blank(year(p,2026).count)],['2026 初试中位',p=>blank(year(p,2026).median)],['全程学费',fee],['学制',p=>p.years?p.years+' 年':'待核'],['复试重点',p=>p.retest],['报考提示',p=>p.notes],['从车辆本科起步',p=>p.bridge||rating(p).gap||rating(p).reason]]
const compared=[pairs[0],['综合难度',ratingText],...dimensions.map((d,i)=>[i===0||i===2?d+'难度':d,p=>{const n=rating(p).values[i];return n==null?'待核':n+' / 5'}]),['评级依据',p=>rating(p).reason],...pairs.slice(1,3),['授予学位',degree],...pairs.slice(3)]
const charted=computed(()=>track.value.map(byId).filter(Boolean))
const trackable=programs.filter(p=>p.history.some(x=>x.line||x.count))
const recentDefaults=['m-ustc-iat','m-sjtu-m','m-ustc-ist','m-zju-c','m-nju']
track.value=[...recentDefaults]
let timer
function windowScroll(){window.scrollTo({top:0,behavior:'smooth'})}
function snippet(ch){let i=ch.text.toLowerCase().indexOf(query.value.trim().toLowerCase());return i<0?ch.desc:'…'+ch.text.slice(Math.max(i-22,0),i+45)+'…'}
function enterResult(){if(coachMatch.value){location.hash='/ai';close();return}let a=searchList.value;if(a.projects[0]||a.chapters[0]){location.hash=a.projects[0]?'/project/'+a.projects[0].id:'/report/'+a.chapters[0].id;close()}}
function toast(s){notice.value=s;clearTimeout(timer);timer=setTimeout(()=>notice.value='',2350)}
function toggle(p,kind='compare'){
 const list=kind==='fav'?fav:kind==='track'?track:basket
 if(list.value.includes(p.id)){if(kind==='track'&&list.value.length===1)return toast('至少保留一个项目');list.value=list.value.filter(x=>x!==p.id)}
 else {if(kind!=='fav'&&list.value.length>=5)return toast('最多同时选择 5 个项目');list.value.push(p.id)}
 if(kind!=='track')save(kind,list.value)
}
function preset(){basket.value=[...recentDefaults];save('compare',basket.value);location.hash='/compare'}
function resetBag(){basket.value=[];save('compare',[])}
function search(){menu.value=false;query.value='';searching.value=true;nextTick(()=>searchInput.value?.focus())}
function close(){searching.value=false;menu.value=false;detail.value=false;mobileNav.value=false}
function key(e){if(e.key==='Escape')close();if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}}
function jump(i){toc.value=i;document.getElementById('toc'+i)?.scrollIntoView({behavior:'smooth'})}
function scroll(){top.value=window.scrollY>480;if(route.value==='report'){let n=0;document.querySelectorAll('article h2').forEach((e,i)=>{if(e.getBoundingClientRect().top<135)n=i});toc.value=n}}
function sync(){
 close();let [,r,p,which]=location.hash.split('/')
 route.value=nav.map(n=>n[0]).concat(['project','files']).includes(r)?r:'home';path.value=p||'';toc.value=0
 if(route.value==='project'&&!project.value)route.value='library'
 if(route.value==='library'&&p){reset();filters.value.field=decodeURIComponent(p)}
 if(route.value==='compare'&&p){let a=[...new Set(p.split(',').filter(byId))].slice(0,5);if(a.length){basket.value=a;save('compare',a);history.replaceState(null,'','#/compare')}}
 document.documentElement.classList.toggle('is-reading',['home','report','python','ai'].includes(route.value))
 if(route.value==='report')save('last',current.value.id)
 document.title=(route.value==='report'?current.value.title:route.value==='project'?title(project.value):route.value==='home'?'给浙大车辆同学的考研建议':nav.find(v=>v[0]===r)?.[1]||'资料下载')+' · 考研笔记'
 nextTick(()=>{
  if(route.value==='python')return
  const pick=route.value==='home'&&p==='top10'&&which?document.getElementById('pick-'+which):null
  if(pick){
    pick.scrollIntoView({block:'center'})
    pick.querySelector('.studyLink')?.focus({preventScroll:true})
    return
  }
  const prefix=route.value==='ai'?'ai-':route.value==='home'?'note-':''
  const el=prefix&&path.value?document.getElementById(prefix+path.value):null
  const detailEl=route.value==='home'&&p==='difficulty'&&which?document.getElementById('rating-'+which):null
  if(detailEl){
    const parent=detailEl.closest('.ratingMore')
    if(parent)parent.open=true
    detailEl.open=true
    detailEl.scrollIntoView({block:'start'})
  }
  else if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({block:'start'})}
  else window.scrollTo(0,0)
  scroll()
 })
}
async function copyCompare(){let link=location.href.split('#')[0]+'#/compare/'+basket.value.join(',');try{await navigator.clipboard.writeText(link);toast('已复制对比链接'+(['file:'].includes(location.protocol)||['127.0.0.1','localhost'].includes(location.hostname)?'，此地址仅在当前本地环境可用':''))}catch{prompt('复制对比链接',link)}}
function style(){document.documentElement.classList.toggle('dark',night.value);save('night',night.value)}
const last=ref('01')
onMounted(()=>{night.value=get('night',false);style();last.value=get('last','01');fav.value=get('fav',[]).filter(byId);basket.value=get('compare',[]).filter(byId).slice(0,5);sync();window.addEventListener('hashchange',sync);window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('keydown',key)})
onUnmounted(()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('scroll',scroll);window.removeEventListener('keydown',key)})
watch(night,style);watch(searching,v=>{document.body.style.overflow=v?'hidden':''})
</script>

<template>
<header class="header">
 <div class="wrap headerInner">
  <a class="brand" href="#/home" @click="close();if(route==='home')windowScroll()"><BookOpen :size="21"/>考研笔记</a>
  <nav id="guide-nav" :class="{menu}" aria-label="网站导航"><a v-for="[key,t] in nav" :href="key==='report'?'#/report/01':'#/'+key" :class="{active:route===key||key==='library'&&route==='project'}" :aria-current="route===key?'page':undefined" @click="close();if(['home','python','ai'].includes(key)&&route===key)windowScroll()">{{t}} <span v-if="key==='compare'&&basket.length">{{basket.length}}</span></a><a class="mobile" href="#/files" @click="close">资料下载</a></nav>
  <div class="tools"><button class="search" @click="search" aria-label="全站搜索"><Search :size="17"/><span>搜索</span><kbd>⌘ K</kbd></button><button class="icon" @click="night=!night" :title="night?'切换浅色':'切换深色'" aria-label="切换主题"><Sun v-if="night"/><Moon v-else/></button><i></i><a href="#/files" class="down" aria-label="资料下载" :class="{here:route==='files'}"><Download :size="17"/>资料下载</a><button class="icon mobile" @click="menu=!menu" aria-label="导航菜单" :aria-expanded="menu" aria-controls="guide-nav"><X v-if="menu"/><Menu v-else/></button></div>
 </div>
</header>
<main>
<Advice v-if="route==='home'" :path="path"/>
<PythonStudy v-if="route==='python'" :cruise="cruise"/>
<AiCoach v-if="route==='ai'"/>


<div v-if="route==='library'" class="wrap inner">
<div class="headline"><div><h1>院校库</h1><p>共 {{programs.length}} 个项目，含 {{schoolCount(true)}} 所行业备选高校。可选 2–5 项对比。名额按 2027 年计划或推免差额列出，共享计划只计一次。学位按类别列示，部分学硕的授位门类需向学校确认。</p></div>
<button class="btn" :class="{chosen:bookOnly}" @click="bookOnly=!bookOnly"><Bookmark :fill="bookOnly?'currentColor':'none'"/>我的收藏 {{fav.length}}</button></div>
<div class="card filterBox">
<div class="filterTop"><label class="input"><Search/><input type="search" v-model="q" placeholder="搜学校、项目、专业代码或初试科目"></label>
<button class="btn compact" @click="showFilters=!showFilters"><SlidersHorizontal/>{{showFilters?'收起筛选':'更多筛选'}}{{countFilters?' ('+countFilters+')':''}}</button><button class="link" @click="reset">清空</button></div>
<div class="picks"><label v-for="[k,v] in filterDefs.slice(0,showFilters?9:4)" :class="['select',filters[k]?'set':'']"><small>{{v}}</small><select v-model="filters[k]" :aria-label="v"><option :value="undefined">全部</option><option v-for="opt in sets[k]" :value="opt">{{opt}}</option></select><ChevronDown/></label></div>
</div>
<div class="results"><span>找到 <b>{{choices.length}}</b> 个项目</span><select v-model="sort"><option>默认顺序</option><option>按参考人数降序</option><option>按 2026 复试线降序</option><option>按学费升序</option></select></div>
<div class="cards">
<div v-for="p in choices" :key="p.id" class="card program">
<div class="row"><b class="tag">{{p.school}} · {{p.field}}{{p.industry?' · 行业备选':''}}</b><button class="icon" @click="toggle(p,'fav')" :aria-label="'收藏'+title(p)" :class="{sel:fav.includes(p.id)}"><Bookmark :fill="fav.includes(p.id)?'currentColor':'none'"/></button></div>
<a :href="'#/project/'+p.id"><h3>{{p.name}} <ArrowUpRight/></h3><p>{{p.dept}} · {{p.city}}<br/>{{p.code}} · {{degree(p)}}</p></a>
<div class="pair"><div><small>2027 {{scopeLabel(p)}}</small><b>{{plan(p)}}</b></div><div><small>2026 复试线</small><b>{{year(p,2026).line?year(p,2026).line+' 分':'待核'}}</b></div></div>
<div class="row bottom"><span>{{exam(p)}}</span><button class="add" :class="{chosen:basket.includes(p.id)}" @click="toggle(p)"><Check v-if="basket.includes(p.id)"/><Plus v-else/>{{basket.includes(p.id)?'已加入':'加入对比'}}</button></div></div>
</div>
<div v-if="!choices.length" class="empty card">没有匹配的项目 <button @click="reset" class="link">重置筛选</button></div>
</div>

<div v-if="route==='project'&&project" class="wrap inner">
<a class="back" href="#/library"><ArrowLeft/>返回院校库</a>
<div class="headline"><div><span class="tag">{{schoolNames[project.school]}} · {{project.dept}}</span><h1>{{project.name}}</h1><p>{{project.code}} · {{degree(project)}} &nbsp; / &nbsp; {{project.city}} &nbsp; / &nbsp; {{project.field}}</p></div>
<button class="btn" :class="{chosen:basket.includes(project.id)}" @click="toggle(project)"><GitCompareArrows/>{{basket.includes(project.id)?'移出对比':'加入对比'}}</button></div>
<div class="card pdata"><h2>2027 入学参考</h2>
<div class="dgrid"><div v-for="[k,fn] in [pairs[5],pairs[3],pairs[4],pairs[11],pairs[12]]"><small>{{k}}</small><b>{{fn(project)}}</b></div></div>
<h3>浙大车辆本科报考难度 · {{ratingText(project)}}</h3>
<div class="levelParts"><span v-for="(name,i) in dimensions">{{name}} <b>{{rating(project).values[i]??'待核'}}</b></span></div>
<p>{{rating(project).reason}} {{rating(project).choice||''}}</p><a class="link" :href="'#/home/difficulty/'+project.id">核对分档条件与依据 <ArrowRight :size="14"/></a>
<p v-if="project.public">公共课组合（另考政治）　{{project.public}}</p><h3>复试与培养</h3><p>{{project.retest}}</p><p>{{project.notes}}</p>
<template v-if="project.bridge"><h3>从车辆本科起步</h3><p>{{project.bridge}}</p></template>
<p v-if="['c-zju-se','c-zju-ai','c-zju-cs'].includes(project.id)"><a href="#/home/zjusoft" class="link">浙大软院与计院的分数、名额和机考权重 →</a></p>
<p v-if="project.id.startsWith('c-pku-ss-')"><a href="#/home/pkusoft" class="link">查看北大软微四个统考方向 →</a></p>
<p v-if="project.field==='集成电路'"><a href="#/home/chips" class="link">查看芯片岗位的专业要求和试学方案 →</a></p>
<h3>历史招录记录</h3>
<div class="scroll" v-if="project.history.length"><table><thead><tr><th v-for="h in ['入学年','复试线','录取统计人数','初试最低','初试中位','初试最高','统计说明']">{{h}}</th></tr></thead><tbody><tr v-for="r in [...project.history].sort((a,b)=>b.year-a.year)"><td>{{r.year}}</td><td v-for="k in ['line','count','minimum','median','maximum']">{{blank(r[k])}}</td><td class="wide">{{r.info}} <a v-for="[label,url] in (r.links||[['来源',r.link]])" :key="url" :href="url" target="_blank" rel="noopener"> {{label}} ↗ </a></td></tr></tbody></table></div>
<p v-else>暂无可核实的分方向历史记录。大类名额和校线不代填。</p>
<p class="hint"><Info/>空白或横线表示未核实。复试线、入围最低分与拟录最低分各有不同。人数与初试分布以各行注明的拟录、建议录取或第三方样本为准。</p>
<p v-if="project.school==='上交'&&project.exam==='816'"><a class="link" href="#/home/sjtu">查看上交控制各方向的拟录分布与去向 →</a></p>
<h3>来源与延伸阅读</h3><div class="micro"><a v-for="[n,u] in project.links" :href="u" target="_blank" rel="noopener">{{n}}<ArrowUpRight/></a><a v-if="project.industry" href="#/home/industry">查看行业备选<ArrowUpRight/></a><a v-else href="#/report/04">查看院校分析<ArrowRight/></a></div>
</div>
</div>

<div v-if="route==='compare'" class="wrap inner">
<div class="headline"><div><h1>院校对比</h1><p>同表比较 {{basket.length}} / 5 个项目。各校的专业代码和计分办法独立核对。</p></div><div class="actions"><button class="btn compact" v-if="basket.length>=2" @click="copyCompare"><Copy/>复制对比链接</button><button v-if="basket.length" class="link" @click="resetBag">清空</button></div></div>
<div class="card addbox">
<label class="input" v-if="basket.length<5"><Plus/><select aria-label="添加对比项目" value="" @change="e=>{toggle(byId(e.target.value));e.target.value=''}"><option value="" disabled>选择项目加入对比</option><option v-for="p in programs.filter(p=>!basket.includes(p.id))" :value="p.id">{{title(p)}}</option></select></label>
<a class="link" href="#/library">去院校库筛选 <ArrowRight/></a></div>
<div v-if="basket.length<2" class="empty card"><GitCompareArrows/><h2>{{basket.length?'再选一个项目':'先选两个想比较的项目'}}</h2>
<p v-if="basket.length">{{title(selected[0])}} <button class="link" @click="toggle(selected[0])">移除</button></p>
<p v-else>也可以先比较中科大两院控制、上交机械、浙大控制与南大控制。</p><button class="btn primary" @click="preset">载入五项示例</button></div>
<template v-else>
<div class="card scroll compare"><table><thead><tr><th>比较项</th><th v-for="p in selected"><div><a :href="'#/project/'+p.id">{{p.school}} · {{p.dept}} · {{p.name}}</a><button @click="toggle(p)" aria-label="移除项目"><X :size="15"/></button></div></th></tr></thead><tbody><tr v-for="[key,fn] in compared"><th>{{key}}</th><td v-for="p in selected">{{fn(p)}}</td></tr></tbody></table></div>
<p class="hint"><Info/>共享计划只计一次。录取人数含建议录取或第三方样本，统计范围见各项目。按车辆必修课起点估计，5 分最难。暂评含待核项。点击列头查看院系资料。<a class="link" href="#/home/difficulty">评级说明</a></p>
<Figure type="trend" :theme="night" :items="selected.filter(p=>p.history.length)" v-if="selected.some(p=>p.history.length)"/>
</template></div>

<div v-if="route==='data'" class="wrap inner">
<div class="headline"><div><h1>数据图表</h1><p>分开查看历史录取、最新招生计划与就业岗位样本。<a href="#/home/scores" class="link">Top 10 三年分数与排位 →</a></p></div><button class="btn compact" @click="detail=true"><Info/>统计口径</button></div>
<div class="card chartChoose"><div class="row"><h3>选择趋势图项目 · {{track.length}} / 5</h3><button class="link" @click="track=[...recentDefaults]">恢复默认</button></div>
<div class="chipRow"><button v-for="p in trackable" :class="{chosen:track.includes(p.id)}" @click="toggle(p,'track')">{{p.school}} {{p.dept.replace('学院','')}} {{p.name}}</button></div></div>
<div class="grid2"><Figure type="trend" :items="charted" :theme="night"/><Figure type="plan" full :theme="night"/></div>
<div class="card pdata"><div class="row"><h3>逐年数据与出处</h3><a class="link" href="./downloads/history.csv" download><Download/>下载 CSV</a></div><div class="scroll"><table><thead><tr><th v-for="h in ['院校 · 方向','年份','复试线','录取统计人数','初试最低','初试中位','初试最高','范围说明']">{{h}}</th></tr></thead><tbody><template v-for="p in charted"><tr v-for="r in p.history"><td><a :href="'#/project/'+p.id">{{p.school}} {{p.dept}}<br>{{p.name}}</a></td><td>{{r.year}}</td><td v-for="k in ['line','count','minimum','median','maximum']">{{blank(r[k])}}</td><td class="wide">{{r.info}} <a v-for="[label,url] in (r.links||[['来源',r.link]])" :key="url" :href="url" target="_blank" rel="noopener"> {{label}} ↗ </a></td></tr></template></tbody></table></div></div>
<div class="sectionTitle"><h2>上交控制 · 历年去向专题</h2><a href="#/home/sjtu">查看三年分方向比较 <ArrowRight/></a></div>
<p class="hint">学硕单列，专硕本部与联培共用复试线。2026 年只核到入围与计划。<a class="link" href="./downloads/sjtu-control.csv" download>下载分方向数据</a></p>
<Admission/>
<div class="sectionTitle"><h2>毕业专业与考公机会</h2><a href="#/report/08">查看第八章 <ArrowRight/></a></div>
<Figure type="job" full :theme="night"/><p class="hint"><Info/>限 2027 届、硕士研究生及以上。含执法、参公和男女分岗，专业间有重叠。未筛个人条件，不能相加或推算录取率。</p>
</div>

<div class="reader wrap" v-if="route==='report'">
<aside class="contents" :class="{expanded:mobileNav}"><h3>报告目录</h3>
<a v-for="ch in chapters" :class="{now:current.id===ch.id}" :href="'#/report/'+ch.id" @click="mobileNav=false;last=ch.id"><span>{{ch.id}}</span>{{ch.title}}</a>
<a class="readDL" href="./downloads/guide.pdf" download><Download/>下载完整 PDF</a></aside>
<div class="readMain"><button class="readToggle" @click="mobileNav=!mobileNav"><Menu/>章节目录 · {{current.id}} / 10</button>
<article :key="current.id"><div class="kicker">第 {{current.id}} 章 <b></b> 约 {{Math.ceil(current.text.length/400)}} 分钟</div><h1>{{current.title}}</h1><p class="lead">{{current.desc}}</p>
<div v-html="current.html"></div></article>
<div class="pages"><a v-if="+current.id>1" :href="'#/report/'+num(+current.id-1)"><small>← 上一章</small>{{chapters[+current.id-2].title}}</a><div v-else></div><a v-if="+current.id<10" :href="'#/report/'+num(+current.id+1)"><small>下一章 →</small>{{chapters[+current.id].title}}</a><a v-else href="#/files">查看附录及下载 →</a></div></div>
<aside class="onpage"><b>本章内容</b><button v-for="(h,i) in current.toc" :class="{now:toc===i}" @click="jump(i)">{{h}}</button><a href="#/library">浏览院校库 <ArrowUpRight/></a></aside>
</div>

<div class="wrap inner" v-if="route==='files'">
<div class="headline"><div><h1>资料下载</h1><p>报告与数据更新于 2026 年 12 月 23 日。各表的统计范围以表内注释为准。</p></div></div>
<div class="fileList"><a v-for="[n,d,f] in files" class="card" :href="'./downloads/'+f" download><span class="soft"><FileSpreadsheet v-if="/csv|xlsx/.test(f)"/><FileText v-else/></span><div><h3>{{n}}</h3><p>{{d}} · {{f.split('.')[1].toUpperCase()}}</p></div><Download/></a></div>
<div class="sectionTitle"><h2>数据与出处</h2><button class="link" @click="detail=true">统计口径 <Info/></button></div>
<details class="card pdata"><summary>院校来源索引 · {{sources.length}} 个页面</summary><div class="micro"><a v-for="src in sources" target="_blank" rel="noopener" :href="src.url">{{src.name}} <ArrowUpRight/></a></div></details>
</div>
</main>
<footer><div class="wrap"><div>考研笔记 <span>·</span> 2028 年入学 · 统考 <span>·</span> 个人整理，非院校官方发布</div><div><button @click="detail=true">数据说明</button><a href="#/files">资料下载</a><a href="#/report/10">备考日历</a></div></div></footer>
<div class="tray" v-if="basket.length&&['library','project'].includes(route)"><span>已选 {{basket.length}} / 5</span><button v-for="p in selected" @click="toggle(p)" :title="title(p)">{{p.school}} · {{p.dept.replace("学院","")}} {{p.exam}}<X/></button><button class="link" @click="resetBag">清空</button><a class="btn primary compact" href="#/compare">开始对比 <ArrowRight/></a></div>
<button class="toTop icon" v-if="top&&!(['library','project'].includes(route)&&basket.length)" @click="windowScroll" aria-label="回到顶部"><ArrowUp/></button>
<div class="overlay" v-if="searching||detail" @click.self="close">
<section class="modal card" role="dialog" aria-modal="true" v-if="searching"><div class="sBox"><Search/><input aria-label="全站搜索" ref="searchInput" v-model="query" placeholder="搜项目、代码或报告内容" @keydown.enter="enterResult"><button @click="close"><X/></button></div>
<div class="matches"><a v-if="coachMatch" href="#/ai" @click="close"><BookOpen/><div>AI 学习助手 · 考研陪练<small>下载 Skill、安装教程与使用示例</small></div></a><b>院校项目 · {{searchList.projects.length}}</b>
<a v-for="p in searchList.projects.slice(0,query?50:4)" :href="'#/project/'+p.id" @click="close"><School/><span>{{title(p)}}</span><small>{{p.exam}}</small></a>
<b>报告章节 · {{searchList.chapters.length}}</b><a v-for="ch in searchList.chapters" :href="'#/report/'+ch.id" @click="close"><BookOpen/><div>{{ch.id}} &nbsp;{{ch.title}}<small v-if="query.trim()">{{snippet(ch)}}</small></div></a>
<p v-if="!coachMatch&&!searchList.projects.length&&!searchList.chapters.length">没有找到相关内容，试试“控制”或“408”。</p></div></section>
<section class="modal card info" role="dialog" v-else><div class="row"><h2>统计口径</h2><button @click="close"><X/></button></div><p>按入学年整理。2024–2026 年记录为历史样本，2027 年为计划参考，2028 年以届时招生目录为准。</p>
<p>院校库共 {{programs.length}} 项报考选择，覆盖 {{schoolCount(false)}} 所重点高校、{{schoolCount(true)}} 所行业备选高校。中科院按一组展示，收录{{casCounts}}院所。</p>
<p><b>统考计划</b> 指明确列出的名额。合计可能涵盖多个方向或基地。差额估算按总计划减推免人数或扣除异地代招，可能包含专项。多个方向共用的计划不可重复加总。行业备选中的含推免总计划、基本计划和往年复试计划只在文字中列出。</p>
<p><b>历史记录</b> 复试线、入围最低分和拟录取最低分分别标注。第三方统计、替代样本和缺失项以逐行说明为准，横线和待核不代表零。各校考试、加权和复试方式不同。</p>
<p><b>检索与隐私</b> 专业分类服务于比较。实际报考以院系和招录单位审核为准。主题、收藏和比较清单仅保存在本机浏览器，清除浏览器数据会丢失。</p><a class="link" href="#/report/05" @click="close">阅读统计方法 <ArrowRight/></a></section></div>
<div v-if="notice" role="status" class="toast">{{notice}}</div>
</template>
