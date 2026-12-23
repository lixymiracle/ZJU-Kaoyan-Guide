<script setup>
import {degree} from './degrees'
import {ChevronDown} from 'lucide-vue-next'
import {dimensions} from './ratings'
import {exam,scopeLabel,plan,year} from './base'
defineProps({rows:Array,extra:Boolean})
</script>

<template>
<div class="ratingList" :class="{extra}">
  <div class="ratingHead" aria-hidden="true">
    <span>项目 · 专业课代码</span>
    <span v-for="d in dimensions">{{d}}</span>
    <span>综合难度</span><span>难度分档</span>
  </div>
  <details v-for="g in rows" :key="g.id" class="ratingItem" :id="'rating-'+g.id" :data-level="g.level">
    <summary>
      <span class="ratingName"><i v-if="g.rank" class="gradeNo">{{g.rank}}</i>{{g.label}}<small v-if="g.id!=='c-ustc-cs'">{{g.p.exam}}</small></span>
      <span v-for="(v,i) in g.values" class="ratingVal" :class="{high:v===5,pending:v==null}" :aria-label="dimensions[i]+' '+(v==null?'待核':v+' 分')">
        <span>{{dimensions[i]}}</span>{{v??'待核'}}
      </span>
      <span class="ratingStars" role="img" :aria-label="'综合难度 '+g.level+' 星，满分 5 星'">{{g.stars}}</span>
      <span class="ratingTier">{{g.tier}}<sup v-if="g.provisional" title="资料不全，分档暂评">*</sup></span>
      <ChevronDown aria-hidden="true" class="ratingArrow"/>
      <span class="ratingWhy">{{g.reason}}</span>
    </summary>
    <div class="ratingDetails">
      <div class="ratingMeta">{{g.p.school}} · {{g.p.dept}}　{{g.p.code}} · {{degree(g.p)}} · {{g.p.name}}<br>{{g.p.public||exam(g.p)}}{{g.p.public?' · '+g.p.exam:''}} {{g.p.subject}}</div>
      <dl v-if="g.paper">
        <template v-for="(k,i) in ['paper','entry','interview','gap']">
          <dt>{{dimensions[i]}}</dt><dd>{{g[k]}}</dd>
        </template>
        <dt>我的建议</dt><dd>{{g.choice}}</dd>
      </dl>
      <dl v-else>
        <dt>2027 参考</dt><dd>{{g.p.quota==null?'本方向普通统考名额待核':scopeLabel(g.p)+' '+plan(g.p)}}。{{g.p.notes}}</dd>
        <template v-if="year(g.p,2026).info"><dt>2026 记录</dt><dd><template v-if="year(g.p,2026).line">复试线 {{year(g.p,2026).line}} 分。</template>{{year(g.p,2026).info}}</dd></template>
        <dt>复试准备</dt><dd>{{g.p.retest}}</dd>
        <dt>课程缺口</dt><dd v-if="g.p.bridge">{{g.p.bridge}}</dd><dd v-else-if="g.p.exam==='408'">程序设计只是起点，仍需补数据结构、组成原理、操作系统和网络。若已系统学过四科，先拿上机和同卷成绩重新判断。</dd>
        <dd v-else-if="g.p.exam==='857'">国科大 857 以建模、时域、根轨迹、频域、校正及线性离散系统为主。车辆自控可打底，优先检验离散系统题。</dd>
        <dd v-else-if="g.p.subject==='热工基础'">工程热力学和传热学都能复用。分别试一题热力循环和换热计算，按目标学校的题型补缺口。</dd>
        <dd v-else-if="g.p.subject.startsWith('机械设计')">从机构设计、受力分析和零件强度出发，核对目标卷侧重的设计计算和作图范围。</dd>
        <dd v-else-if="g.p.exam==='837'">从电工电子学过渡到电路原理，先补节点电压法、动态电路和正弦稳态分析，再练三相电路。电机、电力电子另用于专业衔接。</dd>
        <dd v-else-if="g.p.exam==='893'">从理论力学、材料力学和流体力学的建模题入手，按力学所当年考纲核对题型。能做数值仿真也要能独立列出方程与边界条件。</dd>
        <dd v-else-if="g.p.subject==='电路原理'">先试做电路网络、动态响应与交流稳态题，电工电子基础需要专门补强。</dd>
        <dd v-else-if="g.p.exam==='833'">本科传热、工程热力学和流体力学都能复用。用综合换热题检查独立解题速度。</dd>
        <dd v-else-if="['822','816','817','845','865'].includes(g.p.exam)">从车辆动力学和自动控制理论出发，先做系统建模和频域分析题，再按目标考纲核对现代控制范围。</dd>
        <dd v-else>本科电工电子能提供部分基础。先测频谱和系统响应，再核对本校试卷是否还考电路、滤波或电磁场。</dd>
        <dt>分档依据</dt>
        <dd>{{g.values[3]===5?'从车辆必修课起步，新增课程较多，先按冲刺准备。':g.fewSeats?'计划或推免后估算差额仅为个位数，变动一两人就会明显影响选择。':'需单独补课或准备复试，现有信息不足以把它当作相对稳妥的选项。'}}{{g.provisional?'资料不全，报名前要补查对应方向的名单和办法。':''}}</dd>
      </dl>
      <div class="ratingSources"><span>查原文</span><a v-for="[name,url] in g.sources" :href="url" target="_blank" rel="noopener">{{name}} ↗</a></div>
    </div>
  </details>
</div>
</template>
