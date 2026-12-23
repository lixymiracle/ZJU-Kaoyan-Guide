<script setup>
import RatingRows from './RatingRows.vue'
import {mainRatings,moreRatings,comparison,featured,moreCount} from './ratings'
</script>

<template>
<section id="note-difficulty" class="grades">
<h2><span>03</span>报考难度怎么判断？</h2>
<p><strong>推荐顺序看适不适合，星级看要承担多大风险。</strong>下表按 Top 10 排列。第 4 名只评浙大软院软件工程。第 5 名北大软微的软件工程与人工智能统一排名，分两行看准备重点。</p>
<div class="ratingHelp">以浙大 2024 级车辆本科必修课为起点，假设还没系统学过 408。四项各打 1–5 分，越高越难。综合星级衡量备考与招生风险，和推荐顺序分开看。<b>点开任一行看理由和出处。</b></div>
<RatingRows :rows="mainRatings"/>
<p class="sourceLine">* 表示资料不全或参考相近样本。浙大软院按未系统学过 408 评 5 星。四科基础扎实、能独立限时编程时，可按 4 星准备。北大软微 03 暂评 5 星。803 书目较集中，分方向录取分布缺失，跨考还需补电路设计和验证。浙大集电的制造方向已换专业课，旧卷分数仅供了解往年竞争。</p>
<p><strong>先研院与上交机械的 3 星都有前提。</strong>先研院适合能讲清建模、实现和验证过程，愿意去基地实践的同学。报上交机械 01 还要考虑临港班。只接受校本部，我会按 4 星准备。</p>
<details class="ratingMore">
  <summary>其他五个常见选择<span>车辆、上交控制、清深、复旦与中科大计算机</span></summary>
  <p class="sourceLine">能源动力 01 评的是四所共用的初试，若只接受车辆所，按 5 星准备。上交控制缺 2026 年分方向拟录结果，复旦 803 缺同卷历史。</p>
  <RatingRows :rows="comparison"/>
</details>
<h3>清北和中科院，哪些值得冲？</h3>
<p>想做电机驱动，先试北京电工所的 837 电路原理。北大先进制造与机器人学院的机械专硕考 408，清华控制与智能考 827 电路原理。想继续用自控基础，先比较北京自动化所和深圳先进院的 857。上海技物所的精密传感与自动控制方向考 859 信号与系统。</p>
<RatingRows :rows="featured" extra/>
<p class="sourceLine">计算所、软件所和上海微系统所等项目见<a href="#/home/schools">7 所高校与 12 家院所对照</a>和下方分组。联培转入比例高、样本过小时，初试竞争分项暂留待核。单列计划很少时，星级反映的是名额变化风险，无法据此推算报录比。</p>
<details class="ratingMethod">
  <summary>这五颗星怎么评？<span>课程基础、评分尺度和分档规则</span></summary>
  <div class="methodText">
    <p>我参考了<a href="https://zjusuee.github.io/courses/routes/Vehicles/2025/" target="_blank" rel="noopener">适用于 2024 级的车辆课程表（学生整理）↗</a>。传热学（甲）3.5 学分，设计与制造系列合计 8 学分，自动控制理论 3 学分。408 的四门课都未单列为专业必修。个人成绩、选修和项目经历还要自己对照。</p>
    <p>四个分项都用 1 至 5 分。1 表示可直接复用已有能力，2 表示少量补充，3 表示需要常规专项训练，4 表示有明显难点，5 表示需要集中投入或承担较大竞争风险。</p>
    <dl>
      <dt>专业课</dt><dd>看目标卷的广度、推导深度和限时完成难度。同一张试卷用相同的分数。</dd>
      <dt>初试竞争</dt><dd>看同卷复试线、入围排位、拟录分布及波动。缺乏可比证据就标待核，不用招生计划推算竞争强度。</dd>
      <dt>复试</dt><dd>看计分权重和额外任务。项目面试、另加笔试、限时编程或多门跨专业考核，准备要求依次增加。</dd>
      <dt>跨考成本</dt><dd>看必修课之外要补多少知识和实践。比如 833 仍有综合题，但车辆学生已学过传热，跨考成本可以低于试卷本身的难度。</dd>
    </dl>
    <p><strong>综合难度按主要风险分档。</strong>为避免把考试内容和补课量重复计算，四项不取平均分。以下是给这个本科背景的个人判断，不能用来推算录取率。</p>
    <dl>
      <dt>5 星 · 冲刺</dt><dd>初试竞争或跨考成本达到 5 分，或 2027 年统考计划（含共享计划）或推免后估算差额仅为个位数。小规模招生按高风险处理，计划数仍会变。</dd>
      <dt>3 星 · 相对稳妥</dt><dd>四项都有直接依据，初试竞争不高于 3 分，最多一项达到 4 分及以上，且未触发冲刺条件。上交要能接受临港且熟悉机械设计，先研院要能讲清项目且接受基地实践。</dd>
      <dt>4 星 · 难度较高</dt><dd>其余选项先放在这一档。先用限时题检验短板，再核对培养安排。有待核项时只供初筛，先查清缺失信息。</dd>
    </dl>
    <p>年份按入学年。2024–2026 年为历史样本，2027 年为目录参考。报名之前要用 2028 年的招生目录、普通统考名额及复试办法重新判断。</p>
  </div>
</details>
<details class="ratingMore">
  <summary>再看其余 {{moreCount}} 个项目<span>含上交联培、其他院所及六校行业备选</span></summary>
  <div class="moreIntro">不同学院的 408 初试科目相同，复试要求可能不同。这里统一按车辆本科尚未系统补过四科来评。带星号的项目有分项待核或采用相近样本，请结合方向名额和复试办法判断。</div>
  <div v-for="[title,rows] in moreRatings" :key="title" class="ratingGroup">
    <h3>{{title}} <small>{{rows.length}} 项</small></h3>
    <RatingRows :rows="rows" extra/>
  </div>
</details>
</section>
</template>
