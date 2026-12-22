import PDF from 'pdfkit';
const d=x=>new Date(x).toLocaleDateString('en-IN'), rs=n=>'INR '+n.toLocaleString('en-IN');
function start(res,name,title){const p=new PDF({margin:50});res.attachment(name);p.pipe(res);
 p.fontSize(26).fillColor('#0f3d3e').text('YAATRIZ').fontSize(10).text('Stranger group travel').moveDown().fontSize(18).fillColor('black').text(title).moveDown(.5).fontSize(11);return p}
const list=(p,h,a)=>{if(a?.length){p.moveDown().fontSize(14).text(h).fontSize(11);a.forEach(x=>p.text(x))}};
export function invoice(res,b,paid){const t=b.trip,p=start(res,b.invoiceNo+'.pdf','Invoice '+b.invoiceNo);
 list(p,'Customer',[b.user.name,b.user.email,b.user.phone||'']);
 list(p,'Booking',['Booking ID: '+b.id,'Status: '+b.status,`${t.title}, ${t.destination}`,`${d(t.startDate)} to ${d(t.endDate)}`,'Travellers: '+b.travellers.map(x=>x.name).join(', ')]);
 list(p,'Amount',['Total: '+rs(b.total),'Paid: '+rs(paid),'Remaining: '+rs(b.total-paid)]);
 list(p,'Payments',b.payments.map(x=>`${d(x.at)}  ${rs(x.amount)}  ${x.method} ${x.reference||''}`));p.end()}
export function itinerary(res,t,file){const p=start(res,'itinerary.pdf',t.title);
 if(file&&/\.(jpg|png)$/.test(file))try{p.image(file,{fit:[500,220]}).moveDown()}catch{}
 p.text(`${t.destination} | ${d(t.startDate)} to ${d(t.endDate)} | ${Math.round((t.endDate-t.startDate)/864e5)+1} days`);
 list(p,'Day-wise itinerary',t.itinerary.map((x,i)=>`Day ${i+1}: ${x}`));
 for(const [h,k] of [['Hotel','hotel'],['Transport','transport'],['Important instructions','instructions'],['Emergency contact','emergency']])if(t[k])list(p,h,[t[k]]);
 list(p,'Inclusions',t.inclusions);list(p,'Exclusions',t.exclusions);p.end()}
