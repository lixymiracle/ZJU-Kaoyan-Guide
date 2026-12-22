import {defineConfig} from 'vitepress'
export default defineConfig({
  lang:'zh-CN',title:'考研笔记',base:process.env.PAGES_BASE || '/',
  head:[['meta',{name:'theme-color',content:'#fdfcf8'}],['link',{rel:'icon',href:'./icon.svg'}]],
  appearance:false, cleanUrls:false,srcExclude:['**/node_modules/**','public/**'],
  vite:{build:{chunkSizeWarningLimit:1300,assetsInlineLimit:(file)=>file.endsWith('/cruise.png')?true:undefined},server:{fs:{allow:['..']}}}
})
