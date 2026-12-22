<script setup>
import {ref,onMounted,onUnmounted} from 'vue'
import {Download,Copy,Check,ChevronDown} from 'lucide-vue-next'
import coach from '../data/coach.json'

const props=defineProps({portable:Boolean,archive:String})
const parts=[['start','下载考研陪练'],['install','安装与验证'],['examples','场景与使用示例'],['records','保留学习记录']]
const current=ref('start'), copied=ref(-1), manual=ref(-1)
let reset
function reflect(){
 current.value=parts.filter(([key])=>document.getElementById('ai-'+key)?.getBoundingClientRect().top<=132).at(-1)?.[0]||'start'
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-5)current.value='records'
}
function repeat(event,key){
 if(event.currentTarget.hash===location.hash)document.getElementById('ai-'+key)?.scrollIntoView({block:'start'})
}
async function copyExample(event,i){
 const el=event.currentTarget.closest('.aiExample').querySelector('.aiPrompt')
 clearTimeout(reset)
 copied.value=manual.value=-1
 try{
  await navigator.clipboard.writeText(coach.examples[i].prompt)
  copied.value=i
  reset=setTimeout(()=>{copied.value=-1},2600)
 }catch{
  const selection=window.getSelection()
  if(selection){
   const range=document.createRange()
   range.selectNodeContents(el)
   selection.removeAllRanges()
   selection.addRange(range)
  }
  manual.value=i
 }
}
onMounted(()=>{
 if(!props.portable){reflect();window.addEventListener('scroll',reflect,{passive:true})}
})
onUnmounted(()=>{clearTimeout(reset);window.removeEventListener('scroll',reflect)})
</script>

