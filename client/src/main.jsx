import {useState} from 'react';import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link,useParams,useNavigate} from 'react-router-dom';
import {api,run,me,useData,day,data,paid,download} from './lib';import Admin from './Admin';import './style.css';
const Card=({t})=><Link to={'/trips/'+t._id} className="card !p-0 overflow-hidden hover:shadow-lg">
 {t.image&&<img src={t.image} alt={t.destination} className="h-60 w-full object-cover"/>}
 <div className="p-4"><h3 className="text-2xl">{t.title}</h3><p>{t.destination}, {day(t.startDate)}</p><p className="font-semibold mt-2">₹{t.price} per person · {t.seats} seats left</p></div></Link>;
function Home(){const[trips]=useData('/trips');const[s,setS]=useState('');const hero=trips?.find(t=>t.image)?.image;
 return <><section className="min-h-[70vh] flex items-end p-6 md:p-16 text-white bg-cover bg-center" style={{backgroundImage:`linear-gradient(transparent,#061f20e6),url(${hero||''})`,backgroundColor:'#0f3d3e'}}>
 <div><h1 className="text-5xl md:text-8xl max-w-3xl">Go as strangers. Come back a gang.</h1><p className="my-4">Small group trips for solo travellers.</p><a href="#trips" className="btn !bg-[#d1495b]">Explore trips</a></div></section>
 <main className="max-w-6xl mx-auto p-4 space-y-6" id="trips"><h2 className="text-4xl mt-8">Explore trips</h2><input placeholder="Search destination or trip" value={s} onChange={e=>setS(e.target.value)}/>
 <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trips?.filter(t=>(t.title+t.destination).toLowerCase().includes(s.toLowerCase())).map(t=><Card key={t._id} t={t}/>)}</div>{trips?.length===0&&<p>New trips are coming soon. Send us an enquiry below.</p>}
 <form className="card grid gap-3 max-w-lg" onSubmit={e=>{e.preventDefault();run(async()=>{await api('/enquiries',data(e));e.target.reset();alert('Enquiry sent. We will call you.')})}}>
 <h2 className="text-3xl">Ask us anything</h2><input name="name" placeholder="Name" required/><input name="phone" placeholder="Phone" required/><textarea name="message" placeholder="Where do you want to go?" required/><button className="btn">Send enquiry</button></form></main></>}
function Trip(){const{id}=useParams(),go=useNavigate();const[trips]=useData('/trips');const[n,setN]=useState(1);const t=trips?.find(x=>x._id===id);
 if(!t)return <p className="p-6">{trips?'Trip not found':'Loading trip'}</p>;
 const book=e=>{e.preventDefault();if(!me())return go('/login');const f=data(e);run(async()=>{await api('/bookings',{trip:id,emergencyName:f.en,emergencyPhone:f.ep,travellers:[...Array(n)].map((_,i)=>({name:f['n'+i],age:f['a'+i],gender:f['g'+i]}))});alert('Booking confirmed. Payment is pending.');go('/account')})};
 return <main className="max-w-6xl mx-auto p-4 grid gap-6 md:grid-cols-3"><div className="md:col-span-2 space-y-4">{t.image&&<img src={t.image} alt={t.destination} className="rounded-2xl w-full max-h-96 object-cover"/>}
 <h1 className="text-5xl">{t.title}</h1><p>{t.destination}: {day(t.startDate)} to {day(t.endDate)}. {t.seats} seats left.</p><button className="btn" onClick={()=>download(`/trips/${id}/pdf`,'itinerary.pdf')}>Download itinerary PDF</button>
 <h2 className="text-3xl">Itinerary</h2>{t.itinerary.map((x,i)=><div className="card" key={i}><b>Day {i+1}</b><p>{x}</p></div>)}
 {[['Included',t.inclusions],['Not included',t.exclusions]].map(([h,a])=><div key={h}><h2 className="text-3xl">{h}</h2><ul className="list-disc pl-5">{a.map(x=><li key={x}>{x}</li>)}</ul></div>)}</div>
 <form className="card grid gap-3 h-fit" onSubmit={book}><h2 className="text-3xl">₹{t.price*n}</h2><label>Travellers<input type="number" min="1" max={Math.min(10,t.seats)} value={n} onChange={e=>setN(Math.min(10,Math.max(1,+e.target.value|0)))}/></label>
 {[...Array(n)].map((_,i)=><div key={i} className="grid gap-2"><input name={'n'+i} placeholder={`Traveller ${i+1} name`} required/><input name={'a'+i} type="number" min="1" max="100" placeholder="Age" required/><select name={'g'+i}><option>Female</option><option>Male</option><option>Other</option></select></div>)}
 <input name="en" placeholder="Emergency contact name" required/><input name="ep" placeholder="Emergency contact phone" required/><button className="btn" disabled={!t.seats}>{t.seats?(me()?'Confirm booking':'Log in to book'):'Sold out'}</button></form></main>}
function Login(){const[reg,setReg]=useState(false);
 return <form className="card max-w-sm mx-auto my-10 grid gap-3" onSubmit={e=>{e.preventDefault();run(async()=>{const u=await api(reg?'/register':'/login',data(e));localStorage.setItem('me',JSON.stringify(u));location.href=u.role==='admin'?'/admin':'/account'})}}>
 <h1 className="text-4xl">{reg?'Create account':'Log in'}</h1>{reg&&<><input name="name" placeholder="Name" required/><input name="phone" placeholder="Phone" required/></>}<input name="email" type="email" placeholder="Email" required/><input name="password" type="password" placeholder="Password" minLength="8" required/>
 <button className="btn">{reg?'Create account':'Log in'}</button><button type="button" onClick={()=>setReg(!reg)}>{reg?'I already have an account':'New here? Create account'}</button></form>}
function Account(){const[list]=useData('/bookings');
 return <main className="max-w-3xl mx-auto p-4 space-y-4"><h1 className="text-4xl">My bookings</h1>{list?.length===0&&<p>No bookings yet. <Link to="/" className="underline">Explore trips</Link></p>}
 {list?.map(b=><div className="card" key={b._id}><h3 className="text-2xl">{b.trip.title}</h3><p>{day(b.trip.startDate)}, {b.status}</p><p>Paid ₹{paid(b)} of ₹{b.total}</p><button className="btn mt-2" onClick={()=>download(`/bookings/${b._id}/invoice`,b.invoiceNo+'.pdf')}>Download invoice</button></div>)}
 <button className="underline" onClick={()=>{localStorage.clear();location.href='/'}}>Log out</button></main>}
createRoot(document.getElementById('root')).render(<BrowserRouter><Routes><Route path="/admin" element={<Admin/>}/><Route path="*" element={<>
 <nav className="flex justify-between items-center p-4 bg-white"><Link to="/" className="text-xl font-semibold tracking-wide">YAATRIZ</Link><Link className="btn" to={me()?'/account':'/login'}>{me()?'My bookings':'Log in'}</Link></nav>
 <Routes><Route path="/" element={<Home/>}/><Route path="/trips/:id" element={<Trip/>}/><Route path="/login" element={<Login/>}/><Route path="/account" element={<Account/>}/></Routes></>}/></Routes></BrowserRouter>);
