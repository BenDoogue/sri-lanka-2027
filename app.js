(function(){
const A=window.ACTS, IT=window.ITIN;
const BASES={hik:{n:"Hikkaduwa",full:"IBSON Villa, Seenigama",ll:[6.1630,80.0905],c:"#0f9d8a",d:"6–10 Jan"},aha:{n:"Ahangama",full:"Kabalana Palm Paradise",ll:[5.9730,80.3560],c:"#e76f51",d:"10–13 Jan"},hir:{n:"Hiriketiya",full:"Emma's Sea View",ll:[5.9636,80.7072],c:"#7b5cd6",d:"13–17 Jan"}};
const CMB=[7.1808,79.8841];
const CATS={temples:["🛕","Temples & ruins"],religion:["🙏","Religion"],offbeat:["🧭","Off the beaten track"],party:["🍹","Party & drinks"],wildlife:["🐘","Wildlife & parks"],sports:["🏄","Sports & water"],local:["🧺","Local life"],food:["🍛","Food"]};
const TABS=[{id:"plan",n:"🗓️ Itinerary",c:"#14213d",h:"Day-by-day plan",p:"6–17 Jan with times. Tap an activity to jump to its card."},
{id:"hik",n:"🌊 Hikkaduwa",c:"#0f9d8a",h:"Hikkaduwa · 6–10 Jan",p:"Base: IBSON Villa, Seenigama. Reefs, turtles, tsunami memorials, party nights."},
{id:"mid1",n:"🏰 Galle & Koggala",c:"#c08a1e",h:"Between Hikkaduwa & Ahangama",p:"Galle Fort, Unawatuna, Koggala. Times shown from the Ahangama base."},
{id:"aha",n:"🏄 Ahangama",c:"#e76f51",h:"Ahangama · 10–13 Jan",p:"Base: Kabalana Palm Paradise. Surf, cafés, toddy and arrack."},
{id:"mid2",n:"🐋 Mirissa & Matara",c:"#c08a1e",h:"Between Ahangama & Hiriketiya",p:"Weligama, Mirissa, Matara and Dondra Head."},
{id:"hir",n:"🌴 Hiriketiya",c:"#7b5cd6",h:"Hiriketiya · 13–17 Jan",p:"Base: Emma's Sea View. Surf bay, giant Buddha, blowhole, turtles, Tangalle."},
{id:"day",n:"🐆 Day trips inland",c:"#2a7f3f",h:"Day trips & an overnight",p:"Safaris, rainforests, sacred Kataragama and Ella as an overnight."}];
const byId=Object.fromEntries(A.map(a=>[a.id,a]));
let cur=0, cat=null; const maps={};
const $=s=>document.querySelector(s);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmtDrive=a=>{if(a.min==null)return"";const b=BASES[a.base].n;if(a.min<5)return"<5 min from "+b+" base";const h=Math.floor(a.min/60),m=a.min%60;return a.km+" km · "+(h?h+" h ":"")+(m?m+" min":"")+" from "+b};
// timeline
const tl=$("#timeline");[["Arrive","5 Jan","#0b3d5c",1,null],["Hikkaduwa","6–10","#0f9d8a",4,1],["Ahangama","10–13","#e76f51",3,3],["Hiriketiya","13–17","#7b5cd6",4,5],["Fly","17/18","#0b3d5c",1,null]].forEach(([n,d,c,w,t])=>{const e=document.createElement("div");e.style.background=c;e.style.flex=w;e.innerHTML="<b>"+n+"</b>"+d;if(t!=null)e.onclick=()=>go(t);tl.appendChild(e)});
$("#stats").textContent=A.length+" activities · "+IT.length+" days planned · "+Object.keys(CATS).length+" categories";
// tabs
const tabs=$("#tabs"),panes=$("#panes");
TABS.forEach((t,i)=>{const b=document.createElement("button");b.className="tab";b.textContent=t.n;b.style.setProperty("--c",t.c);b.onclick=()=>go(i);tabs.appendChild(b);
 const p=document.createElement("section");p.className="pane";p.id="pane-"+t.id;
 p.innerHTML='<div class="pane-head"><div class="badge" style="background:'+t.c+'">'+t.n.split(" ")[0]+'</div><div><h2>'+t.h+'</h2><p>'+t.p+'</p></div></div><p class="swipehint">Swipe left/right to change tab</p><div class="map" id="map-'+t.id+'"></div><div class="'+(t.id=="plan"?"days":"grid")+'"></div>';
 panes.appendChild(p)});
// chips
const chips=$("#chips");const mk=(k,l)=>{const c=document.createElement("button");c.className="chip"+(k===cat?" on":"");c.textContent=l;c.onclick=()=>{cat=k;[...chips.children].forEach(x=>x.classList.remove("on"));c.classList.add("on");render()};chips.appendChild(c)};
mk(null,"✨ All");Object.entries(CATS).forEach(([k,[e,l]])=>mk(k,e+" "+l));
function card(a){const t=TABS.find(x=>x.id==a.tab);const cs=a.cats.map(c=>'<span title="'+CATS[c][1]+'">'+CATS[c][0]+" "+CATS[c][1]+"</span>").join("");
 const img=a.img?'<img loading="lazy" src="'+a.img+'" alt="'+esc(a.name)+'">':"";
 const cr=a.credit?'<div class="credit">Photo: <a href="'+esc(a.credit.page)+'" target="_blank" rel="noopener">'+esc(a.credit.title.replace(/^File:/,""))+"</a>"+(a.credit.artist?" by "+esc(a.credit.artist):"")+" · "+esc(a.credit.license)+(a.shared?" (illustrative)":"")+"</div>":"";
 return '<article class="card" id="c-'+a.id+'" style="--c:'+t.c+'"><div class="ph">'+(a.img?"":CATS[a.cats[0]][0])+img+'<div class="cats">'+a.cats.map(c=>"<span>"+CATS[c][0]+"</span>").join("")+'</div>'+(a.min!=null?'<div class="drive">🚗 '+fmtDrive(a)+"</div>":"")+'</div><div class="body"><h3>'+esc(a.name)+'</h3><div class="meta"><b>When</b><span>'+esc(a.time)+'</span><b>Days</b><span>'+esc(a.days)+'</span><b>Cost</b><span>'+esc(a.cost)+(a.src?' · <a href="'+esc(a.src)+'" target="_blank" rel="noopener">source</a>':"")+'</span><b>Type</b><span>'+a.cats.map(c=>CATS[c][1]).join(", ")+'</span></div><p class="desc">'+esc(a.desc)+'</p><div class="tip">💡 '+esc(a.tip)+'</div><div class="links"><a href="https://www.google.com/maps/search/?api=1&query='+a.lat+","+a.lon+'" target="_blank" rel="noopener">📍 Google Maps</a><a href="https://www.openstreetmap.org/?mlat='+a.lat+"&mlon="+a.lon+'#map=15/'+a.lat+"/"+a.lon+'" target="_blank" rel="noopener">OSM</a></div>'+cr+"</div></article>"}
function icon(a,c){return L.divIcon({className:"",html:'<div class="pin" style="background:'+c+';width:26px;height:26px">'+CATS[a.cats[0]][0]+"</div>",iconSize:[26,26],iconAnchor:[13,13]})}
function home(k){return L.divIcon({className:"",html:'<div class="home" style="background:'+BASES[k].c+';width:32px;height:32px">🏠</div>',iconSize:[32,32],iconAnchor:[16,16]})}
function initMap(t){if(maps[t.id])return maps[t.id];const m=L.map("map-"+t.id,{scrollWheelZoom:false});L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"&copy; OpenStreetMap contributors"}).addTo(m);
 Object.entries(BASES).forEach(([k,b])=>L.marker(b.ll,{icon:home(k),zIndexOffset:1000}).addTo(m).bindPopup("<b>"+b.n+" base</b><br>"+b.full+"<br>"+b.d));
 if(t.id=="plan"){L.marker(CMB).addTo(m).bindPopup("<b>Colombo airport (CMB)</b>");L.polyline([CMB,BASES.hik.ll,BASES.aha.ll,BASES.hir.ll,CMB],{color:"#ff8a3d",weight:4,dashArray:"8 8"}).addTo(m)}
 const layer=L.layerGroup().addTo(m);maps[t.id]={m,layer};return maps[t.id]}
