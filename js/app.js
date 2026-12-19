async function init(){
"use strict";
const $=id=>document.getElementById(id);
const readJson=async path=>{const response=await fetch(path);if(!response.ok)throw new Error(path+": HTTP "+response.status);return response.json()};
const [D,geo]=await Promise.all([readJson("data/itinerary.json"),readJson("data/geography.json")]);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const v=(o,k)=>o[k]??"",fmt=(s,opts={month:"short",day:"numeric"})=>s?new Intl.DateTimeFormat("en-US",{...opts,timeZone:"UTC"}).format(new Date(s.slice(0,10)+"T12:00:00Z")):"";
const mapURL=q=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q);
const link=(url,label="Map")=>url?'<a class="map-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':"";
const colors={Greece:"#a6cce8",Albania:"#efb88f",Denmark:"#bfacd9",USA:"#c2d1d8"};
const chip=c=>'<span class="country '+esc(c.toLowerCase())+'">'+esc(c)+'</span>';
const shortName=n=>String(n).split(" (Μοντέρνο")[0], fields=(x,items)=>'<dl>'+items.map(([label,key,fun])=>x[key]?'<dt>'+esc(label)+'</dt><dd>'+esc(fun?fun(x[key]):x[key])+'</dd>':'').join("")+'</dl>';
const embeddedPhotos={
  "Athens": "images/athens.jpg",
  "Berat": "images/berat.jpg",
  "Saranda": "images/saranda.jpg",
  "Corfu": "images/corfu.jpg",
  "Ioannina / Epirus": "images/ioannina.webp",
  "Meteora": "images/meteora.jpg",
  "philippos-penthouse-1.webp": "images/philippos-penthouse-1.webp",
  "intercontinental-classic-1.jpg": "images/intercontinental-classic-1.jpg",
  "berat-taraca-1.jpg": "images/berat-taraca-1.jpg",
  "berat-taraca-2.jpg": "images/berat-taraca-2.jpg",
  "berat-taraca-3.jpg": "images/berat-taraca-3.jpg",
  "corfu-citywalls-1.jpg": "images/corfu-citywalls-1.jpg",
  "corfu-citywalls-2.jpg": "images/corfu-citywalls-2.jpg",
  "ioannina-castle-1.jpg": "images/ioannina-castle-1.jpg",
  "ioannina-castle-2.jpg": "images/ioannina-castle-2.jpg",
  "copenhagen-comfort-1.avif": "images/copenhagen-comfort-1.avif",
  "copenhagen-comfort-2.avif": "images/copenhagen-comfort-2.avif",
  "philippos-penthouse-terrace.jpg": "images/philippos-penthouse-terrace.jpg",
  "philippos-dining-room.jpg": "images/philippos-dining-room.jpg",
  "saranda-bedroom.avif": "images/saranda-bedroom.avif",
  "saranda-kitchen.avif": "images/saranda-kitchen.avif",
  "saranda-dining.avif": "images/saranda-dining.avif",
  "corfu-kitchen.jpg": "images/corfu-kitchen.jpg",
  "ioannina-kitchen.jpg": "images/ioannina-kitchen.jpg",
  "meteora-bedroom.avif": "images/meteora-bedroom.avif",
  "meteora-kitchen.avif": "images/meteora-kitchen.avif",
  "meteora-dining.jpg": "images/meteora-dining.jpg",
  "intercontinental-classic-bathroom.jpg": "images/intercontinental-classic-bathroom.jpg",
  "intercontinental-lobby.avif": "images/intercontinental-lobby.avif",
  "copenhagen-breakfast.avif": "images/copenhagen-breakfast.avif"
};
const photos={
 "Athens":{url:embeddedPhotos["Athens"],credit:"Musement",page:"https://www.tuimusement.com/no/hellas/aten/privat-rundtur-i-athen-med-besok-i-akropolis-og-plaka-halv-dag/e_5ddx3v-d_58-c_66/"},
 "Berat":{url:embeddedPhotos["Berat"],credit:"Lost in Albania",page:"https://lostinalbania.com/what-to-visit-in-berat-three-main-attractions-you-must-explore/"},
 "Saranda":{url:embeddedPhotos["Saranda"],credit:"Green Coast",page:"https://www.greencoast-albania.com/sarande/"},
 "Corfu":{url:embeddedPhotos["Corfu"],credit:"Greek UNESCO Monuments",page:"https://www.greekunescomonuments.gr/en/monument/old-town-of-corfu/"},
 "Ioannina / Epirus":{url:embeddedPhotos["Ioannina / Epirus"],credit:"Athinorama",page:"https://www.athinorama.gr/travel/brandvoice/3023032/meres-kai-nuxtes-sta-giannena/"},
 "Meteora":{url:embeddedPhotos["Meteora"],credit:"Celebrity Cruises",page:"https://www.celebritycruises.com/blog/best-things-to-do-in-greece"}
};
$("heroPhoto").src=embeddedPhotos.Meteora;
function renderFeatures(){const items=[["Athens","Dec 22–24"],["Berat","Dec 24–25"],["Corfu","Dec 28–30"],["Meteora","Jan 1–3"]];$("featureStrip").innerHTML=items.map(([n,dates])=>'<article class="feature"><img src="'+esc(photos[n].url)+'" alt="'+esc(n)+'" loading="lazy" referrerpolicy="no-referrer"><div class="feature-text"><b>'+n+'</b><small>'+dates+'</small></div></article>').join("")}
function renderStays(){$("stayList").innerHTML=D.hotels.map(h=>'<div class="stay"><div><div class="stay-date">'+fmt(h["Check-in date"])+' – '+fmt(h["Check-out date"])+'</div>'+chip(h.Country)+'</div><div><div class="stay-place">'+esc(h.City)+'</div><div class="stay-property">'+esc(shortName(h.Property))+'</div><div class="nights"><b style="width:'+h.Nights/3*100+'%;--cc:'+colors[h.Country]+'"></b></div></div><span class="night">'+h.Nights+'n</span></div>').join("")}
function renderDays(){let c=$("countryFilter").value,q=$("daySearch").value.toLowerCase().trim();$("dayList").innerHTML=D.daily.filter(d=>(c==="All"||d.Country===c)&&(!q||Object.values(d).join(" ").toLowerCase().includes(q))).map(d=>'<article class="day-row" style="--c:'+colors[d.Country]+'"><div class="day-stamp"><div class="num">'+fmt(d.Date,{day:"numeric"})+'</div><div><div class="wk">'+fmt(d.Date,{month:"short"})+' '+fmt(d.Date,{weekday:"short"})+'</div>'+chip(d.Country)+'</div></div><div class="day-main"><h3>'+esc(d["Base / route"])+'</h3><p>'+esc(d.Schedule)+'</p></div><div class="overnight"><span class="small">Overnight</span><div>'+esc(d.Overnight)+'</div>'+link(d.Map,d["Map label"]||"Map")+'</div></article>').join("")||'<p class="empty">No matching days.</p>'}
const roomPreview=h=>h["Room previews"]?.length?'<section class="room-preview"><div class="room-preview-title"><b>'+esc(h["Room preview title"])+'</b>'+link(h["Room preview link"],"View gallery")+'</div><div class="room-preview-images">'+h["Room previews"].map(p=>'<a href="'+esc(p.page||h["Room preview link"])+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(embeddedPhotos[p.key])+'" alt="'+esc(p.alt)+'" loading="lazy">'+'</a>').join("")+'</div><div class="small">'+esc(h["Room photo credit"])+'</div></section>':"";
function renderHotels(){$("hotelList").innerHTML=D.hotels.map(h=>'<article class="card hotel" style="--c:'+colors[h.Country]+'"><div class="hotel-head"><div>'+chip(h.Country)+'<h3>'+esc(shortName(h.Property))+'</h3><div class="small">'+esc(h.City)+'</div></div><div class="small">'+h.Nights+' '+(h.Nights===1?"night":"nights")+'</div></div>'+roomPreview(h)+'<div class="times"><div><div class="small">Check in</div><b>'+fmt(h["Check-in date"])+'</b><span>'+esc(h["In time"]||"")+'</span></div><div><div class="small">Check out</div><b>'+fmt(h["Check-out date"])+'</b><span>'+esc(h["Out time"]||"")+'</span></div></div><div>'+link(h.Map,"Open map")+(h["Booking link"]&&h["Booking link"]!==h["Room preview link"]?' &nbsp; '+link(h["Booking link"],"View listing"):"")+' &nbsp; '+String(h.Amenities??"").split(", ").filter(x=>x&&x!=="Not specified").map(x=>'<span class="amenity">'+esc(x)+'</span>').join("")+'</div></article>').join("")}
let filter="All";
function transportLocations(t){
 const car=t.Type==="Rental car",origin=car?"Pickup location":"Departure location",destination=car?"Drop-off location":"Arrival location";
 const address=(key,map,label)=>'<dd>'+esc(t[key]||"Not provided")+(t[map]?' <span>'+link(t[map],label)+'</span>':"")+'</dd>';
 return '<dl><dt>'+origin+'</dt>'+address("From / pickup address","From map",car?"Pickup map":"Departure map")+'<dt>'+destination+'</dt>'+address("To / return address","To map",car?"Drop-off map":"Arrival map")+'</dl>';
}
function renderTransport(){$("transList").innerHTML=D.transport.filter(t=>filter==="All"||filter===t.Type||(t.Type==="Flight"&&t.Traveler.startsWith(filter))).map(t=>'<article class="card transport"><div class="top"><div><h3>'+esc(t.Service)+'</h3><div class="small">'+esc(t.Type)+' · '+esc(t.Traveler)+'</div></div><span class="small">'+esc(t["Country / route"])+'</span></div><div class="trip-timeline"><div><div class="small">'+fmt(t["Depart / pickup date"])+'</div><div class="time">'+esc(t["Depart / pickup time"]||"—")+'</div></div><div class="linkline" aria-hidden="true">'+(t.Type==="Flight"?"✈":t.Type==="Ferry"?"≈":"—")+'</div><div class="arrive"><div class="small">'+fmt(t["Arrive / return date"])+'</div><div class="time">'+esc(t["Arrive / return time"]||"—")+'</div></div></div><details class="details"><summary>Route details</summary>'+transportLocations(t)+'</details></article>').join("")||'<p class="empty">No matching routes.</p>'}
function tourDetails(t){return t?'<dl class="tour-details">'+Object.entries(t).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join("")+'</dl>':""}
let sightResizeObserver;
function updateSightExpansion(entry){
 const copy=entry.querySelector(".sight-copy"), summary=entry.querySelector(".sight-summary"), detail=entry.querySelector(".tour-details"), button=entry.querySelector(".sight-expand");
 const lineHeight=parseFloat(getComputedStyle(summary).lineHeight);
 const expandable=Boolean(detail)||(Number.isFinite(lineHeight)&&summary.scrollHeight>lineHeight*2+1);
 button.hidden=!expandable;
 if(!expandable&&copy.classList.contains("is-expanded")){
  copy.classList.remove("is-expanded");button.setAttribute("aria-expanded","false");button.textContent="Show more";
 }
}
function renderSights(){
 if(sightResizeObserver)sightResizeObserver.disconnect();
 let groups={},entryIndex=0;D.sights.forEach(s=>(groups[s.Base]??=[]).push(s));
 $("sightList").innerHTML=Object.entries(groups).map(([base,items])=>{let p=photos[base];return '<article class="card sight-card">'+(p?'<div class="sight-image"><img src="'+esc(p.url)+'" alt="'+esc(base)+'" loading="lazy" referrerpolicy="no-referrer"><a class="caption" href="'+esc(p.page)+'" target="_blank" rel="noopener">'+esc(p.credit)+'</a></div>':'')+'<div class="sight-body">'+chip(items[0].Country)+'<h3 style="margin-top:7px">'+esc(base)+'</h3>'+items.map(s=>{
 const id="sight-description-"+(++entryIndex),name=esc(s.Attraction);
 const summary=(s["Suggested date"]?fmt(s["Suggested date"])+(s.Notes?" · ":""):"")+esc(s.Notes||"");
 return '<div class="sight-entry"><div class="sight-copy"><b>'+(s["Priority / plan"]==="Priority"?'<span class="priority-star">★ </span>':'')+name+'</b><div id="'+id+'"><span class="small sight-summary">'+summary+'</span>'+tourDetails(s.Tour)+'</div><button type="button" class="sight-expand" aria-expanded="false" aria-controls="'+id+'" hidden>Show more</button></div>'+link(s.Map,s["Map label"]||"Map")+'</div>';
 }).join("")+'</div></article>'}).join("");
 const entries=Array.from($("sightList").querySelectorAll(".sight-entry"));
 for(const entry of entries){
  const copy=entry.querySelector(".sight-copy"),button=entry.querySelector(".sight-expand");
  button.addEventListener("click",()=>{const expanded=copy.classList.toggle("is-expanded");button.setAttribute("aria-expanded",String(expanded));button.textContent=expanded?"Show less":"Show more";});
  updateSightExpansion(entry);
 }
 if(typeof ResizeObserver!=="undefined"){
  sightResizeObserver=new ResizeObserver(changes=>{for(const change of changes)updateSightExpansion(change.target.closest(".sight-entry"))});
  entries.forEach(entry=>sightResizeObserver.observe(entry.querySelector(".sight-summary")));
 }else window.addEventListener("resize",()=>entries.forEach(updateSightExpansion),{passive:true});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>entries.forEach(updateSightExpansion));
}
const stops=[
 {n:"Athens",lat:37.98,lon:23.73,c:"Greece",d:"Dec 22–24 and Jan 3–4",label:[-11,-31]},
 {n:"Tirana",lat:41.33,lon:19.82,c:"Albania",d:"Dec 24 · airport",label:[17,-20]},
 {n:"Berat",lat:40.70,lon:19.95,c:"Albania",d:"Dec 24–25",label:[18,-13]},
 {n:"Saranda",lat:39.87,lon:20.01,c:"Albania",d:"Dec 25–28",label:[-53,-25]},
 {n:"Corfu",lat:39.62,lon:19.92,c:"Greece",d:"Dec 28–30",label:[-55,10]},
 {n:"Igoumenitsa",lat:39.50,lon:20.27,c:"Greece",d:"Dec 30",label:[-23,25]},
 {n:"Ioannina",lat:39.67,lon:20.85,c:"Greece",d:"Dec 30–Jan 1",label:[20,-25]},
 {n:"Meteora",lat:39.72,lon:21.63,c:"Greece",d:"Jan 1–3",label:[18,-19]},
 {n:"Delphi",lat:38.48,lon:22.50,c:"Greece",d:"Jan 3",label:[16,-25]},
 {n:"Butrint",lat:39.745,lon:20.023,c:"Albania",d:"Dec 26 · day trip",label:[16,5],side:true},
 {n:"Gjirokastra",lat:40.075,lon:20.14,c:"Albania",d:"Dec 27 · day trip",label:[17,-22],side:true},
 {n:"Metsovo",lat:39.76944,lon:21.18194,c:"Greece",d:"Jan 1 · optional lunch stop",label:[-19,-25],side:true},
 {n:"Arachova",lat:38.47958,lon:22.58350,c:"Greece",d:"Jan 3 · optional stop after Delphi",label:[18,18],side:true}];
