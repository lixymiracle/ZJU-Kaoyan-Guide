import { build,createServer } from 'vite'
import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
const { output }=(await build({define:{"process.env.NODE_ENV":JSON.stringify("production")},configFile:false,publicDir:false,plugins:[vue()],build:{write:false,lib:{entry:'src/local.js',formats:['iife'],name:'LocalGuide'},cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}}))[0]
const js=output.find(x=>x.type==='chunk').code
const css=output.filter(x=>x.fileName.endsWith('.css')).map(x=>x.source).join('\n')
const html='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>给浙大车辆同学的考研建议</title><link rel="icon" href="icon.svg"><style>'+css+'</style></head><body><div id="app"></div><script>'+js.replaceAll('</script','<\\/script')+'</script></body></html>'
const out='site/.vitepress/dist'
// The local edition has no external scripts or file-scheme subrequests.
const bundle={}
const mime={ipynb:'application/x-ipynb+json',zip:'application/zip',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',pdf:'application/pdf',md:'text/markdown;charset=utf-8',csv:'text/csv;charset=utf-8'}
for(const [name,desc,file] of JSON.parse(fs.readFileSync('data/files.json','utf8'))){
 bundle[file]=[mime[file.split('.').pop()],fs.readFileSync('site/public/downloads/'+file).toString('base64')]
}
function localLinks(files){
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[download]')
  if(!a)return
  const file=a.getAttribute('href').split('/').pop()
  if(!Object.hasOwn(files,file))return
  e.preventDefault()
  const [type,data]=files[file]
  const blob=new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type})
  const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=a.getAttribute("download")||file
  document.body.append(l);l.click();l.remove()
  setTimeout(()=>URL.revokeObjectURL(l.href),60000)
 },true)
}
const logo='data:image/svg+xml;base64,'+fs.readFileSync('site/public/icon.svg').toString('base64')
const rendered=fs.readFileSync(out+'/index.html','utf8')
const shell=rendered.match(/<div id="app">[\s\S]+?<\/div>\s*<script>window\.__VP_HASH_MAP__/)[0].split('<script>window.__VP_HASH_MAP__')[0]
const complete=()=>html.replace('<div id="app"></div>',()=>shell).replaceAll('./icon.svg',logo).replace('href="icon.svg"','href="'+logo+'"').replace('</body>', '<script>('+localLinks.toString()+')('+JSON.stringify(bundle)+')</script></body>')
fs.mkdirSync('preview',{recursive:true})



