import {useEffect,useState} from 'react';
export const me=()=>JSON.parse(localStorage.getItem('me')||'null');
export async function api(url,body,method=body?'POST':'GET'){const form=body instanceof FormData;
 const r=await fetch('/api'+url,{method,headers:{Authorization:'Bearer '+me()?.token,...(body&&!form&&{'Content-Type':'application/json'})},body:form?body:body&&JSON.stringify(body)});
 if(!r.ok)throw Error((await r.json()).error);return r.headers.get('content-type').includes('pdf')?r.blob():r.json()}
export const run=f=>f().catch(e=>alert(e.message));
export const download=(url,name)=>run(async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await api(url));a.download=name;a.click()});
export function useData(url){const[d,set]=useState();const load=()=>run(async()=>set(await api(url)));useEffect(()=>{load()},[url]);return[d,load]}
export const day=x=>new Date(x).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export const data=e=>Object.fromEntries(new FormData(e.target));
export const paid=b=>b.payments.reduce((s,p)=>s+p.amount,0);
