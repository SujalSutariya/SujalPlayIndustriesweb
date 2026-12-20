import {loadEnvFile} from 'node:process'
try{loadEnvFile('client/.env')}catch{}
try{loadEnvFile('server/.env')}catch{}
const base=(process.env.VITE_PUBLIC_API_URL||'http://localhost:4000/api/v1/public').replace(/\/$/,'')
const origin='http://localhost:5173'
const endpoints='categories products homepage about gallery projects company industries clients testimonials seo documents india-presence/locations'.split(' ')
let sample
async function test(path){
 const start=Date.now()
 try{
 const r=await fetch(base+'/'+path,{headers:{Origin:origin},signal:AbortSignal.timeout(22000)})
 const j=await r.json().catch(()=>null)
 const a=j?.data
 const cors=r.headers.get('access-control-allow-origin')
 const state=Array.isArray(a)?a.length+' results':''
 let detail=''
 if(['categories','products'].includes(path)&&Array.isArray(a)){
 const sub=a.flatMap(x=>x.subcategories||[])
 const covers=[...a,...sub].filter(x=>x.image?.url)
 detail=(path==='categories'?sub.length+' subcategories, ':'')+covers.length+' covers on this page'
 if(covers.length)sample=covers[0].image.url
 }
 console.log(path,r.status,Date.now()-start+'ms',j?.success?'OK':(j?.code||'invalid API response'),state,detail,cors===origin?'':'Check CORS',j?.success?'':j?.requestId||'')
 }catch(e){console.log(path,e.cause?.code||e.name)}
}
async function worker(){while(endpoints.length)await test(endpoints.shift())}
await Promise.all([worker(),worker()])
if(sample){
 try{
 const url=new URL(sample)
 if(url.protocol==='https:'&&url.origin===new URL(process.env.SUPABASE_URL).origin){
 const r=await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(15000)})
 console.log('Sample storage image',r.status,r.headers.get('content-type'))
 }else console.log('Sample storage image check skipped')
 }catch(e){console.log('Sample storage image',e.name)}
}