function fill(t){const mm=initMap(t);mm.layer.clearLayers();const pts=[];
 const list=t.id=="plan"?A:A.filter(a=>a.tab==t.id);const vis=list.filter(a=>!cat||a.cats.includes(cat));
 vis.forEach(a=>{const tt=TABS.find(x=>x.id==a.tab);L.marker([a.lat,a.lon],{icon:icon(a,tt.c)}).addTo(mm.layer).bindPopup("<b>"+esc(a.name)+"</b><br>"+esc(fmtDrive(a))+'<br><a href="#" data-j="'+a.id+'">Show card</a>');pts.push([a.lat,a.lon])});
 if(t.id!="plan"&&t.id!="day")[...new Set(list.map(a=>a.base))].forEach(k=>pts.push(BASES[k].ll));
 if(t.id=="plan")pts.push(CMB);
 setTimeout(()=>{mm.m.invalidateSize();if(pts.length)mm.m.fitBounds(pts,{padding:[24,24],maxZoom:14})},30);
 const box=document.querySelector("#pane-"+t.id+(t.id=="plan"?" .days":" .grid"));
 if(t.id=="plan"){box.innerHTML=IT.map(d=>{const c=d.b=="travel"?"#0b3d5c":BASES[d.b].c;const nm=d.b=="travel"?"Travel":BASES[d.b].n;
   return '<div class="day"><div class="day-h" style="background:'+c+'"><b>'+d.d+"</b><span>"+nm+" · "+esc(d.t)+"</span></div>"+d.items.filter(([tm,txt,id])=>!cat||!id||byId[id].cats.includes(cat)).map(([tm,txt,id])=>{const a=id&&byId[id];return '<div class="slot'+(tm=="Alt"?" alt":"")+'"><span class="tm">'+esc(tm)+"</span><span>"+(a&&a.img?'<img src="'+a.img+'" alt="" loading="lazy">':"")+(a?'<button data-j="'+id+'">'+esc(txt)+"</button>":esc(txt))+(a&&a.min!=null?'<br><small style="color:#5b6475">'+esc(fmtDrive(a))+"</small>":"")+"</span></div>"}).join("")+"</div>"}).join("")}
 else box.innerHTML=vis.length?vis.map(card).join(""):'<div class="empty">Nothing in this category here – try another chip.</div>'}