<template>
<div :class="portable?'aiPortable':'adviceLayout aiPage'">
 <aside v-if="!portable" class="noteRail" aria-label="AI 学习助手目录">
  <h2>本页目录</h2>
  <a v-for="([key,title],i) in parts" :key="key" :href="'#/ai/'+key" :class="{current:key===current}" :aria-current="current===key?'location':undefined" @click="repeat($event,key)"><span>0{{i+1}}</span>{{title}}</a>
  <div class="noteLinks"><a href="#/python">查看 Python 试学 →</a><a href="#/home/top10">回到择校 Top 10 →</a></div>
 </aside>
 <component :is="portable?'div':'article'" :class="['aiCoach',{letter:!portable}]" id="ai-start">
  <div class="dateline"><span>01　AI 学习助手</span><i></i>Codex Skill · 统考备考</div>
  <component :is="portable?'h3':'h1'">{{coach.title}}</component>
  <p><strong>这周只有三个晚上，数学和专业课怎么排？</strong>把可用时间、卡住的题或上周的学习记录交给考研陪练，它会按你的实际进度安排下一步。想在机械和控制之间选一个，也可以让它带你做两次等时试学。</p>
  <p>把考研陪练安装到电脑后，在 Codex 里和它对话。这个网页提供下载和示例，不收集你的成绩或作答。</p>
  <div class="aiDownload">
   <a :href="archive||'./downloads/'+coach.name+'.zip'" :download="coach.name+'.zip'"><Download :size="17"/>下载考研陪练 Skill</a>
   <small>ZIP · 约 35 KB</small>
   <a class="aiSource" href="https://github.com/lixymiracle/ZJU-Kaoyan-Guide/tree/main/skills/kaoyan-coach" target="_blank" rel="noopener">查看包内文件 ↗</a>
  </div>
  <p class="sourceLine">包内有 4 份 Python 练习、Top 10 路线、2024–2026 年招生表和一份空白学习记录模板。练习与 Python 试学页相同，无需重复下载。{{portable?'转发版已内嵌 ZIP，离线可保存。':''}}</p>
  <div class="aiShortcuts" v-if="!portable">
   <a href="#/ai/install" @click="repeat($event,'install')">第一次安装 ↓</a><a href="#/ai/examples" @click="repeat($event,'examples')">已装好，直接看示例 ↓</a>
  </div>

  <div id="ai-install" class="aiBlock">
   <h3><span>02</span>安装与验证</h3>
   <p>以下是电脑本地安装方法。先按<a href="https://learn.chatgpt.com/docs/quickstart" target="_blank" rel="noopener">官方入门指南 ↗</a>准备好 Codex。只用它排计划和讲题时，无需先装 Python。</p>
   <ol class="aiSteps">
    <li>
     <b>解压并找到正确的文件夹</b>
     <p>打开 <code>kaoyan-coach.zip</code>，解压到临时位置。找到直接包含 <code>SKILL.md</code> 的那层 <code>kaoyan-coach</code> 文件夹，保留与 <code>SKILL.md</code> 同级的 <code>agents</code>、<code>references</code> 和 <code>assets</code>。先读一下说明，确认内容符合预期。</p>
    </li>
    <li>
     <b>按操作系统放好整个文件夹</b>
     <p>选择运行 Codex 的系统。若目标目录不存在，先建 <code>.agents</code>，再在里面建 <code>skills</code>。已有同名文件夹时，先备份自己的改动。</p>
     <details class="aiInstall">
      <summary>Windows 本机<ChevronDown :size="16"/></summary>
      <p>按 Win + E 打开文件资源管理器，在地址栏输入 <code>%USERPROFILE%</code> 并回车。进入 <code>.agents</code> 下的 <code>skills</code> 文件夹，把解压后的 <code>kaoyan-coach</code> 整个放进去。</p>
      <div class="aiPath"><small>核对文件位置</small><code>%USERPROFILE%\.agents\skills\kaoyan-coach\SKILL.md</code></div>
     </details>
     <details class="aiInstall">
      <summary>macOS<ChevronDown :size="16"/></summary>
      <p>在访达按 ⇧⌘G，输入 <code>~/.agents/skills</code>。如果没有该目录，打开终端运行 <code>mkdir -p ~/.agents/skills</code>，再回到访达打开该位置。把整个 <code>kaoyan-coach</code> 文件夹拖进去。</p>
      <div class="aiPath"><small>核对文件位置</small><code>~/.agents/skills/kaoyan-coach/SKILL.md</code></div>
     </details>
     <details class="aiInstall">
      <summary>Linux 或 WSL<ChevronDown :size="16"/></summary>
      <p>在运行 Codex 的 Linux 环境打开终端，用 <code>mkdir -p ~/.agents/skills</code> 创建目录。把解压后的整个文件夹复制到该目录中。使用 WSL 时，目标是 WSL 内的用户主目录。</p>
      <div class="aiPath"><small>核对文件位置</small><code>~/.agents/skills/kaoyan-coach/SKILL.md</code></div>
     </details>
    </li>
    <li>
     <b>确认能选到考研陪练</b>
     <p>在 Codex 命令行或 IDE 扩展里输入 <code>/skills</code> 或键入 <code>$</code>，查找 <code>kaoyan-coach</code>。选中后，试着发送下面第一条示例。若用 ChatGPT 桌面端，先在侧栏的 Skills 中确认可见，再用 <code>@</code> 选择技能并发送示例正文。</p>
     <p class="sourceLine">没找到时，检查是否把文件夹重复嵌套了两层、是否放到了当前用户目录，再重启 Codex。<a href="https://learn.chatgpt.com/docs/build-skills" target="_blank" rel="noopener">OpenAI 官方 Skill 说明 ↗</a></p>
    </li>
   </ol>
  </div>

  <div id="ai-examples" class="aiBlock">
   <h3><span>03</span>六种适用场景，挑一条试试</h3>
   <p>示例按浙大车辆工程本科、准备 2028 年入学统考编写。复制到 Codex 后，把时间、目标院校和进度改成自己的。想先练习，可以明确要求“只给一个提示，等我回答”。</p>
   <div class="aiExample" v-for="(example,i) in coach.examples" :key="example.title">
    <div class="aiExampleHeading">
     <b>{{example.title}}</b>
     <button type="button" class="aiCopy" :aria-label="'复制示例 · '+example.title" @click="copyExample($event,i)">
      <Check v-if="copied===i" :size="15"/><Copy v-else :size="15"/><span aria-live="polite">{{copied===i?'已复制':'复制示例'}}</span>
     </button>
    </div>
    <p class="sourceLine">{{example.guide}}</p>
    <p class="aiPrompt">{{example.prompt}}</p>
    <p class="sourceLine" role="status" v-if="manual===i">浏览器未允许自动复制。请用 Ctrl + C 或 ⌘C 复制这段文字，手机上可长按复制。</p>
   </div>
  </div>

  <div id="ai-records" class="aiBlock">
   <h3><span>04</span>下次复盘，怎样接着上次学？</h3>
   <p>把包里的 <code>assets/学习记录模板.md</code> 复制到个人学习文件夹。每周记下实际用时、卡住的第一步和隔天能否独立重做。下次在 Codex 中打开这份记录或贴出最近一条，再让陪练调整计划。</p>
   <p>学习记录由你保管。发题目前先遮住姓名、学号和准考证号。不要把个人记录提交到公开仓库。</p>
   <p class="sourceLine">历史分布只能帮助复盘。比较学校前先核对考试科目与名单口径，2028 年报考条件和名额以当届官方公告为准。</p>
   <div class="aiShortcuts"><a :href="portable?'#note-python':'#/python'">查看 Python 试学</a><a :href="portable?'#note-scores':'#/home/scores'">查看三年招生数据</a><a :href="portable?'#note-ai':'#/ai'" @click="repeat($event,'start')">回到下载入口 ↑</a></div>
  </div>
 </component>
</div>
</template>

