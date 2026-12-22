import {useRef,useEffect} from 'react'
export default function Signature(){
 const ref=useRef()
 const staticView=useRef(matchMedia('(prefers-reduced-motion: reduce)').matches).current
 useEffect(()=>{if(staticView)return;
 const canvas=ref.current,ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let visible=false,frame,mouse,points=[],index=0,last=0
 function shape(){
  const w=canvas.width=Math.round(canvas.clientWidth*1.5),h=canvas.height=Math.round(canvas.clientHeight*1.5)
  if(!w||!h)return
  ctx.font='900 '+Math.min(w*.27,h*.98)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(['PLAY.','LEARN.','GROW.'][index],w/2,h*.52,w*.96)
  const grid=ctx.getImageData(0,0,w,h).data,step=Math.max(4,Math.floor(w/200)),next=[]
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(grid[4*(y*w+x)+3]>120){
   const old=points[next.length%points.length];next.push({x,y,a:old?.a??x,b:old?.b??y,r:step*.42})
  }
  points=next
 }
 function paint(now){
  if(!visible)return
  if(!reduce&&now-last>2900){index=(index+1)%3;shape();last=now}
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.beginPath()
  for(const p of points){
    let {x,y}=p
    if(mouse){const dx=x-mouse[0],dy=y-mouse[1],dist=Math.hypot(dx,dy)||1,k=Math.max(0,105-dist)/dist;x+=dx*k;y+=dy*k}
    p.a+=(x-p.a)*.11;p.b+=(y-p.b)*.11;ctx.moveTo(p.a+p.r,p.b);ctx.arc(p.a,p.b,p.r,0,Math.PI*2)
  }
  ctx.fillStyle='#ff3449';ctx.fill();if(!reduce)frame=requestAnimationFrame(paint)
 }
 function start(){cancelAnimationFrame(frame);if(visible){last=performance.now();shape();paint(last)}}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()});io.observe(canvas)
 const ro=new ResizeObserver(start);ro.observe(canvas)
 canvas.onpointermove=e=>mouse=[e.offsetX*1.5,e.offsetY*1.5];canvas.onpointerleave=canvas.onpointerup=()=>mouse=null
 return()=>{cancelAnimationFrame(frame);io.disconnect();ro.disconnect()}
 },[])
 if(staticView)return <div style={{fontSize:'7vw',textAlign:'center',color:'#ff3449'}}>Play. Learn. Grow.</div>
 return <canvas aria-label="Play. Learn. Grow." ref={ref} style={{display:'block',width:'100%',aspectRatio:'4.2',background:'transparent',touchAction:'pan-y'}}/>
}
