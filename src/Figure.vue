<script setup>
import {computed,ref,onMounted,onUnmounted,watch,nextTick} from 'vue'
import * as ec from 'echarts/core'
import {LineChart,BarChart} from 'echarts/charts'
import {GridComponent,TooltipComponent,LegendComponent} from 'echarts/components'
import {SVGRenderer} from 'echarts/renderers'
import {programs,initial,year,years,jobs,blank,scopeLabel} from './base'
import {ChevronDown,ArrowUpRight,ChartNoAxesCombined,Table2} from 'lucide-vue-next'
ec.use([LineChart,BarChart,GridComponent,TooltipComponent,LegendComponent,SVGRenderer])
const props=defineProps({type:String,theme:Boolean,items:Array,full:Boolean})
const line=props.type==='trend',gov=props.type==='job',sub=ref('line'),filter=ref('控制'),chartEl=ref(),asTable=ref(false)
const opts=['控制','计算机','人工智能','机械','电子通信','软件工程','智能感知','集成电路','电气工程','车辆','金融科技'].filter(f=>programs.some(p=>p.field===f&&p.quota!=null))
const plans=programs.filter((p,i,a)=>p.quota!=null&&p.scope!=='含专项'&&(!p.pool||a.findIndex(x=>x.pool===p.pool)===i))
const rows=computed(()=>gov?jobs:line?(props.items||initial.filter(x=>['控制','机械'].includes(x.field)).slice(0,5)):plans.filter(p=>p.field===filter.value).sort((a,b)=>b.quota-a.quota).slice(0,props.full?50:6))
const colors=['#2065ec','#14afa2','#f49933','#8965e5','#ea6384','#47acd3','#5c849f']
const noSeries=computed(()=>line&&rows.value.length&&!rows.value.some(p=>years.some(y=>year(p,y)[sub.value]!=null)))
const unit=computed(()=>line&&sub.value==='line'?'分':'人')
function caption(p,i){
 if(p.school==='上交'&&p.exam==='816')return '上交 · '+(p.id==='m-sjtu-ac'?'控制学硕':p.id==='m-sjtu-c'?'控制本部':p.name.split(' · ').pop())
 if(p.school==='中科院')return ({'m-cas-iee':'电工所 · 电气专硕','m-cas-iee-ac':'电工所 · 电力电子','m-cas-solid':'力学所 · 固体','m-cas-fluid':'力学所 · 流体','m-cas-ipc':'理化所 · 能源','m-cas-csu':'空间应用中心','m-cas-sat':'卫星创新院','m-cas-sz':'深圳先进院 · 控制专','m-cas-sz-ac':'深圳先进院 · 控制学','m-cas-ia':'自动化所 · 控制'})[p.id]||p.dept+' · '+p.name
 if(p.id==='c-zju-se')return '浙大软院 · 软件工程'
 if(p.id.startsWith('c-pku-ss-'))return '北大软微 · '+p.name.replace(/^0\d[ .·]+/,'')
 if(p.field==='集成电路')return p.school+' · '+p.name.replace('集成电路设计','设计').replace('集成电路器件','器件').replace('集成电路先进','先进')
 if(line)return ({'m-zju-v':'浙大能源动力 01','m-zju-c':'浙大控制','m-ustc-iat':'中科大先研院','m-ustc-ist':'中科大信息学院','m-nju':'南大控制','m-thu-sz':'清深机械 01','m-sjtu-m':'上交机械 01','m-pku-amr':'北大机械 240','m-pku-mech':'北大机械 003','m-ustc-dyn':'中科大 5 系','m-ustc-heat':'中科大 13 系','m-ustc-c-ac':'中科大控制学硕','m-ustc-me':'中科大机械','c-pku-cs':'北大计算机','c-ustc-cs':'中科大计院','c-ustc-se':'中科大科软','c-ustc-iat-cs':'先研计算机','c-ustc-iat-se':'先研软件','c-ustc-iat-ee':'先研电子','c-nju-sz-ai':'南大苏州AI','c-nju-sz-se':'南大苏州软件','c-nju-ee':'南大通信'})[p.id]||p.school+' '+p.field+' · '+p.exam
 if(gov)return p.name
 if(p.pool)return ({'sjtu-020-085500':'上交机械专硕 · 全专业','sjtu-sense':'上交 · 08–10 合计','sjtu-sense-cet':'上交 · 11–12 合计','sjtu-sense-sz':'上交 · 13–14 合计'})[p.pool]
 if(p.id==='m-zju-v')return '浙大 · 能源动力 01'
 if(p.id==='m-zju-pi')return '浙大 · 工程师学院动力'
 if(p.id==='m-thu-e')return '清华 · 车辆学院能源'
 if(p.id==='m-sjtu-me-ac')return '上交 · 机械工程学硕'
 let s=p.school+' · '+p.dept.replace(/计算机科学与技术学院/,'计院').replace(/学院|国际研究生院/g,'')
 if(rows.value.filter(o=>o.school===p.school&&o.dept===p.dept).length>1)s=p.school+' · '+p.name
 return s
}
function options(){
 let txt=props.theme?'#c3cfe4':'#586985',grid=props.theme?'#304057':'#e6ebf3'
 const a=rows.value,small=chartEl.value?.clientWidth<440
 return {animationDuration:350,textStyle:{fontFamily:'inherit',color:txt},color:colors,tooltip:{trigger:'axis',confine:true,backgroundColor:props.theme?'#16253a':'#fff',borderWidth:0,textStyle:{fontSize:12,color:txt},axisPointer:{type:line?'line':'shadow',shadowStyle:{color:'#356ad007'}},extraCssText:'box-shadow:0 5px 25px #102c621c;border-radius:10px;',...(line?{}:{formatter:v=>{const p=a[v[0].dataIndex];return gov?p.name+'<br>全部计划 '+p.people+' 人<br>综合管理 '+p.management+' 人':p.school+' '+p.dept+'<br>'+(p.pool?caption(p,0):p.name)+' · '+p.quota+' 人<br>'+scopeLabel(p)}})},
 ...(line?{
 grid:{top:16,left:36,right:26,bottom:small?98:78},
 legend:{bottom:1,itemGap:small?10:17,itemWidth:15,itemHeight:8,textStyle:{fontSize:12,color:txt},type:'plain'},
 xAxis:{type:'category',data:years.map(String),boundaryGap:false,axisLabel:{margin:14,color:txt},axisTick:{show:false},axisLine:{show:false}},
 yAxis:{type:'value',min:sub.value==='line'?v=>Math.floor((v.min-8)/20)*20:0,splitNumber:5,axisLabel:{color:txt},splitLine:{lineStyle:{type:'dashed',color:grid}}},
 series:a.map((p,i)=>({name:caption(p,i),type:'line',smooth:0.22,showSymbol:true,symbol:'circle',symbolSize:8,itemStyle:{color:colors[i],borderWidth:1.5,borderColor:props.theme?'#172238':'#fff'},lineStyle:{width:2.6},data:years.map(y=>year(p,y)[sub.value]??null)}))
 }:{
 grid:{left:0,right:48,top:6,bottom:gov?36:2,containLabel:true},xAxis:{type:'value',show:false},yAxis:{type:'category',inverse:true,axisTick:{show:false},axisLine:{show:false},axisLabel:{margin:13,fontSize:small?11:12.5,width:small?105:152,overflow:'truncate',color:txt},data:a.map(caption)},
 ...(gov?{legend:{bottom:0,textStyle:{color:txt}}}:{}),
 series:(gov?['people','management']:['quota']).map((key,i)=>({name:gov?['全部计划','其中综合管理'][i]:'统考名额',type:'bar',barMaxWidth:gov?11:14,itemStyle:{borderRadius:[2,6,6,2],color:gov?colors[i]:item=>['#2469ea','#357df3','#4998f7','#54b0eb','#4fc3cf','#47c3b3'][item.dataIndex%6]},data:a.map(p=>p[key]),label:{show:true,position:'right',distance:10,fontWeight:600,color:txt,formatter:v=>gov?v.value:(a[v.dataIndex].scope==='差额估算'?'≈':a[v.dataIndex].scope==='合计'?'∗':'')+v.value}}))
 })}
}
let ch,ro
function draw(){if(!chartEl.value||asTable.value||!rows.value.length||noSeries.value)return; if(!ch){ch=ec.init(chartEl.value,null,{renderer:'svg'});ro=new ResizeObserver(()=>{if(!ch)return;ch.resize();ch.setOption(options())});ro.observe(chartEl.value)} ch.setOption(options(),true)}
onMounted(draw);watch([sub,filter,()=>props.theme,rows,asTable],()=>nextTick(draw))
onUnmounted(()=>{ro?.disconnect();ch?.dispose();ch=null})
</script>
<template>
<section class="card figure">
<div class="fighead"><h3>{{gov?'杭州应届硕士职位':line?(sub==='line'?'历年复试分数线':'历年录取人数及建议录取人数'):'2027 统考人数参考'}}</h3>
<div class="seg" v-if="line"><button v-for="t in ['line','count']" :class="{on:sub===t}" @click="sub=t">{{t==='line'?'复试线':'录取人数'}}</button></div>
<label v-else-if="!gov" class="pick"><select v-model="filter" aria-label="选择招生方向"><option v-for="f in opts">{{f}}</option></select><ChevronDown/></label>
</div>
<div class="figinfo">{{gov?'2027 年杭州省考 · 按专业名或所属类别匹配，单位为人':line?'2024 — 2026 入学年 · 单位为'+unit:(full?'单位为人':'部分项目 · 人')+'　≈ 估算　∗ 多方向合计'}}<button @click="asTable=!asTable" :aria-label="asTable?'查看图表':'查看数据表'" :title="asTable?'查看图表':'查看数据表'"><component :is="asTable?ChartNoAxesCombined:Table2" :size="16"/></button></div>
<div class="chart" ref="chartEl" v-show="!asTable&&rows.length&&!noSeries" :style="{height:gov?Math.max(rows.length*44,300)+'px':!line&&full?Math.max(rows.length*42,240)+'px':''}" role="img" :aria-label="gov?'岗位对照':line?'三年趋势':'统考计划'"></div>
<div v-if="noSeries&&!asTable" class="empty">所选项目暂无可核实的{{sub==='line'?'复试线':'录取人数'}}，可切换指标或查看逐年说明。</div>
<div v-if="!rows.length" class="empty">缺少可比较的数据，请换一个项目。</div>
<div class="scroll figtable" v-show="asTable"><table><thead><tr><th>{{gov?'专业':'项目'}}</th><th v-for="h in gov?['总人数','综合管理']:line?years:['人数','口径']">{{h}}</th></tr></thead><tbody>
<tr v-for="(p,i) in rows"><td><a v-if="!gov" :href="'#/project/'+p.id">{{caption(p,i)}}</a><span v-else>{{p.name}}</span></td>
<td v-for="v in gov?[p.people,p.management]:line?years.map(y=>year(p,y)[sub]):[p.quota,scopeLabel(p)]">{{blank(v)}}</td></tr></tbody></table></div>
<div class="hint" v-if="line&&rows.some(p=>p.exam==='816'&&p.school==='上交')">上交控制专硕各方向共用复试线。2026 年拟录人数待核，图中留空。</div>
<div class="hint" v-if="!line&&!gov">相同专业共享计划只计一次，含专项且未拆出普通名额的项目暂不绘入。<template v-if="filter==='智能感知'">上交 08–10 共 24 人，11–12 共 20 人，13–14 共 6 人。</template><template v-if="filter==='机械'">上交机械专硕 88 人含 01、02 和 03。</template></div>
<div class="hint" v-if="line&&sub==='count'">以拟录取为主，含建议录取和第三方统计。各年样本及专项剔除情况见项目说明。空缺不代表零人。</div>
<div v-if="full&&!line&&!gov" class="micro"><a :href="'#/project/'+p.id" v-for="p in rows">{{p.pool?caption(p,0):p.school+' '+p.name}} · {{scopeLabel(p)}} <ArrowUpRight :size="13"/></a></div>
</section>
</template>
