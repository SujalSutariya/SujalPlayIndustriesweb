import {useState,useEffect} from 'react'
import './guide.css'

const layouts={
 HomepageSection:{HERO:'kicker heading description coverMediaId',ABOUT:'heading description coverMediaId',MANUFACTURING:'kicker heading'},
 AboutSection:{HERO:'kicker heading highlight description coverMediaId',INTRODUCTION:'description coverMediaId',FACILITIES:'coverMediaId',STATISTICS:'',JOURNEY:'',INFRASTRUCTURE:'description coverMediaId',LEADERSHIP:'heading highlight description coverMediaId',VISION_MISSION_GOAL:'',PHILOSOPHY:'kicker description highlight coverMediaId'},
 HomepageSectionItem:{HERO:'title subtitle description mediaId',MANUFACTURING:'title description mediaId'},
 AboutSectionItem:{FACILITIES:'title subtitle description mediaId',INFRASTRUCTURE:'title description mediaId',JOURNEY:'yearLabel title description',STATISTICS:'title value',VISION_MISSION_GOAL:'title description'}
}
export function layout(k,t){
 if(!layouts[k])return null
 const item=k.endsWith('Item')
 return [...(item?['sectionId']:['type']),...(layouts[k][t]||'').split(' ').filter(Boolean),...(item?['displayOrder']:['status']),'isVisible']
}
export function choices(k,all,current){
 return layouts[k]?all.filter(x=>Object.hasOwn(layouts[k],x)||x===current):all
}
export function field(t,n){
 return ({LEADERSHIP:{heading:'Full name',highlight:'Designation',description:'Biography'},PHILOSOPHY:{highlight:'Closing quote'},STATISTICS:{title:'Label (e.g. Cities served)',value:'Displayed value (e.g. 50+)'},JOURNEY:{yearLabel:'Year or period'}}[t]?.[n])||({kicker:'Small heading',sectionId:'Parent section',isVisible:'Show on website',displayOrder:'Position (lowest first)',highlight:'Highlighted words'}[n])
}
const routes={HomepageSection:'/',AboutSection:'/about',Product:'/products',Project:'/projects',GalleryItem:'/gallery',Category:'/products',Subcategory:'/products',Client:'/',Industry:'/',Testimonial:'/',InstallationLocation:'/'}
export default function Guide({k,t,v,file,slot,cert}){
 const [url,set]=useState('')
 useEffect(()=>{
  if(!file?.type.startsWith('image/')){set('');return}
  const u=URL.createObjectURL(file);set(u);return ()=>URL.revokeObjectURL(u)
 },[file])
 const section=k.replace(/SectionItem$/,'Section'),path=routes[section]
 if(!path)return null
 const site=import.meta.env.VITE_WEBSITE_URL||(import.meta.env.DEV?'http://localhost:5173':'')
 const item=k.endsWith('SectionItem')
 const missing=layout(k,t)&&!cert&&(!t||!Object.hasOwn(layouts[k],t)||(item?(!v.title?.trim()||(t==='STATISTICS'&&!v.value?.trim())||(t==='JOURNEY'&&!v.yearLabel?.trim())):slot&&!v.coverMediaId&&!file))
 const state=missing?'Incomplete':v.isVisible===false?'Hidden':v.status||'Follows parent'
 const note=t==='HERO'&&k.startsWith('Homepage')?'Use a short headline. The section cover opens the show. Add three visible photos as ordered items for slides 2–4. For optional portrait crops, add separate visible items titled Mobile 1, Mobile 2, Mobile 3 or Mobile 4.':cert?'Publish a summary and issuer only. Keep certificates private.':layouts[k]&&!t?'Select a section to load the relevant fields.':layouts[k]&&!Object.hasOwn(layouts[k],t)?'This section is managed elsewhere. Existing data is preserved.':item?'Save each entry separately. Its parent must be published and visible.':layouts[section+'Item']?.[t]?'Save this section first. Add each entry in the Section Item tab.':t==='PHILOSOPHY'?'The banner appears behind Play. Learn. Grow. Start each paragraph on a new line.':t==='LEADERSHIP'?'Use an approved portrait and public biography.':'The website link opens the saved public page. Unsaved edits stay here.'
 const size=t==='HERO'&&/^mobile [1-4]$/i.test(v.title?.trim())?'1080 × 1920':t==='LEADERSHIP'?'960 × 1200':t==='HERO'||t==='PHILOSOPHY'?'1600 × 900':k==='Client'?'800 × 400':'1200 × 900'
 return <aside className="spiGuide">
 {url&&<img src={url} alt="Selected photo preview" style={{aspectRatio:size.replace(' × ',' / ')}}/>}
 <div><span>{state}</span><h3>{cert?'Certification':slot||v.title||v.name||v.heading||'Publishing guide'}</h3>
 <p>{note}</p>
 {(slot||url||['Product','Project'].includes(k))&&<p>Suggested image size · {size} px</p>}
 {site&&/^https?:\/\//i.test(site)&&<a href={site.replace(/\/$/,'')+path} target="_blank" rel="noreferrer">View public page ↗</a>}</div></aside>
}