// Keep the forwarding copy self-contained and readable even in a viewer that disables scripts.
const [{output:small}]=await build({
  define:{"process.env.NODE_ENV":JSON.stringify("production")},configFile:false,publicDir:false,plugins:[vue()],
  build:{write:false,lib:{entry:'src/short.js',formats:['iife'],name:'ShortNote'}}
})
const enhance=small.find(x=>x.type==='chunk').code.replaceAll('</script','<\\/script')
const programs=JSON.parse(fs.readFileSync('data/programs.json','utf8'))
const primary=id=>programs.find(p=>p.id===id).links[0][1]
const refs=[
 ['浙大车辆课程表（学生整理）','https://zjusuee.github.io/courses/routes/Vehicles/2025/'],
 ['浙大能源分组办法','http://www.doe.zju.edu.cn/2026/0319/c73361a3142475/page.htm'],
 ['浙大 845 考纲','http://cse.zju.edu.cn/2026/0929/c39336a3210568/page.htm'],
 ['上交复试及培养安排','https://me.sjtu.edu.cn/YanJS/mainnotice/7636.html'],
 ['上交招生目录','https://yzb.sjtu.edu.cn/post/3772'],
 ['复旦招生目录','https://gsas.fudan.edu.cn/sszsml2027/index.html'],
 ['浙江省考专业参考目录','https://webs.nuist.edu.cn/_s98/2026/1216/c5510a304799/page.psp']
]
const footnotes=refs.map(([label,link])=>'<a href="'+link+'" target="_blank" rel="noopener">'+label+' ↗</a>').join('　')
// Render both tools as ordinary, readable HTML before adding optional interactivity.
async function learningSections(){
 const server=await createServer({configFile:false,publicDir:false,plugins:[vue()],server:{middlewareMode:true,ws:false,hmr:false,watch:null}})
 try{
   const {default:Study}=await server.ssrLoadModule('/src/PythonStudy.vue')
   const cruise='data:image/png;base64,'+fs.readFileSync('src/cruise.png').toString('base64')
   const studyHTML=await renderToString(h(Study,{portable:true,cruise}))
   const {default:Coach}=await server.ssrLoadModule('/src/AiCoach.vue')
   const coachHTML=await renderToString(h(Coach,{portable:true}))
   const python='<details class="pyFold" id="py-fold"><summary>Python 试学 · 7 个项目、4 份练习和 Top 10 路线</summary><div id="py-reader">'+studyHTML+'</div></details>'
   const ai='<div id="note-ai"><details class="aiFold" id="ai-fold"><summary>AI 学习助手 · 考研陪练下载、安装和使用示例</summary><div id="ai-reader">'+coachHTML+'</div></details></div>'
   return {python,ai}
 }finally{await server.close()}
}
const folded=await learningSections()
const article=shell.match(/<main>[\s\S]+?<\/main>/)[0]
 .replace(/<div class="pyEntry">[\s\S]*?<\/div>/,()=>folded.python)
 .replace(/<div id="note-ai" class="aiEntry">[\s\S]*?<\/div>/,()=>folded.ai)
 .replaceAll('#/ai','#note-ai')
 .replace('AI 学习助手 →','AI 学习助手 ↓')
 .replaceAll('#/python/route/','#py-route-')
 .replaceAll('#/python/weeks','#py-weeks')
 .replaceAll('#/python','#note-python')
 .replace('Python 试学 →','Python 试学 ↓')
 .replace(/<div class="noteLinks">[\s\S]*?<\/div>/,'<div class="noteLinks"><button data-print>打印或另存为 PDF</button></div>')
 .replace('<button>打印这篇建议</button>','<button data-print>打印这篇建议</button>')
 .replace(/　<a class="shortDownload"[^>]+>[^<]+<\/a>/,'')
 .replace(/href="\.\/downloads\/([^"]+\.(?:csv|ipynb|zip))"/g,(_,file)=>{
   const [type,bytes]=bundle[file]
   return 'href="data:'+type+';base64,'+bytes+'"'
 })
 .replaceAll('#/home/','#note-')
 .replace(/<p class="sourceLine"><a href="#\/report\/[\s\S]*?<\/p>/g,'')
 .replace(/href="#\/project\/([^"]+)"/g,(_,id)=>'href="'+primary(id)+'" target="_blank" rel="noopener"')
 .replace('点项目名查看逐年出处。','点项目名查看招生资料。')
 .replace('来源和统计范围见各章。<a href="#/files">资料与出处</a>','报考 2028 年入学的硕士请以当年公告为准。<br><br>'+footnotes)
 .replace(/<figure class="scorePlot">[\s\S]*?<\/figure>/,m=>'<div id="plot">'+m+'</div>')
if(article.includes('href="#/')||article.includes('./downloads/')||!article.includes('id="plot"'))throw Error('Portable article contains unresolved references')
const portable='<!doctype html><html lang="zh-CN" class="is-reading"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>给浙大车辆同学的考研建议</title><link rel="icon" href="'+logo+'"><style>'+css+
  '.noteRail{top:40px}.letter section{scroll-margin-top:26px}.noteEnd a{display:inline-block} @media(max-width:660px){.adviceLayout{padding-top:21px}}</style><noscript><style>button[data-print],.plotFilter,.plotExtras,.tryScores,.pyFilters,.aiCopy{display:none!important}</style></noscript></head><body>'+article+'<script>'+enhance+'</script></body></html>'
for(const folder of ['preview',out]) fs.writeFileSync(folder+'/advice.html',portable)
console.log('Portable HTML:',Math.ceil(Buffer.byteLength(portable)/1024),'KiB')


if(article.includes('./advice.html'))throw Error('Unexpected self-reference')
bundle['advice.html']=['text/html;charset=utf-8',Buffer.from(portable).toString('base64')]
fs.writeFileSync('preview/index.html',complete())
