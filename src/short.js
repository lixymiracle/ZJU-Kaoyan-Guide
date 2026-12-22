import {createApp} from 'vue'
import ScorePlot from './ScorePlot.vue'
import AiCoach from './AiCoach.vue'
import PythonStudy from './PythonStudy.vue'
// Keep the pre-rendered materials and data URLs available even when scripts are blocked.
const reader=document.getElementById('py-reader')
const downloads=Object.fromEntries([...reader.querySelectorAll('a[download]')].map(a=>[a.download,a.href]))
const cruise=reader.querySelector('.pyPlot img').src
createApp(PythonStudy,{portable:true,cruise,downloads}).mount(reader)
createApp(ScorePlot).mount('#plot')
const coach=document.getElementById('ai-reader')
const archive=coach.querySelector('a[download]').href
createApp(AiCoach,{portable:true,archive}).mount(coach)
const list=document.querySelector('.shortList')
list.addEventListener('click',e=>{if(e.target.closest('a,button'))list.open=false})
document.querySelectorAll('button[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()))
const links=Array.from(document.querySelectorAll('.noteRail>a'))
function reflectSection(){
 const candidates=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=120)
 const current=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-5
    ?links[links.length-1]:candidates[candidates.length-1]||links[0]
 links.forEach(a=>{
   a.classList.toggle('current',a===current)
   if(a===current)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
 })
}
window.addEventListener('scroll',reflectSection,{passive:true})
reflectSection()
function revealTopic(){
 if(!['#note-sjtu','#note-ai'].includes(location.hash))return
 const el=document.querySelector(location.hash)
 const fold=el.querySelector('#ai-fold')||el
 fold.open=true
 el.scrollIntoView()
}
document.querySelectorAll('a[href="#note-ai"]').forEach(a=>a.addEventListener('click',()=>{
 if(location.hash===a.hash)revealTopic()
}))
window.addEventListener('hashchange',revealTopic)
revealTopic()
