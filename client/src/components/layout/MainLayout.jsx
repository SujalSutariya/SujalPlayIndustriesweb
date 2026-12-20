import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

import { useLocation } from 'react-router-dom'
import {useEffect} from 'react'
import {seo} from '../../live/site'
import {count,clickMetric} from "../../live/track"
function MainLayout() {
 const {pathname}=useLocation()
 useEffect(()=>{count('view');document.addEventListener('click',clickMetric);return()=>document.removeEventListener('click',clickMetric)},[pathname])
 useEffect(()=>{
 const page=seo.get(pathname)
 const names={products:'Products',about:'About Us',gallery:'Gallery',contact:'Contact Us',projects:'Projects',enquiry:'My Enquiry'}
 const parts=pathname.split('/').filter(Boolean)
 if(parts.length<2||parts[0]==="products"&&parts.length===2)document.title=(names[parts[0]]?names[parts[0]]+' | Sujal Play Industries':'Sujal Play Industries | Playground Equipment Manufacturer')
 if(!page)return
 const old=document.title,clean=[]
 if(page.title)document.title=page.title
 function tag(type,key,name,attribute,value){
 if(!value)return
 const current=document.head.querySelector(type+'['+key+'="'+name+'"]')
 const el=current||document.createElement(type)
 const prev=el.getAttribute(attribute)
 el.setAttribute(key,name);el.setAttribute(attribute,value)
 if(!current)document.head.append(el)
 clean.push(()=>current?el.setAttribute(attribute,prev||''):el.remove())
 }
 tag('meta','name','description','content',page.description)
 tag('link','rel','canonical','href',page.canonicalUrl)
 if(page.robots)tag('meta','name','robots','content',(page.robots.index?'index':'noindex')+','+(page.robots.follow?'follow':'nofollow'))
 for(const k of ['title','description','image'])tag('meta','property','og:'+k,'content',k==='image'?page.openGraph?.image?.url:page.openGraph?.[k])
 return ()=>{document.title=old;clean.forEach(f=>f())}
 },[pathname])

  return (
    <>
      <Navbar />

      <main className="min-h-screen">
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

export default MainLayout;