/* Embedded region geometry: Natural Earth 1:10m country boundaries and roads. */

const map=$("map"), marks=$("markers");let zoom=7, center={lat:39.60,lon:21.35},active=0,drag=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function world(lat,lon,z){const n=256*2**z,rad=clamp(lat,-85,85)*Math.PI/180;return{x:(lon+180)/360*n,y:(1-Math.log(Math.tan(rad)+1/Math.cos(rad))/Math.PI)/2*n}}
function inverse(x,y,z){const n=256*2**z;return{lon:x/n*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI}}
function project(lat,lon){let p=world(lat,lon,zoom),c=world(center.lat,center.lon,zoom);return{x:p.x-c.x+map.clientWidth/2,y:p.y-c.y+map.clientHeight/2}}
function setupCanvas(id){let c=$(id),r=window.devicePixelRatio||1,w=map.clientWidth,h=map.clientHeight;c.width=w*r;c.height=h*r;let ctx=c.getContext("2d");ctx.scale(r,r);return ctx}
function fitRoute(){let w=map.clientWidth,h=map.clientHeight;const a=world(41.45,19.52,0),b=world(37.87,24.0,0),t=Math.min((w-85)/(b.x-a.x),(h-75)/(b.y-a.y));zoom=clamp(Math.log2(t),5,9);center=inverse((a.x+b.x)/2*2**zoom,(a.y+b.y)/2*2**zoom,zoom);renderMap()}

