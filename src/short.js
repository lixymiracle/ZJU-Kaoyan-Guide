import {createApp} from 'vue'
import ScorePlot from './ScorePlot.vue'
import TopTen from './TopTen.vue'
// The two interactive views are pre-rendered and remain readable without scripts.
const ranking=document.getElementById('topChoices')
createApp(TopTen,{projects:JSON.parse(ranking.dataset.projects),shared:true}).mount(ranking)
createApp(ScorePlot).mount('#plot')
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