<style>
.aiEntry{margin-top:14px;scroll-margin-top:90px;font-size:15px}
.aiEntry>a{font-weight:600}
.aiFold>summary{font-size:15px;line-height:1.7;font-weight:600;color:var(--blue);cursor:pointer;padding:9px 0}
.aiCoach .aiBlock,.aiCoach#ai-start{scroll-margin-top:88px}
.aiPortable .aiCoach#ai-start,.aiPortable .aiBlock,#note-ai:has(.aiFold){scroll-margin-top:25px}
.aiPage .aiCoach h1{margin-bottom:13px}
.aiCoach .aiBlock{margin-top:36px}
.aiCoach .aiBlock h3{font-size:22px;display:flex;align-items:baseline;gap:13px;margin:0 0 10px}
.aiCoach .aiBlock h3>span{font:italic 20px Georgia,serif;color:var(--blue)}
.aiCoach .aiDownload,.aiCoach .aiShortcuts{display:flex;align-items:center;flex-wrap:wrap;gap:8px 17px;font-size:14px}
.aiCoach .aiDownload{margin:18px 0 8px}
.aiCoach .aiDownload a[download]{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--blue);padding:7px 14px;background:var(--blue);color:var(--paper);border-radius:5px;font-weight:600;font-size:15px}
.aiCoach .aiDownload a[download]:hover{background:var(--hover);color:var(--paper)}
.aiCoach .aiDownload a svg{margin-bottom:0;width:17px;height:17px}
.aiCoach .aiShortcuts{margin:13px 0 0}
.aiCoach .aiShortcuts a,.aiCoach a.aiSource{border:none;font-weight:550}
.aiCoach .aiShortcuts a:hover,.aiCoach a.aiSource:hover{text-decoration:underline;text-underline-offset:3px}
.aiCoach .aiSteps{list-style:none;margin:12px 0;padding:0;counter-reset:step}
.aiCoach .aiSteps li{counter-increment:step;position:relative;padding:14px 0 12px 36px;border-top:1px solid var(--line);margin:0;font-size:15px;line-height:1.75}
.aiSteps li::before{content:counter(step);position:absolute;left:0;top:15px;border:1px solid var(--rule);border-radius:50%;width:23px;height:23px;display:grid;place-items:center;font:italic 16px Georgia,serif;color:var(--blue)}
.aiSteps li>p,.aiInstall p{margin:6px 0 9px;text-align:left}
.aiCoach code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;letter-spacing:0;padding:2px 4px;overflow-wrap:anywhere}
.aiInstall{border-block-end:1px solid var(--line)}
.aiInstall:first-of-type{border-block-start:1px solid var(--line);margin-top:12px}
.aiInstall summary{display:flex;justify-content:space-between;align-items:center;padding:9px 4px;color:var(--blue);list-style:none;font-weight:550}
.aiInstall summary::-webkit-details-marker{display:none}
.aiInstall[open] summary svg{transform:rotate(180deg)}
.aiPath{padding:9px 13px;background:var(--faint);margin-bottom:13px;overflow-wrap:anywhere}
.aiPath small{display:block}
.aiPath code{padding:0}
.aiExample{padding:14px 0;break-inside:avoid;border-top:1px solid var(--line);line-height:1.7}
.aiExampleHeading{display:flex;align-items:center;justify-content:space-between;gap:10px}
.aiCoach .aiExample p.sourceLine{margin:3px 0 9px}
.aiCopy{color:var(--blue);padding:4px 2px;flex:none;min-height:32px;font-size:14px;font-weight:560}
.aiCopy:hover{text-decoration:underline;text-underline-offset:3px}
.aiCoach p.aiPrompt{margin:0;border-left:2px solid var(--blue);background:var(--faint);padding:11px 14px;text-align:left;font-size:15px;letter-spacing:0;line-height:1.8;user-select:text;overflow-wrap:anywhere}
.aiCoach :is(a,button,summary):focus-visible,.aiFold>summary:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
@media(max-width:800px){
 .aiCoach .aiBlock,.aiCoach#ai-start,.aiEntry{scroll-margin-top:69px}
 .aiCoach .aiBlock{margin-top:29px}
 .aiCoach .aiBlock h3{font-size:19px;gap:10px}
 .aiCoach .aiBlock h3>span{font-size:18px}
 .aiCoach .aiSteps li{padding-left:30px;font-size:14px}
 .aiCoach .aiShortcuts{font-size:13px;gap:5px 14px}
 .aiCoach .aiExampleHeading{font-size:16px;line-height:1.5}
 .aiCoach .aiCopy{font-size:13px}
 .aiCoach .aiDownload{gap:9px 12px}
 .aiCoach p.aiPrompt{font-size:14px}
 .aiCoach .aiInstall summary{padding:12px 2px}
 .aiCoach .aiPath{padding:8px}
}
@media print{.aiCoach .aiCopy,.aiCoach .aiShortcuts{display:none}}
</style>