function traceLine(ctx,coords){for(let i=0;i<coords.length;i++){const p=project(coords[i][1],coords[i][0]);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}}
function drawGeography(){
 const ctx=setupCanvas("geoCanvas"),w=map.clientWidth,h=map.clientHeight;
 ctx.fillStyle="#bcdde9";ctx.fillRect(0,0,w,h);
 const a=project(47,12),b=project(31,33);
 // A light sea graticule and coast country fills.
 ctx.strokeStyle="#a7c8d510";ctx.lineWidth=.7;
 for(let lon=13;lon<=33;lon++){let p=project(center.lat,lon);ctx.beginPath();ctx.moveTo(p.x,0);ctx.lineTo(p.x,h);ctx.stroke()}
 for(let lat=31;lat<=47;lat++){let p=project(lat,center.lon);ctx.beginPath();ctx.moveTo(0,p.y);ctx.lineTo(w,p.y);ctx.stroke()}
 const countryFill={"Albania":"#f4ead8","Greece":"#e8eddf"};
 geo.countries.forEach(country=>{
  ctx.beginPath();country.polygons.forEach(poly=>poly.forEach(ring=>{traceLine(ctx,ring);ctx.closePath()}));
  ctx.fillStyle=countryFill[country.name]||"#eeeade";
  ctx.fill("evenodd");ctx.strokeStyle="#b9b6a8";ctx.lineJoin="round";ctx.lineWidth=.7;ctx.stroke();
 });
 // Regional roads are from Natural Earth, rendered as minor and major roadway layers.
 for(const type of ["Road","Unknown","Secondary Highway","Major Highway"]){
   if((type==="Road"||type==="Unknown")&&zoom<8.1)continue;
   if(type==="Secondary Highway"&&zoom<6.5)continue;
   ctx.beginPath();for(const road of geo.roads)if(road.type===type)traceLine(ctx,road.line);
   ctx.lineCap="round";ctx.lineJoin="round";
   if(type==="Major Highway"){ctx.lineWidth=zoom>=8?2.2:1.6;ctx.strokeStyle="#fffaf1";ctx.stroke();ctx.lineWidth=zoom>=8?1.05:.75;ctx.strokeStyle="#cda969";ctx.stroke()}
   else if(type==="Secondary Highway"){ctx.lineWidth=zoom>=8?1.25:.7;ctx.strokeStyle="#d6cbb6";ctx.stroke()}
   else{ctx.lineWidth=.65;ctx.strokeStyle="#d5cdc1";ctx.stroke()}
 }
 function label(lat,lon,name,sea=false){const p=project(lat,lon);
  if(p.x<3||p.x>w-3||p.y<5||p.y>h-8)return;
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.font=sea?"italic 12px Georgia,serif":"600 12px system-ui";
  ctx.fillStyle=sea?"#548396":"#65736b";ctx.fillText(name,p.x,p.y)
 }
 [[41.15,20.31,"ALBANIA"],[38.90,21.65,"GREECE"],[41.55,21.70,"N. MACEDONIA"],[42.5,19.15,"MONTENEGRO"],[41.45,24.55,"BULGARIA"],[40.67,27.05,"TÜRKİYE"],[40.57,17.7,"ITALY"],[42.6,21,"KOSOVO"]].forEach(x=>label(...x));
 [[38.4,19.65,"Ionian Sea"],[38.8,24.75,"Aegean Sea"],[42.0,18.2,"Adriatic Sea"]].forEach(x=>label(...x,true));
 // An actual-scale bar responds to zoom and map latitude.
 const kmPerPixel=40075.016686*Math.cos(center.lat*Math.PI/180)/(256*2**zoom);
 const lengthKm=[5,10,20,25,50,100,200,500].reduce((best,x)=>Math.abs(x/kmPerPixel-75)<Math.abs(best/kmPerPixel-75)?x:best,50);
 const px=lengthKm/kmPerPixel,x=14,y=h-25;
 ctx.fillStyle="#ffffffc9";ctx.fillRect(x-5,y-17,px+12,22);
 ctx.strokeStyle="#395865";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-4);ctx.lineTo(x,y);ctx.lineTo(x+px,y);ctx.lineTo(x+px,y-4);ctx.stroke();
 ctx.font="10px system-ui";ctx.textAlign="center";ctx.fillStyle="#395865";ctx.fillText(lengthKm+" km",x+px/2,y-7)
}
function detail(i){active=i;$("stopSelect").value=String(i);let s=stops[i];$("mapDetail").innerHTML='<div><strong>'+esc(s.n)+'</strong><div class="small">'+esc(s.d)+'</div></div>'+link(mapURL(s.n+" "+s.c),"Explore in Maps");marks.querySelectorAll(".map-marker").forEach(m=>m.classList.toggle("active",i===Number(m.dataset.index)))}

