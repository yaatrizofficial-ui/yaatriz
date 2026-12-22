import {useState} from 'react';import {Link,Navigate} from 'react-router-dom';
import {LayoutDashboard,Map,Ticket,MessageSquare,Menu} from 'lucide-react';
import {api,run,me,useData,day,data,paid,download} from './lib';
function Dashboard(){const[s]=useData('/stats');return <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{s&&Object.entries(s).map(([k,v])=><div className="card" key={k}><p>{k}</p><b className="text-3xl">{v}</b></div>)}<div className="col-span-full"><Bookings recent/></div></div>}
function Trips(){const[list,load]=useData('/admin/trips');const[edit,setEdit]=useState(null);
 const save=e=>{e.preventDefault();const f=new FormData(e.target);run(async()=>{await api('/trips'+(edit?'/'+edit._id:''),f,edit?'PUT':'POST');setEdit(null);e.target.reset();load()})};
 const val=k=>k.endsWith('Date')?edit?.[k]?.slice(0,10):Array.isArray(edit?.[k])?edit[k].join('\n'):edit?.[k];
 return <div className="space-y-3"><form key={edit?._id||'new'} onSubmit={save} className="card grid sm:grid-cols-2 gap-3">
 {[['title','Title'],['destination','Destination'],['price','Price per person','number'],['seats','Available seats','number'],['startDate','Departure','date'],['endDate','Return','date'],['hotel','Hotel'],['transport','Transport'],['instructions','Instructions'],['emergency','Emergency contact']].map(([k,l,type],i)=><label key={k}>{l}<input name={k} type={type} min="0" defaultValue={val(k)} required={i<6}/></label>)}
 {[['itinerary','Itinerary (one day per line)'],['inclusions','Inclusions (one per line)'],['exclusions','Exclusions (one per line)']].map(([k,l])=><label key={k}>{l}<textarea name={k} rows="4" defaultValue={val(k)}/></label>)}
 <label>Image (JPG, PNG or WebP, 3 MB)<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/></label><button className="btn">{edit?'Save changes':'Add trip'}</button>{edit&&<button type="button" onClick={()=>setEdit(null)}>Cancel editing</button>}</form>
 {list?.map(t=><div key={t._id} className="card flex flex-wrap gap-3 items-center"><b className="grow">{t.title} ({t.seats} seats)</b>
 <button onClick={()=>setEdit(t)}>Edit</button><button onClick={()=>run(async()=>{await api('/trips/'+t._id,{published:!t.published},'PUT');load()})}>{t.published?'Unpublish':'Publish'}</button>
 <button className="text-red-700" onClick={()=>confirm('Delete this trip?')&&run(async()=>{await api('/trips/'+t._id,null,'DELETE');load()})}>Delete</button></div>)}</div>}
function Bookings({recent}){const[list,load]=useData('/bookings');const[s,setS]=useState('');
 const pay=(e,b)=>{e.preventDefault();run(async()=>{await api(`/bookings/${b._id}/payments`,data(e));e.target.reset();load()})};
 return <div className="space-y-3">{recent?<h2 className="text-3xl">Recent bookings</h2>:<input placeholder="Search name, trip or invoice" onChange={e=>setS(e.target.value.toLowerCase())}/>}
 {list?.filter(b=>(b.user.name+b.trip.title+b.invoiceNo).toLowerCase().includes(s)).slice(0,recent?5:undefined).map(b=><div className="card space-y-2" key={b._id}><b>{b.user.name}: {b.trip.title}</b><p>{b.invoiceNo}, {b.status}, paid ₹{paid(b)} of ₹{b.total}</p>
 {!recent&&<><p>{b.user.phone} · {b.user.email}<br/>{b.travellers.map(t=>`${t.name} (${t.age}, ${t.gender})`).join(', ')}<br/>Emergency: {b.emergencyName} {b.emergencyPhone}</p>
 {b.payments.map(p=><p key={p._id}>{day(p.at)}: ₹{p.amount} {p.method} {p.reference}</p>)}
 {b.status==='confirmed'&&paid(b)<b.total&&<form onSubmit={e=>pay(e,b)} className="grid sm:grid-cols-4 gap-2"><input name="amount" type="number" min="1" placeholder="Amount" required/><select name="method"><option>UPI</option><option>Cash</option><option>Bank</option></select><input name="reference" placeholder="Reference / UTR"/><button className="btn">Record verified payment</button></form>}
 <button onClick={()=>download(`/bookings/${b._id}/invoice`,b.invoiceNo+'.pdf')} className="underline mr-4">Invoice</button>{b.status==='confirmed'&&<button className="text-red-700" onClick={()=>confirm('Cancel this booking?')&&run(async()=>{await api(`/bookings/${b._id}/cancel`,{});load()})}>Cancel booking</button>}</>}</div>)}</div>}
function Leads(){const[list,load]=useData('/enquiries');return <div className="space-y-3">{list?.map(q=><div className="card grid gap-2" key={q._id}><b>{q.name} · {q.phone}</b><p>{q.message}</p>
 <select value={q.status} onChange={e=>run(async()=>{await api('/enquiries/'+q._id,{status:e.target.value},'PUT');load()})}>{['new','contacted','converted','lost'].map(x=><option key={x}>{x}</option>)}</select></div>)}</div>}
const pages={Dashboard:[LayoutDashboard,Dashboard],Trips:[Map,Trips],Bookings:[Ticket,Bookings],Enquiries:[MessageSquare,Leads]};
export default function Admin(){const[page,setPage]=useState('Dashboard');const[open,setOpen]=useState(innerWidth>700);
 if(me()?.role!=='admin')return <Navigate to="/login"/>;const Page=pages[page][1];
 return <div className="flex min-h-screen"><aside className={`bg-white border-r p-3 space-y-2 ${open?'w-44':'w-14'}`}><button aria-label="Toggle sidebar" className="p-1" onClick={()=>setOpen(!open)}><Menu/></button>
 {Object.entries(pages).map(([n,[I]])=><button key={n} title={n} onClick={()=>setPage(n)} className={`flex gap-2 w-full p-1 rounded ${page===n?'bg-teal-100':''}`}><I/>{open&&n}</button>)}{open&&<Link to="/" className="block underline">View site</Link>}</aside>
 <main className="flex-1 p-4 min-w-0"><h1 className="text-4xl mb-4">{page}</h1><Page/></main></div>}
