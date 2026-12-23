import fs from 'node:fs'

const study=JSON.parse(fs.readFileSync('data/python.json','utf8'))
export const site='https://lixymiracle.github.io/ZJU-Kaoyan-Guide/'
export const plotUrl='https://raw.githubusercontent.com/lixymiracle/ZJU-Kaoyan-Guide/main/src/cruise.png'
const link=(label,url)=>'['+label+']('+url+')'
const download=(label,file)=>link(label,site+'downloads/'+file)
const projects=new Map(study.projects.map(p=>[p.key,p]))

export function pythonStudy(picks){
 const routes=[...picks.items,...picks.extra.filter(t=>study.routes[t.id])].map(({id,short},i)=>{
   const [num,keys,task]=study.routes[id]
   const steps=keys.map(k=>projects.get(k)).map(p=>link(p.short,p.example))
   return '| '+(i<picks.items.length?i+1:'补')+' · '+short+' | 练习 '+num+' → '+steps.join(' → ')+' | '+task+' |'
 })
 return [
  '## '+study.title,'',study.intro,'',
  '**'+download('下载 Python 练习包',study.bundle)+'**　'+study.filesNote,'',
  study.setup+' '+link('Jupyter 安装说明','https://jupyter.org/install'),'',
  '~~~sh',...study.commands,'~~~','',study.tip,'',
  '| 下载练习 | 预计用时 | 任务与结果核对 |','|---|---|---|',
  ...study.exercises.map(e=>'| '+download(e.file.slice(0,2)+' '+e.name,e.file)+' | '+e.time+' 分钟 | '+e.task+e.check+' |'),'',
  '## 上坡定速巡航　先读图，再调参数','',
  '![练习 04 的车速与驱动力曲线]('+plotUrl+')','',study.plot,'',
  '上图为车速，下图为驱动力。橙线代表 P，蓝线代表 PID。数据来自练习的简化模型，参数仅供仿真。','',
  '### 大三寒假，四周怎么安排？','',study.budget,'',
  '| 周次 | 主题 | 本周任务 |','|---|---|---|',
  ...study.weeks.map(([time,name,task],i)=>'| 第 '+(i+1)+' 周 · '+time+' 小时 | '+name+' | '+task+' |'),'',
  '## 七个 GitHub 项目，从哪一节开始？','',study.notes,'',
  ...study.projects.flatMap(p=>[
   ...(p.key==='robot'?['## 进阶选读　车辆控制、机器学习与数字电路','',
    '三项中选一个即可。想看车辆怎样转弯，选纯追踪。想从数据里找规律，选回归。想看算法如何变成逐拍工作的电路，选计数器。首次运行先保留默认参数，再改一处，对照结果。','']:[]),
   '### '+link(p.name,p.url)+'　'+p.level+' 级 · '+p.hours+' 小时 · '+p.language,'',
   link(p.entry,p.example)+'　'+p.path+p.task,'',
   '**提醒**　'+p.pitfall,''
  ]),
  '> **试学结束后**　保存原始结果和修改后的结果，标出你写的代码。能独立解释一处失败以及修正过程，比只保留一张成功的截图更有用。','',
  '## Top 10 各自适合怎么学？','',study.routeIntro,'',
  '| 院校与方向 | 练习与项目入口 | 试学任务 |','|---|---|---|',...routes,'',
  '把修改前后的图或测试结果放在一起，试着向同学讲清参数、变化和原因。能独立重做又想继续追问的方向，值得再花时间看专业课和导师课题。控制原理、机械设计、408、经济学、数字电路和各校上机考试都要单独准备。'
 ].join('\n')
}
