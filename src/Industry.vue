<script setup>
import {degree} from './degrees'
import {programs} from './base'

const choices = programs.filter(p => p.industry)
const schools = new Set(choices.map(p => p.school))
</script>

<template>
<section id="note-industry">
  <h2><span>09</span>看重汽车、机器人或制造业，还有哪些学校可选？</h2>
  <p><strong>优先比较上表的 7 所高校和 12 家中科院院所。</strong>如果学校综合层次是硬条件，可以<a href="#/home/mechanical">跳到上交机械与浙大车辆所的比较</a>。愿意为具体岗位、导师或就业城市放宽范围，再看同济大学、哈尔滨工业大学（深圳）、西安交通大学、北京理工大学、华中科技大学和北京航空航天大学。</p>
  <p>先选想做的工作，再看哪门专业课能接上本科基础。想做底盘控制，可从同济 825 入手。喜欢整车结构和受力分析，可比较同济 808 与北理工 848。想做机器人关节和传动，先试哈工大深圳 939 或西交 861。更想研究机器人如何跟踪轨迹，再看华中科大 829 和北航 833。</p>
  <figure class="industryMatrix">
    <figcaption>{{schools.size}} 所行业特色高校的 {{choices.length}} 项报考选择</figcaption>
    <p class="sourceLine">初试按 2027 年目录列出，公共课栏省略政治。含推免、专项或联培的计划须按报考条件和培养地点再拆分。哈工大深圳列出的 2026 年人数是当年复试阶段计划，2027 年名额待核。报考前请查 2028 年入学招生目录。</p>
    <table aria-label="六所行业特色高校的专业方向、初试科目、名额口径和报考建议">
      <thead>
        <tr><th scope="col">学校与方向</th><th scope="col">初试科目</th><th scope="col">名额及口径</th><th scope="col">选择建议</th></tr>
      </thead>
      <tbody>
        <tr v-for="(p,i) in choices" :key="p.id" :class="{newSchool:i > 0 && p.school !== choices[i-1].school}">
          <th scope="row">
            <a :href="'#/project/'+p.id">{{p.school}} · {{p.name}}</a>
            <small>{{p.code}} · {{degree(p)}} · {{p.dept}}</small>
          </th>
          <td>
            <span class="industryField" aria-hidden="true">初试</span>
            <div>{{p.exam}} {{p.subject}}<small>{{p.public}}</small></div>
          </td>
          <td>
            <span class="industryField" aria-hidden="true">名额</span>
            <div>{{p.seats}}</div>
          </td>
          <td>
            {{p.reason}}
            <small v-if="p.links.length > 1">
              <a v-for="[label,url] in p.links.slice(1)" :key="url" :href="url" target="_blank" rel="noopener">{{label}} ↗</a>
            </small>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="sourceLine">同济汽车与能源学院目录中的 256 人是上年全院实际招生人数，包含推免生和各类专项。西交机械专硕的 256 人是当年专业基本计划，含 1 名退役大学生士兵计划。这两个数字都不能直接用于估算普通统考录取机会。<a href="https://yzbm.tongji.edu.cn/zsml/sszsml/zsmlZy/2027/180" target="_blank" rel="noopener">同济计划说明 ↗</a>　<a href="https://yzbm.xjtu.edu.cn/zsml/sszsml/detailtk/Ppu8Tbrbt8BWT%207TDfLD%40g%3D%3D" target="_blank" rel="noopener">西交普通招考目录 ↗</a></p>
  </figure>
</section>
</template>

<style>
#note-industry .industryMatrix{break-inside:auto}
#note-industry .industryField{display:none}
#note-industry th,#note-industry td{font-size:14px;line-height:1.6;text-align:left;vertical-align:top;padding:11px 6px}
#note-industry thead th{font-size:13px}
#note-industry th:first-child{width:28%;padding-left:0}
#note-industry thead th:nth-child(2){width:20%}
#note-industry thead th:nth-child(3){width:21%}
#note-industry th:last-child,#note-industry td:last-child{padding-right:0}
#note-industry td:last-child{color:var(--ink);font-weight:400}
#note-industry small{display:block;font-size:12px;font-weight:400;line-height:1.55;color:var(--muted);margin-top:3px}
#note-industry table a{border:0}
#note-industry table a:hover{text-decoration:underline;text-underline-offset:3px}
#note-industry small a{display:inline-block;margin-right:8px}
#note-industry tr{break-inside:avoid}
#note-industry .newSchool{border-top:1.5px solid var(--rule)}
@media screen and (max-width:760px){
  #note-industry table,#note-industry tbody,#note-industry tr{display:block}
  #note-industry thead{position:absolute;left:0;width:100%;height:1px;overflow:hidden;clip-path:inset(50%)}
  #note-industry tr{padding:14px 0;border-bottom:1px solid var(--line)}
  #note-industry th:first-child,#note-industry td{display:block;width:auto;border:0;padding:0}
  #note-industry th:first-child{font-size:16px}
  #note-industry td{margin-top:7px}
  #note-industry td:not(:last-child){display:grid;grid-template-columns:2.2em minmax(0,1fr);gap:8px}
  #note-industry .industryField{display:block;color:var(--muted);font-size:13px}
  #note-industry td:nth-child(2) small{display:inline-block;margin:0 0 0 8px}
}
@media print{
  #note-industry th,#note-industry td,#note-industry thead th{font-size:9pt;padding:6pt 3pt}
  #note-industry small{font-size:8pt}
}
</style>