function render(){fill(TABS[cur])}
function go(i,back){if(i<0)i=TABS.length-1;if(i>=TABS.length)i=0;const dir=back!=null?back:i<cur;cur=i;
 [...panes.children].forEach((p,j)=>{p.classList.toggle("on",j==i);p.classList.toggle("back",j==i&&dir)});
 [...tabs.children].forEach((b,j)=>b.classList.toggle("on",j==i));tabs.children[i].scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"});
 $("#pagelabel").textContent=(i+1)+" / "+TABS.length+" · "+TABS[i].n;history.replaceState(null,"","#"+TABS[i].id);render()}
$("#prev").onclick=()=>go(cur-1,true);$("#next").onclick=()=>go(cur+1,false);
document.addEventListener("keydown",e=>{if(e.key=="ArrowLeft")go(cur-1,true);if(e.key=="ArrowRight")go(cur+1,false)});
let sx=0,sy=0,ok=false;panes.addEventListener("touchstart",e=>{ok=!e.target.closest(".leaflet-container");sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
panes.addEventListener("touchend",e=>{if(!ok)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>60&&Math.abs(dx)>1.5*Math.abs(dy))go(dx<0?cur+1:cur-1,dx>0)},{passive:true});
document.addEventListener("click",e=>{const j=e.target.closest("[data-j]");if(!j)return;e.preventDefault();const a=byId[j.dataset.j];cat=null;[...chips.children].forEach((x,k)=>x.classList.toggle("on",k==0));go(TABS.findIndex(t=>t.id==a.tab));setTimeout(()=>{const c=document.getElementById("c-"+a.id);if(c){c.scrollIntoView({behavior:"smooth",block:"start"});c.classList.add("flash");setTimeout(()=>c.classList.remove("flash"),1800)}},120)});
const h=location.hash.slice(1);go(Math.max(0,TABS.findIndex(t=>t.id==h)),false);
window.__go=go;
})();