// Keep every in-view destination selectable and legible. Callout offsets are just
// presentation: the line endpoints and route remain the true map coordinates.
const isPlainPoint=s=>s.n==="Gjirokastra"||s.n==="Butrint"||s.n==="Delphi"||s.n==="Metsovo"||s.n==="Arachova";
function layoutStops(points,w,h,measure){
 const margin=5,pad=4;
 const reserved=[{x:w-53,y:5,w:48,h:119},{x:0,y:h-37,w:106,h:37},{x:Math.max(0,w-238),y:h-18,w:Math.min(238,w),h:18}];
 const boxes=[...reserved],out=[];
 const intersects=(a,b,pad=3)=>a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;
 const onscreen=points.filter(p=>p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h);
 const density=p=>onscreen.reduce((t,q)=>t+(p.i===q.i?0:Math.max(0,120-Math.hypot(p.x-q.x,p.y-q.y))),0);
 // Dense clusters are placed first so the surrounding free space is used well.
 const sorted=[...onscreen].sort((a,b)=>density(b)-density(a)||a.i-b.i);
 for(const p of sorted){
   const s=stops[p.i],plain=isPlainPoint(s),rad=plain?4:12,boxH=plain?23:30,gap=plain?4:5,labelW=Math.ceil(measure(s.n)),bw=pad*2+rad*2+gap+labelW+3;
   const candidates=[];
   function offer(cx,cy,left){
     let x=left?cx-bw+pad+rad:cx-pad-rad,y=cy-boxH/2;
     if(x<margin||x+bw>w-margin||y<margin||y+boxH>h-margin)return;
     const rect={x,y,w:bw,h:boxH,cx,cy,left,i:p.i,ax:p.x,ay:p.y};
     if(boxes.some(b=>intersects(rect,b)))return;
     // A callout should not conceal the actual dot of another destination.
     let obstruction=0;
     for(const other of onscreen){if(other.i!==p.i&&other.x>=x-2&&other.x<=x+bw+2&&other.y>=y-2&&other.y<=y+boxH+2)obstruction+=85}
     const d=Math.hypot(cx-p.x,cy-p.y);
     // Keep callouts close, with a weak preference for the original label side.
     const preferredLeft=s.label[0]<0;
     rect.score=d+obstruction+(left!==preferredLeft?4:0);
     candidates.push(rect);
   }
   for(const left of [s.label[0]<0,s.label[0]>=0]){
     offer(p.x,p.y,left);
     for(const r of [10,18,28,39,52,68,86,108,135,166,205]){
       for(let a=0;a<16;a++){let ang=2*Math.PI*a/16;offer(p.x+Math.cos(ang)*r,p.y+Math.sin(ang)*r,left)}
     }
   }
   // Grid search is a deterministic last resort on small screens or dense clusters.
   if(!candidates.length)for(const left of [false,true])for(let y=margin;y+boxH<=h-margin;y+=6)for(let x=margin;x+bw<=w-margin;x+=6)offer(left?x+bw-pad-rad:x+pad+rad,y+boxH/2,left);
   candidates.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
   let best=candidates[0];
   if(!best){ // Extremely small viewports keep the stop visible, even if some labels touch.
     let left=p.x>w/2,x=clamp(left?p.x-bw+pad+rad:p.x-pad-rad,margin,Math.max(margin,w-bw-margin)),y=clamp(p.y-boxH/2,margin,Math.max(margin,h-boxH-margin));
     best={x,y,w:bw,h:boxH,cx:left?x+bw-pad-rad:x+pad+rad,cy:y+boxH/2,left,i:p.i,ax:p.x,ay:p.y};
   }
   boxes.push(best);out.push(best);
 }
 return out;
}
function renderMap(){if(!map.clientWidth)return;drawGeography();const ctx=setupCanvas("routeCanvas");let pts=stops.slice(0,9).map(s=>project(s.lat,s.lon));pts.push(pts[0]);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#fff";ctx.lineWidth=5;ctx.lineJoin="round";ctx.stroke();ctx.setLineDash([7,5]);ctx.strokeStyle="#557e94";ctx.lineWidth=2.8;ctx.stroke();ctx.setLineDash([]);for(const i of [9,10]){let a=project(stops[3].lat,stops[3].lon),b=project(stops[i].lat,stops[i].lon);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.setLineDash([3,4]);ctx.strokeStyle="#b56943";ctx.lineWidth=1.5;ctx.stroke()}ctx.setLineDash([]);marks.innerHTML="";

 const points=stops.map((s,i)=>({...project(s.lat,s.lon),i}));
 ctx.font="650 12px system-ui";
 const layouts=layoutStops(points,map.clientWidth,map.clientHeight,n=>Math.max(n.length*6.6,ctx.measureText(n).width));
 // Draw a locator dot and a short leader from the genuine coordinate to each
 // shifted label. Route and side-trip lines continue to use genuine coordinates.
 for(const l of layouts){
    const s=stops[l.i],dist=Math.hypot(l.cx-l.ax,l.cy-l.ay);
    if(dist>3){ctx.beginPath();ctx.moveTo(l.ax,l.ay);ctx.lineTo(l.cx,l.cy);ctx.strokeStyle="#fff";ctx.lineWidth=3.2;ctx.stroke();ctx.strokeStyle=s.c==="Albania"?"#986244":"#537789";ctx.lineWidth=1.15;ctx.stroke()}
 }
 for(const l of layouts){
    const s=stops[l.i];
    ctx.beginPath();ctx.arc(l.ax,l.ay,isPlainPoint(s)?4:3.5,0,Math.PI*2);ctx.fillStyle=s.c==="Albania"?"#b56943":"#2a687e";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=1.4;ctx.stroke();
 }
 // Use one keyboard-accessible button per location. The entire label is clickable.
 for(const l of layouts){
    const s=stops[l.i],b=document.createElement("button");
    b.className="map-marker map-callout "+(s.c==="Albania"?"albania":"")+(active===l.i?" active":"")+(isPlainPoint(s)?" map-point":"")+(l.left?" label-left":"");
    b.dataset.index=String(l.i);b.style.left=l.x+"px";b.style.top=l.y+"px";b.style.width=l.w+"px";b.style.height=l.h+"px";
    b.innerHTML='<span class="pin" aria-hidden="true">'+(isPlainPoint(s)?"":l.i+1)+'</span><span class="stop-name">'+esc(s.n)+'</span>';
    b.title=s.n+" — "+s.d;b.setAttribute("aria-label",s.n+" "+s.d);b.onpointerdown=e=>e.stopPropagation();b.onclick=()=>detail(l.i);marks.appendChild(b);
 }

}
$("zoomIn").onclick=()=>{zoom=clamp(zoom+1,5,10.5);renderMap()};$("zoomOut").onclick=()=>{zoom=clamp(zoom-1,5,10.5);renderMap()};$("mapReset").onclick=fitRoute;
map.addEventListener("pointerdown",e=>{if(e.target.closest("button")||e.target.closest("a"))return;drag={x:e.clientX,y:e.clientY,c:world(center.lat,center.lon,zoom)};map.setPointerCapture?.(e.pointerId);map.classList.add("dragging")});
map.addEventListener("pointermove",e=>{if(!drag)return;center=inverse(drag.c.x-(e.clientX-drag.x),drag.c.y-(e.clientY-drag.y),zoom);center.lat=clamp(center.lat,34,44);center.lon=clamp(center.lon,15,29);renderMap()});
const endDrag=()=>{drag=null;map.classList.remove("dragging")};map.addEventListener("pointerup",endDrag);map.addEventListener("pointercancel",endDrag);
window.addEventListener("resize",()=>{fitRoute();detail(active)});
$("countryFilter").addEventListener("change",renderDays);$("daySearch").addEventListener("input",renderDays);$("transFilter").addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;filter=b.dataset.filter;$("transFilter").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));renderTransport()});$("print").onclick=()=>window.print();
window.addEventListener("beforeprint",()=>document.querySelectorAll("details").forEach(d=>d.open=true));
if("IntersectionObserver" in window){const ob=new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).forEach(e=>document.querySelectorAll(".nav a").forEach(a=>a.classList.toggle("active",a.hash==="#"+e.target.id))),{rootMargin:"-15% 0px -70% 0px"});document.querySelectorAll(".section").forEach(s=>ob.observe(s))}
$("stopSelect").innerHTML=stops.map((s,i)=>'<option value="'+i+'">'+esc(s.n)+'</option>').join("");$("stopSelect").addEventListener("change",e=>{let i=Number(e.target.value);center={lat:stops[i].lat,lon:stops[i].lon};zoom=Math.max(zoom,8);renderMap();detail(i)});renderFeatures();renderStays();renderDays();renderHotels();renderTransport();renderSights();fitRoute();detail(0);
}
init().catch(error=>{console.error(error);const banner=document.createElement("div");banner.setAttribute("role","alert");banner.className="load-error";banner.textContent="The trip data could not load. Open index.html from a web server, or use the self-contained offline planner.";document.querySelector("main").prepend(banner);});
