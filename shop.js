/* ===== HANLI REEL - SHOP (Bazaar ka shopping system ab isi ऐप ke andar) ===== */
import {getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getAuth,signInAnonymously} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {getFirestore,collection,doc,setDoc,getDoc,getDocs,addDoc,updateDoc,deleteDoc,query,where,serverTimestamp,increment} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp());
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||"")||d}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const me=()=>jget("hanliCustomer",null);
const imgs=p=>p.images&&p.images.length?p.images:(p.image?[p.image]:[]);
const ms=x=>{try{return x&&x.toMillis?x.toMillis():0}catch(e){return 0}};
const num=n=>{n=Number(n||0);return n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"k":String(n)};
const comm=pr=>{let c=Math.round(pr*0.15);if(c<50)c=50;if(pr<50)c=pr;return{c:c,s:pr-c}};
const ini=n=>esc((String(n||"?").trim()[0]||"?").toUpperCase());
const FOL=()=>jget("hanliFollowed",[]);
const genOtp=()=>String(1000+(crypto.getRandomValues(new Uint32Array(1))[0]%9000));
const toast=m=>{const t=$("toast");if(!t){alert(m);return}t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(()=>{t.style.display="none"},2400)};
const OWNER_UPI="8850523876-2@axl",OWNER_NAME="Hanli Bzr",WHATSAPP="918850523876",RETURN_DAYS=3;
const REEL=location.origin+location.pathname;
const PAY_API="https://hanli-pay.nazimempire437.workers.dev"; /* Cloudflare Worker (Razorpay). Khali "" = purana hath wala UPI */
const ZONES=["Dhavai Nagar","Kidwai Nagar","Lakhipura","Kaanch Ke Pul","Ahmad Nagar","Gali No. 16 / Lakhipura Road","Islamabad","Bhumiya Ke Pul","Tala Factory","Shyam Nagar","100 Futa","Asiyana Colony","Tarapuri","60 Futa","Jamia Chowk","Dusra Area"];
const CATS=["Kurti","Saree","Suit","Jeans","Pants","Lehenga","Other"];
window.hz={};
let FC={},VW=new Set(),rv=null,PR=[],at=0,cat="All",q="",seller="",cur=null,size="",pend=null,geo=null,view="list",trk=null,lastOrder=null,leaf=null;

/* ===== STYLE ===== */
{const st=document.createElement("style");st.textContent=`
#hzApp{display:none;position:fixed;inset:0;z-index:10010;background:#F6F6F3;flex-direction:column;font-family:Arial,sans-serif;color:#1A1A1A}#hzApp.on{display:flex}
.hz-top,.hz-dt{display:flex;align-items:center;gap:10px;background:#0B3D2E;color:#fff;padding:12px 12px;border-bottom:2px solid #C9A227;flex-shrink:0}
.hz-top b,.hz-dt b{flex:1;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hz-top button,.hz-dt button{background:rgba(255,255,255,.14);color:#fff;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700}
#hzBody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:30px}
.hz-sb{padding:10px 12px 4px}.hz-sb input{margin:0;background:#fff}
.hz-chips{display:flex;gap:6px;overflow-x:auto;padding:6px 12px 10px;scrollbar-width:none}.hz-chips::-webkit-scrollbar{display:none}
.hz-chip{white-space:nowrap;background:#fff;border:1px solid #E7E5DE;color:#374151;padding:8px 14px;border-radius:20px;font-size:13px;font-weight:600}.hz-chip.on{background:#0B3D2E;color:#fff;border-color:#0B3D2E}
.hz-sel{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 12px 8px;padding:10px 12px;background:#0B3D2E;color:#fff;border-radius:12px;font-size:13px}.hz-sel b{flex:1}.hz-sel button{background:rgba(255,255,255,.18);color:#fff;padding:6px 10px;font-size:12px}
.hz-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:2px;padding:0;background:#E9E8E3;border-top:1px solid #E9E8E3}
.hz-c{background:#fff;border:0;border-radius:0;overflow:hidden;cursor:pointer}.hz-c img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#EEE}
.hz-ci{padding:8px 10px 12px}.hz-ci h4{font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hz-ci small{font-size:11px;color:#6B7280}
.hz-sl{display:block;font-size:11px;color:#0B3D2E;font-weight:700;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:2px 0}
.hz-pr{font-weight:800;font-size:16px}.hz-pr.big{font-size:24px}
.hz-mu{font-size:12px;color:#6B7280;margin:4px 0}
.hz-ov{display:none;position:fixed;inset:0;background:#fff;flex-direction:column;overflow:hidden}.hz-ov.on{display:flex}#hzDet{z-index:10011}#hzFlow{z-index:10012}
.hz-dbody,.hz-fb{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}.hz-fb{padding:14px}
#hzBig{width:100%;max-height:52vh;object-fit:contain;background:#111;display:block}
.hz-th{display:flex;gap:8px;overflow-x:auto;padding:10px 12px;background:#111}.hz-th img{width:56px;height:70px;object-fit:cover;border-radius:8px;border:2px solid transparent;opacity:.7}.hz-th img.on{border-color:#C9A227;opacity:1}
.hz-info{padding:14px}.hz-info h3{font-size:17px;margin:6px 0}.hz-lb{display:block;margin:14px 0 6px;font-size:13px}
.hz-sz{display:flex;flex-wrap:wrap;gap:8px}.hz-szb{background:#fff;border:1px solid #D9D6CC;border-radius:20px;padding:8px 14px;font-weight:700}.hz-szb.on{background:#0B3D2E;color:#fff;border-color:#0B3D2E}
.hz-bar{display:flex;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #E7E5DE;background:#fff;flex-shrink:0}
.hz-buy{flex:1;width:100%;background:#0B3D2E;color:#fff;padding:14px;font-size:15px;font-weight:800;border-radius:12px;margin-top:8px}.hz-bar .hz-buy{margin:0}
.hz-sec{background:#fff;color:#0B3D2E;border:1px solid #0B3D2E;padding:13px;border-radius:12px;font-weight:700;margin-top:8px;width:auto}.hz-fb .hz-sec{width:100%}
.hz-no{width:100%;background:#fff;color:#991B1B;border:1px solid #E9C4C4;padding:12px;border-radius:12px;margin-top:8px;font-weight:700}
.hz-loc{width:100%;background:#1E3A5F;color:#fff;padding:12px;border-radius:12px;margin-top:8px;font-weight:700}
.hz-row{display:flex;gap:12px;align-items:center;background:#F6F6F3;padding:10px;border-radius:12px}.hz-row img{width:80px;height:100px;object-fit:cover;border-radius:10px;background:#EEE}
.hz-addr{background:#F1F7F3;border:1px solid #CFE3DA;padding:12px;border-radius:12px;margin:12px 0;font-size:14px;line-height:1.6}
.hz-payb{background:#FAF7EA;border:1px solid #EADFB0;padding:12px;border-radius:12px;margin:12px 0}.hz-payb label{display:block;margin:8px 0;font-size:14px}.hz-payb input,.hz-ck input{width:auto;margin:0 6px 0 0}
.hz-ck{display:block;font-size:14px;margin:12px 0}
.hz-ok{background:#E4F1EA;border:1px solid #BFDDCB;color:#0B5B3A;padding:14px;border-radius:12px;text-align:center;margin-bottom:12px}
.hz-up{background:#F3EDFA;border:1px solid #D8C8EE;padding:14px;border-radius:12px;margin:12px 0;text-align:center}.hz-up .hz-buy{margin-top:8px}
.hz-o{background:#fff;border:1px solid #E7E5DE;border-radius:12px;padding:12px;margin:10px 12px}.hz-o .hz-row{background:#fff;padding:0}
.hz-bd{display:inline-block;padding:3px 9px;border-radius:6px;font-size:11px;font-weight:700;background:#F7F0DC;color:#7A5A0A}.hz-bad{display:inline-block;margin-top:8px;color:#991B1B;font-weight:700;font-size:13px}
.hz-steps{display:flex;margin:12px 0 4px}.hz-st{flex:1;text-align:center;font-size:10px;color:#9CA3AF;font-weight:700}.hz-st i{display:block;width:22px;height:22px;border-radius:50%;background:#E5E7EB;margin:0 auto 3px;font-style:normal;font-size:12px;line-height:22px;color:#fff}.hz-st.on{color:#0B3D2E}.hz-st.on i{background:#0B3D2E}
.hz-code{background:#EDE9FE;border:1px solid #C4B5FD;color:#4C1D95;padding:12px;border-radius:12px;margin-top:10px;text-align:center;font-size:12px}.hz-code span{display:block;font-size:26px;font-weight:800;letter-spacing:4px}
.hz-ret{background:#FAF7EA;border:1px solid #EADFB0;color:#7A5A0A}
#hzTrk{display:none;position:fixed;inset:0;z-index:10013;background:#fff;flex-direction:column}#hzTrk.on{display:flex}#hzMap{flex:1;min-height:240px;background:#E5E7EB}#hzTrkI{padding:12px 14px;border-top:1px solid #eee;font-size:14px;line-height:1.6;max-height:42vh;overflow-y:auto}
#hzApp select,#hzFlow select,#hzApp input[type=text],#hzApp input:not([type]),#hzApp input[type=tel],#hzFlow input:not([type=checkbox]):not([type=radio]){width:100%;padding:13px;margin:7px 0;border:1px solid #E5E7EB;border-radius:10px;font-size:15px;background:#fff}
.hz-sk{height:180px;margin:10px 12px;border-radius:12px;background:linear-gradient(90deg,#eee,#f8f8f8,#eee);background-size:200% 100%;animation:hzs 1.2s linear infinite}@keyframes hzs{to{background-position:-200% 0}}
#hzRev{z-index:10014}
.hz-meta{display:flex;gap:10px;font-size:11px;color:#6B7280;margin-top:3px;flex-wrap:wrap}.hz-meta span{white-space:nowrap}
.hz-fm{background:#0B3D2E;color:#fff;font-size:11px;font-weight:800;padding:5px 12px;border-radius:20px;margin-top:6px}.hz-fm.on{background:#E4F1EA;color:#0B7A3E;border:1px solid #BFDDCB}
.hz-shop{background:#0B3D2E;color:#fff;margin:0 12px 12px;border-radius:16px;padding:16px;border-bottom:3px solid #C9A227}
.hz-shr{display:flex;gap:12px;align-items:center}.hz-shr h3{font-size:18px}.hz-shr p{font-size:12px;color:#CFE3DA}
.hz-av{width:46px;height:46px;border-radius:50%;background:#C9A227;color:#0B3D2E;font-weight:800;font-size:20px;display:flex;align-items:center;justify-content:center;flex-shrink:0}.hz-av.sm{width:34px;height:34px;font-size:15px;background:#0B3D2E;color:#fff}
.hz-stt{display:flex;margin:14px 0 8px;text-align:center}.hz-stt div{flex:1}.hz-stt b{display:block;font-size:19px}.hz-stt span{font-size:11px;color:#CFE3DA}
.hz-sbt{display:flex;gap:8px;margin-top:10px}.hz-sbt button{flex:1;background:rgba(255,255,255,.16);color:#fff;padding:10px 4px;font-size:13px;font-weight:700}.hz-sbt button.on{background:#E4F1EA;color:#0B5B3A}
.hz-all{width:100%;background:transparent;color:#CFE3DA;margin-top:8px;font-size:12px;padding:6px}
.hz-rsum{display:flex;gap:14px;justify-content:center;font-weight:700;font-size:14px;padding:10px;background:#F6F6F3;border-bottom:1px solid #E7E5DE;flex-shrink:0}
.hz-rv{display:flex;gap:10px;padding:12px 14px;border-bottom:1px solid #F0EEE8;align-items:flex-start}.hz-rv p{font-size:14px;margin-top:4px;word-break:break-word}
.hz-del{background:none;font-size:16px;padding:6px}
.hz-rbar{padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #E7E5DE;background:#fff;flex-shrink:0}.hz-moods{display:flex;gap:6px;margin-bottom:8px}
`;document.head.appendChild(st)}

/* ===== DOM ===== */
{const r=document.createElement("div");
 r.innerHTML='<div id="hzApp"><div class="hz-top"><button id="hzBack">←</button><b>🛍️ Hanli Shop</b><button id="hzOrd">📦 Mere Orders</button></div><div id="hzBody"></div></div><div id="hzDet" class="hz-ov"></div><div id="hzFlow" class="hz-ov"></div><div id="hzRev" class="hz-ov"></div><div id="hzTrk"><div class="hz-dt"><button onclick="hz.trkClose()">←</button><b id="hzTrkT">Courier</b></div><div id="hzMap"></div><div id="hzTrkI"></div></div>';
 document.body.appendChild(r)}

/* ===== OPEN / CLOSE ===== */
function openApp(){
 const a=$("hzApp");if(a.classList.contains("on"))return;
 a.classList.add("on");document.body.style.overflow="hidden";
 document.querySelectorAll("video").forEach(v=>{try{v.pause()}catch(e){}});
 try{history.pushState({hz:1},"")}catch(e){}
}
function closeApp(){["hzDet","hzFlow","hzRev"].forEach(i=>$(i).classList.remove("on"));rv=null;hz.trkClose();$("hzApp").classList.remove("on");document.body.style.overflow=""}
window.addEventListener("popstate",()=>{if($("hzApp").classList.contains("on"))closeApp()});
$("hzBack").onclick=()=>{if(view==="orders"||seller){seller="";listView()}else closeApp()};
$("hzOrd").onclick=()=>ordersView();
hz.open=async()=>{openApp();listView();await load();grid()};
hz.flowClose=()=>$("hzFlow").classList.remove("on");
hz.detClose=()=>{$("hzDet").classList.remove("on");if(view==="list")grid()};

/* ===== PRODUCTS ===== */
function rank(list){
 const now=Date.now();
 return list.map(p=>{const v=Number(p.views||0),o=Number(p.orders||0),d=Math.max(0,(now-(ms(p.createdAt)||now))/86400000);
  return{p:p,x:((o*10+Math.log10(v+1)*3+(v<20&&d<7?4:0))/Math.pow(d/7+1,0.6))*(0.9+Math.random()*0.2)}}).sort((a,b)=>b.x-a.x).map(o=>o.p);
}
async function load(force){
 if(!force&&PR.length&&Date.now()-at<120000)return;
 try{const s=await getDocs(query(collection(db,"products"),where("approved","==",true)));PR=rank(s.docs.map(d=>({id:d.id,...d.data()})));at=Date.now();try{const ss=await getDocs(collection(db,"sellers"));ss.forEach(d=>{FC[d.id]=Number(d.data().followers||0)})}catch(e2){}}
 catch(e){$("hzBody").innerHTML='<p class="hz-mu" style="padding:20px">'+esc(e.message)+'</p>'}
}
function listView(){
 view="list";
 const sn=seller&&(PR.find(p=>p.sellerUid===seller)||{}).seller;
 $("hzBody").innerHTML='<div class="hz-sb"><input id="hzQ" placeholder="🔍 Kurti, Saree, Pajama... Kya chahiye?" value="'+esc(q)+'"></div><div class="hz-chips">'+["All"].concat(CATS).map(c=>'<button class="hz-chip'+(c===cat?" on":"")+'" onclick="hz.cat(\''+c+'\')">'+(c==="All"?"Sab":c)+'</button>').join("")+'</div>'
 +(seller?shopHead():"")
 +'<div id="hzGrid" class="hz-grid">'+(PR.length?"":'<div class="hz-sk"></div><div class="hz-sk"></div>')+'</div>';
 $("hzQ").oninput=e=>{q=e.target.value;grid()};
 grid();
 if(seller)shopStats();
}
function grid(){
 const g=$("hzGrid");if(!g||view!=="list")return;
 const t=q.trim().toLowerCase();
 const l=PR.filter(p=>(cat==="All"||p.category===cat)&&(!seller||p.sellerUid===seller)&&(!t||(p.name||"").toLowerCase().includes(t)||(p.category||"").toLowerCase().includes(t)||(p.seller||"").toLowerCase().includes(t)));
 g.innerHTML=l.map(p=>'<div class="hz-c" onclick="hz.det(\''+p.id+'\')"><img src="'+esc(imgs(p)[0]||"")+'" loading="lazy" alt="" onerror="this.style.visibility=\'hidden\'"><div class="hz-ci"><h4>'+esc(p.name)+'</h4><span class="hz-sl" onclick="event.stopPropagation();hz.seller(\''+esc(p.sellerUid||"")+'\')">🏪 '+esc(p.seller||"Seller")+' ›</span><div class="hz-pr">₹'+p.price+'</div><div class="hz-meta"><span>👁️ '+num(p.views)+'</span><span>👥 '+num(FC[p.sellerUid]||0)+'</span><span onclick="event.stopPropagation();hz.rev(\'product\',\''+p.id+'\')">💬 <b class="hz-cc" data-p="'+p.id+'">'+num(p.comments)+'</b></span></div><button class="hz-fm'+(FOL().includes(p.sellerUid)?" on":"")+'" onclick="event.stopPropagation();hz.follow(\''+esc(p.sellerUid||"")+'\',this)">'+(FOL().includes(p.sellerUid)?"✓ Following":"+ Follow")+'</button></div></div>').join("")||(PR.length?'<p class="hz-mu" style="grid-column:1/-1;text-align:center;padding:30px">Koi product nahi mila.</p>':"");
}
hz.cat=c=>{cat=c;listView()};
hz.seller=async u=>{openApp();seller=u||"";if(!PR.length)await load();listView()};
hz.shareShop=async()=>{if(!seller)return;const l=REEL+"?shop="+seller,sn=(PR.find(p=>p.sellerUid===seller)||{}).seller||"Dukaan",t="🏪 "+sn+" Ka Catalogue\n👇 Saare products yahan dekho:\n"+l;try{if(navigator.share)await navigator.share({title:sn,text:t});else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}catch(e){}};

/* ===== PRODUCT DETAIL ===== */
hz.det=async id=>{
 let p=PR.find(x=>x.id===id);
 if(!p){try{const g=await getDoc(doc(db,"products",id));if(g.exists())p={id:id,...g.data()}}catch(e){}}
 if(!p){toast("Product nahi mila");return}
 openApp();if(!$("hzBody").innerHTML){listView();load().then(()=>grid())}
 cur=p;p.views=Number(p.views||0)+1;VW.add(id);updateDoc(doc(db,"products",id),{views:increment(1)}).catch(()=>{});size=(p.sizes||["Free Size"])[0];
 const im=imgs(p),sz=p.sizes||["Free Size"];
 $("hzDet").innerHTML='<div class="hz-dt"><button onclick="hz.detClose()">←</button><b>'+esc(p.name)+'</b></div><div class="hz-dbody"><img id="hzBig" src="'+esc(im[0]||"")+'" alt=""><div class="hz-th">'+im.map((s,i)=>'<img src="'+esc(s)+'" class="'+(i?"":"on")+'" onclick="hz.big('+i+',this)" alt="">').join("")+'</div><div class="hz-info"><div class="hz-pr big">₹'+p.price+'</div><h3>'+esc(p.name)+'</h3><p class="hz-mu">Wahi seller rate • '+im.length+' photo</p><span class="hz-sl" style="font-size:13px" onclick="hz.detClose();hz.seller(\''+esc(p.sellerUid||"")+'\')">🏪 '+esc(p.seller||"Seller")+(p.city?" • "+esc(p.city):"")+' ›</span><p class="hz-mu">👁️ '+num(p.views)+' views • 👥 '+num(FC[p.sellerUid]||0)+' followers</p><button class="hz-sec" style="width:100%;margin:6px 0 0" onclick="hz.rev(\'product\',\''+p.id+'\')">💬 Reviews / Chat (<span class="hz-cc" data-p="'+p.id+'">'+num(p.comments)+'</span>)</button><b class="hz-lb">Size Chuno</b><div class="hz-sz">'+sz.map(s=>'<button class="hz-szb'+(s===size?" on":"")+'" data-s="'+esc(s)+'" onclick="hz.size(this)">'+esc(s)+'</button>').join("")+'</div></div></div><div class="hz-bar"><button class="hz-sec" onclick="hz.shareProd()">↗ Share</button><button class="hz-buy" onclick="hz.order()">🛍️ Order Karo</button></div>';
 $("hzDet").classList.add("on");
};
hz.big=(i,el)=>{if(!cur)return;$("hzBig").src=imgs(cur)[i];document.querySelectorAll(".hz-th img").forEach(x=>x.classList.remove("on"));el.classList.add("on")};
hz.size=el=>{size=el.dataset.s;document.querySelectorAll(".hz-szb").forEach(b=>b.classList.remove("on"));el.classList.add("on")};
hz.shareProd=async()=>{if(!cur)return;const t=cur.name+"\nPrice: ₹"+cur.price+" - Wahi Seller Rate!\n"+REEL+"?product="+cur.id;try{if(navigator.share)await navigator.share({title:"Hanli Shop - "+cur.name,text:t});else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}catch(e){}};

/* ===== ORDER FLOW ===== */
function flow(h){const f=$("hzFlow");f.innerHTML=h;f.classList.add("on")}
const shipOf=()=>{const c=me()||{},s=jget("hanliShip",null);return(s&&s.phone===c.phone)?s:{phone:c.phone,address:c.address||"",zone:""}};
hz.order=()=>{
 const c=me();
 if(!c||!c.phone){alert("Order karne ke liye pehle Login karo!");closeApp();if(window.showTab)window.showTab("prof");return}
 pend={p:cur,size:size};
 const s=shipOf();if(s.address&&s.zone)confirmStep();else hz.addr();
};
hz.addr=()=>{
 const c=me()||{},s=shipOf();geo=(s.lat!=null&&s.lng!=null)?{lat:s.lat,lng:s.lng}:null;
 flow('<div class="hz-dt"><button onclick="hz.flowClose()">←</button><b>📍 Delivery Address</b></div><div class="hz-fb"><p class="hz-mu">Sirf pehli baar bharna hai.</p><input id="hzN" value="'+esc(c.name||"")+'" readonly><input id="hzP" value="'+esc(c.phone||"")+'" readonly><input id="hzA" placeholder="Poora Address (ghar no., gali, mohalla)" value="'+esc(s.address||"")+'"><select id="hzZ"><option value="">📍 Apna Area / Zone Chuno</option>'+ZONES.map(z=>'<option'+(z===s.zone?" selected":"")+'>'+z+'</option>').join("")+'</select><button class="hz-loc" onclick="hz.loc()">📍 Meri Location Bhejo (Courier Ko Asaani Hogi)</button><p id="hzLS" class="hz-mu"></p><button class="hz-buy" onclick="hz.saveAddr()">✅ Save Karo Aur Aage Badho</button></div>');
 locStat();
};
function locStat(){const e=$("hzLS");if(e)e.textContent=geo?"✅ Location mil gayi - Courier seedha aap tak pahunchega":"Location abhi nahi li hai"}
hz.loc=()=>{
 const e=$("hzLS");
 if(!navigator.geolocation){e.textContent="Is browser me location nahi chalti.";return}
 e.textContent="⏳ Location le rahe hain... 'Allow' dabao";
 navigator.geolocation.getCurrentPosition(p=>{geo={lat:p.coords.latitude,lng:p.coords.longitude};locStat()},er=>{e.textContent=er&&er.code===1?"❌ Location ki permission Allow karo (Settings → Browser → Location).":"❌ Location nahi mili. GPS chalu karke dobara try karo."},{enableHighAccuracy:true,timeout:20000,maximumAge:0});
};
hz.saveAddr=()=>{
 const c=me();if(!c)return;
 const a=$("hzA").value.trim(),z=$("hzZ").value;
 if(a.length<8){toast("Poora address bharo!");return}
 if(!z){toast("Apna Area / Zone chuno!");return}
 if(!geo&&!confirm("📍 Aapne Location nahi bheji.\n\nBina location ke courier ko ghar dhundhne me der lag sakti hai.\n\nPhir bhi aage badhna hai?"))return;
 const s={phone:c.phone,address:a,zone:z};if(geo){s.lat=geo.lat;s.lng=geo.lng}
 jset("hanliShip",s);confirmStep();
};
function confirmStep(){
 const p=pend.p,c=me(),s=shipOf();
 flow('<div class="hz-dt"><button onclick="hz.flowClose()">←</button><b>⚠️ Pakka Order Karna Hai?</b></div><div class="hz-fb"><div class="hz-row"><img src="'+esc(imgs(p)[0]||"")+'" alt=""><div><b>'+esc(p.name)+'</b><div class="hz-pr">₹'+p.price+'</div><small>Size: '+esc(pend.size)+' • Wahi Seller Rate</small></div></div>'
 +'<div class="hz-addr"><b>'+esc(c.name)+'</b><br>📞 '+esc(c.phone)+'<br>🏠 '+esc(s.address)+'<br>📍 '+esc(s.zone)+(s.lat!=null?"<br>✅ Location saved":"<br>⚠️ Location nahi hai")+'</div>'
 +'<div class="hz-payb"><b>💳 Payment Kaise Karoge?</b><label><input type="radio" name="hzPay" value="COD" checked>💵 Cash on Delivery</label><label><input type="radio" name="hzPay" value="UPI">💳 Online Pay - UPI</label><small class="hz-mu">Payment Receiver: <b>'+OWNER_NAME+'</b></small></div>'
 +'<button class="hz-sec" onclick="hz.addr()">✏️ Address Badalna Hai?</button><label class="hz-ck"><input type="checkbox" id="hzOk">Haan, mujhe ye order chahiye.</label><button class="hz-buy" id="hzGo" onclick="hz.go()">✅ Haan, Pakka Order Karo</button><button class="hz-no" onclick="hz.flowClose()">❌ Cancel</button></div>');
}
hz.go=async()=>{
 if(!$("hzOk").checked){toast("Pehle Tick Karo!");return}
 const pm=document.querySelector('input[name="hzPay"]:checked'),pay=pm?pm.value:"COD";
 const btn=$("hzGo");btn.disabled=true;btn.textContent="⏳ Order ho raha hai...";
 const p=pend.p,sz=pend.size,c=me(),s=shipOf(),cm=comm(p.price),oid="HB"+Date.now().toString().slice(-6);
 let docId="";
 try{
  if(!auth.currentUser){try{await signInAnonymously(auth)}catch(e0){}}
  const uid=auth.currentUser?auth.currentUser.uid:"",otp=genOtp();
  const r=await addDoc(collection(db,"orders"),{customerUid:uid,otpRequired:true,productId:p.id,productName:p.name,price:p.price,size:sz,seller:p.seller,sellerUid:p.sellerUid,sellerId:p.sellerId,sellerMobile:p.sellerMobile||"",city:p.city||"",customerName:c.name,customerPhone:c.phone,customerAddress:s.address,customerZone:s.zone||"",customerLat:(s.lat!=null?s.lat:null),customerLng:(s.lng!=null?s.lng:null),commission:cm.c,sellerGets:cm.s,status:"Pending",paymentMethod:pay,paymentStatus:pay==="UPI"?(PAY_API?"Awaiting Payment":"Awaiting UTR"):"COD",utr:"",productImage:imgs(p)[0]||"",createdAt:serverTimestamp()});
  docId=r.id;
  try{await setDoc(doc(db,"orderOtps",r.id),{otp:otp,customerUid:uid,at:Date.now()});try{localStorage.setItem("hanliOtp_"+r.id,otp)}catch(e3){}}catch(e2){toast("Delivery Code nahi ban paya: "+e2.message)}
  updateDoc(doc(db,"products",p.id),{orders:increment(1)}).catch(()=>{});if(!VW.has(p.id)){VW.add(p.id);p.views=Number(p.views||0)+1;updateDoc(doc(db,"products",p.id),{views:increment(1)}).catch(()=>{})}
 }catch(e){alert("⚠️ Order server pe save nahi hua: "+e.message+"\n\nWhatsApp pe order bhej do, owner dekh lega.")}
 lastOrder={p:p,size:sz,pay:pay,oid:oid,docId:docId,c:c,s:s,cm:cm,utr:""};
 pend=null;doneStep();
 if(pay==="UPI"&&PAY_API&&docId)setTimeout(()=>hz.payNow(),500);
};
function waText(){
 const o=lastOrder,p=o.p,c=o.c,s=o.s;
 const pt=o.pay==="UPI"?"💳 PAYMENT: ONLINE UPI\n💰 Amount: ₹"+p.price+" - Wahi Seller Rate!\n🏦 Payee: "+OWNER_NAME+"\n🧾 UTR: "+(o.utr||"Awaiting UTR"):"💵 PAYMENT: Cash on Delivery\n💰 Cash Amount: ₹"+p.price+" - Wahi Seller Rate!";
 return "🔔 NEW ORDER - HANLI BZR - "+(o.pay==="UPI"?"💳 ONLINE":"💵 COD")+"\nProduct: "+p.name+"\nSize: "+o.size+"\nPrice: ₹"+p.price+" - Wahi Seller Rate!\nOrder No: "+o.oid+"\n"+pt+"\nSeller: "+p.seller+" ("+p.sellerId+") Mobile: "+(p.sellerMobile||"")+"\nCustomer: "+c.name+" Phone: "+c.phone+" Address: "+s.address+"\n📍 Area: "+(s.zone||"-")+(s.lat!=null?"\n🗺️ Location: https://www.google.com/maps?q="+s.lat+","+s.lng:"")+"\nCommission: ₹"+o.cm.c+" | Seller ko ₹"+o.cm.s;
}
function doneStep(){
 const o=lastOrder,p=o.p;
 const wait=o.pay==="UPI"&&PAY_API&&o.docId&&!o.paid;
 flow('<div class="hz-dt"><b id="hzDT">'+(wait?"⏳ Payment Baaki Hai":"✅ Order Save Ho Gaya!")+'</b></div><div class="hz-fb"><div class="hz-ok"><b>Order No: '+esc(o.oid)+'</b><br>'+esc(p.name)+' • Size '+esc(o.size)+' • ₹'+p.price+'<br>'+(o.pay==="UPI"?"💳 Online UPI":"💵 Cash on Delivery")+'</div>'
 +(o.pay==="UPI"&&PAY_API&&o.docId?payPanel(p):o.pay==="UPI"?'<div class="hz-up" id="hzUp"><b>💳 Ab Online Pay Karo</b><p class="hz-mu">Payment Receiver: <b>'+OWNER_NAME+'</b><br>Amount: <b>₹'+p.price+'</b></p><button class="hz-buy" style="background:#5F259F" onclick="hz.pay(\'phonepe://pay\')">💜 PhonePe Se Pay Karo</button><button class="hz-buy" style="background:#4285F4" onclick="hz.pay(\'tez://upi/pay\')">💙 GPay Se Pay Karo</button><button class="hz-buy" style="background:#00B9F1" onclick="hz.pay(\'paytmmp://pay\')">💙 Paytm Se Pay Karo</button><div id="hzUtrBox"><input id="hzU" placeholder="Pay karke UTR / Transaction ID yahan daalo"><button class="hz-sec" onclick="hz.utr()">✅ UTR Bhej Diya</button></div></div>':"")
 +(wait?'<p class="hz-mu">Payment hone ke baad hi order seller ko jayega.</p>':"")+'<button class="hz-buy" id="hzWA" style="background:#25D366'+(wait?";display:none":"")+'" onclick="hz.wa()">💬 WhatsApp Pe Order Bhejo</button><button class="hz-sec" style="width:100%" onclick="hz.flowClose();ordersView()">📦 Mere Orders Dekho</button><button class="hz-no" onclick="hz.flowClose();closeShop()">Band Karo</button></div>');
}
window.closeShop=closeApp;
hz.pay=base=>{const p=lastOrder.p;window.location.href=base+"?pa="+OWNER_UPI+"&pn="+encodeURIComponent(OWNER_NAME)+"&am="+p.price+"&cu=INR&tn="+encodeURIComponent("Hanli Bzr Order "+lastOrder.oid)};
hz.utr=async()=>{
 const u=$("hzU").value.trim();if(u.length<6){toast("UTR daalo!");return}
 lastOrder.utr=u;
 if(lastOrder.docId){try{await updateDoc(doc(db,"orders",lastOrder.docId),{utr:u,paymentStatus:"UTR Submitted"})}catch(e){}}
 $("hzUtrBox").innerHTML='<p style="color:#065F46;font-weight:700;margin-top:10px">✅ UTR Save Ho Gaya: '+esc(u)+'</p>';
};
hz.wa=()=>{
 if(lastOrder.pay==="UPI"&&!lastOrder.utr&&!confirm(PAY_API?"⚠️ Payment abhi nahi hua hai! Phir bhi bhejna hai?":"⚠️ UTR nahi daala hai! Phir bhi bhejna hai?"))return;
 let t=waText();if(lastOrder.pay==="UPI"&&!lastOrder.utr)t+="\n⚠️ UTR Nahi Diya - Owner Bank SMS se Check Karega!";
 window.open("https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(t),"_blank");
};

/* ===== RAZORPAY ONLINE PAYMENT ===== */
let rzLoad=null;
function loadRzp(){
 if(window.Razorpay)return Promise.resolve();
 if(rzLoad)return rzLoad;
 rzLoad=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://checkout.razorpay.com/v1/checkout.js";sc.onload=res;sc.onerror=()=>{rzLoad=null;rej(new Error("Payment ka page load nahi hua. Internet check karo."))};document.head.appendChild(sc)});
 return rzLoad;
}
async function rzPay(o,done){
 const r=await fetch(PAY_API+"/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:o.docId})});
 const d=await r.json();
 if(d.paid){done(null);return}
 if(!d.ok)throw new Error(d.error||"Payment shuru nahi hua");
 await loadRzp();
 await new Promise((res,rej)=>{
  const rz=new window.Razorpay({key:d.key,amount:d.amount,currency:"INR",name:"Hanli Reel",description:o.name,order_id:d.rzpOrderId,prefill:{name:o.cname||"",contact:o.phone||""},theme:{color:"#0B3D2E"},
   handler:async resp=>{
    try{
     const v=await fetch(PAY_API+"/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:o.docId,razorpay_order_id:resp.razorpay_order_id,razorpay_payment_id:resp.razorpay_payment_id,razorpay_signature:resp.razorpay_signature})});
     const j=await v.json();if(!j.ok)throw new Error(j.error||"Payment pakka nahi ho paya");
     done(j.paymentId);res();
    }catch(e){rej(e)}
   },
   modal:{ondismiss:()=>rej(new Error("Payment beech me band ho gaya"))}});
  rz.on("payment.failed",x=>rej(new Error((x.error&&x.error.description)||"Payment fail ho gaya")));
  rz.open();
 });
}
function payPanel(p){return '<div class="hz-up" id="hzUp"><b>💳 Online Payment</b><p class="hz-mu" id="hzPS">Payment Receiver: <b>'+OWNER_NAME+'</b><br>Amount: <b>₹'+p.price+'</b></p><button class="hz-buy" id="hzPB" style="background:#5F259F" onclick="hz.payNow()">💳 Abhi Pay Karo</button></div>'}
hz.payNow=async()=>{
 const o=lastOrder;if(!o||!o.docId)return;
 const b=$("hzPB"),st=$("hzPS");
 if(b){b.disabled=true;b.textContent="⏳ Payment khul raha hai..."}
 try{
  await rzPay({docId:o.docId,name:o.p.name,cname:o.c.name,phone:o.c.phone},pid=>{if(pid)o.utr=pid;o.paid=true});
  const dt=$("hzDT");if(dt)dt.textContent="✅ Order Confirm Ho Gaya!";
  const wa=$("hzWA");if(wa)wa.style.display="";
  const u=$("hzUp");if(u)u.innerHTML='<b style="color:#065F46">✅ Payment Ho Gaya!</b><p class="hz-mu">Reference: '+esc(o.utr||"")+'</p>';
 }catch(e){
  if(b){b.disabled=false;b.textContent="💳 Dobara Pay Karo"}
  if(st)st.insertAdjacentHTML("beforeend",'<br><span style="color:#991B1B">'+esc(e.message)+'</span>');
 }
};
hz.payOrder=async id=>{
 const o=(window._hzOrd||[]).find(x=>x.id===id);if(!o)return;
 try{await rzPay({docId:id,name:o.productName||"Order",cname:o.customerName,phone:o.customerPhone},()=>{});toast("✅ Payment ho gaya!");ordersView()}
 catch(e){alert("Payment nahi hua: "+e.message)}
};

/* ===== MERE ORDERS ===== */
const steps=(L,idx)=>'<div class="hz-steps">'+L.map((t,i)=>'<div class="hz-st'+(i<=idx?" on":"")+'"><i>'+(i<=idx?"✓":"")+'</i>'+t+'</div>').join("")+'</div>';
const stepsHtml=s=>s==="Rejected"?'<span class="hz-bad">❌ Seller ne Order Reject kar diya</span>':steps(["Order Mila","Accept Hua","Courier Le Gaya","Deliver Hua"],({Pending:0,Accepted:1,Shipped:2,Delivered:3})[s]||0);
function returnHtml(o){
 const rs=o.returnStatus;
 if(!rs){
  if(o.status!=="Delivered")return "";
  const d=ms(o.deliveredAt);if(!d)return "";
  const left=d+RETURN_DAYS*86400000-Date.now();
  if(left<=0)return '<p class="hz-mu">↩️ Return ki mohlat ('+RETURN_DAYS+' din) khatam ho chuki hai.</p>';
  return '<button class="hz-buy" style="background:#B45309" onclick="hz.ret(\''+o.id+'\')">↩️ Return Karo ('+Math.max(1,Math.ceil(left/86400000))+' din baaki)</button>';
 }
 if(rs==="Rejected")return '<span class="hz-bad">❌ Aapka return reject ho gaya</span>';
 const idx={Requested:0,PickedUp:1,Returned:2,Refunded:3}[rs]||0;
 let h='<div style="margin-top:10px;font-size:13px;font-weight:700">↩️ Return</div>'+steps(["Return Manga","Courier Ne Liya","Seller Ko Wapas","Refund Hua"],idx);
 if(rs==="Requested"||rs==="PickedUp")h+='<div class="hz-code hz-ret">🔐 <b>Return Code</b><span id="hzRet-'+o.id+'">...</span>Ye code courier ko tab do jab wo aapse maal le. Pehle kisi ko mat batana.</div>';
 if(rs==="Returned")h+='<p class="hz-mu">✅ Maal seller ko wapas mil gaya. Refund jald UPI se aayega.</p>';
 if(rs==="Refunded")h+='<p class="hz-mu" style="color:#065F46">✅ Refund ho gaya. UTR: '+esc(o.refundUtr||"-")+'</p>';
 return h;
}
async function fillCode(elId,key,col,field){
 const el=$(elId);if(!el)return;let c="";
 try{c=localStorage.getItem(key)||""}catch(e){}
 if(!c){try{const g=await getDoc(doc(db,col,key.split("_")[1]));if(g.exists())c=g.data()[field]||""}catch(e){}}
 el.textContent=c||"Code nahi mila";
}
async function ordersView(){
 openApp();view="orders";const b=$("hzBody"),c=me();
 if(!c||!c.phone){b.innerHTML='<p class="hz-mu" style="padding:30px;text-align:center">Orders dekhne ke liye pehle Login karo.</p><div style="padding:0 20px"><button class="hz-buy" onclick="closeShop();showTab(\'prof\')">👤 Login Karo</button></div>';return}
 b.innerHTML='<div class="hz-sk"></div><div class="hz-sk"></div>';
 let list=[];
 try{
  let s;try{s=await getDocs(query(collection(db,"orders"),where("customerPhone","==",c.phone)))}catch(e1){s=await getDocs(collection(db,"orders"))}
  s.forEach(d=>{const o={id:d.id,...d.data()};if(o.customerPhone===c.phone)list.push(o)});
 }catch(e){b.innerHTML='<p class="hz-mu" style="padding:20px">'+esc(e.message)+'</p>';return}
 list.sort((x,y)=>ms(y.createdAt)-ms(x.createdAt));
 if(!list.length){b.innerHTML='<p class="hz-mu" style="padding:30px;text-align:center">Abhi koi order nahi hai.</p>';return}
 window._hzOrd=list;
 b.innerHTML='<h3 style="padding:12px 14px 0">📦 Mere Orders</h3>'+list.map(o=>{
  const img=o.productImage||"";
  const pay=o.paymentMethod==="UPI"?'<div class="hz-ok" style="margin-top:8px;text-align:left"><b>'+(o.paymentStatus==="Paid"?"✅ Online Paid":"💳 Online UPI")+'</b><br>₹'+o.price+' • UTR: '+esc(o.utr||"Abhi nahi diya")+(o.status==="Delivered"?"":"<br><small>Delivery pe Cash nahi dena hai (payment verify hone par).</small>")+'</div>':'<div class="hz-ok" style="margin-top:8px;text-align:left;background:#FAF7EA;border-color:#EADFB0;color:#7A5A0A"><b>💵 Cash On Delivery</b><br>Delivery pe ₹'+o.price+' Cash Dena Hai</div>';
  return '<div class="hz-o"><div class="hz-row"><img src="'+esc(img)+'" alt=""><div><b>'+esc(o.productName||"Product")+'</b><p class="hz-mu">₹'+o.price+' • Size '+esc(o.size||"")+'</p><span class="hz-bd">'+esc(o.status||"")+'</span><p class="hz-mu">Seller: '+esc(o.seller||"")+'</p></div></div>'+stepsHtml(o.status)+returnHtml(o)
  +((o.status==="Shipped"&&o.otpRequired)?'<div class="hz-code">🔐 <b>Delivery Code</b><span id="hzOtp-'+o.id+'">...</span>Ye code sirf tab courier ko batao jab maal aapke haath me aa jaye. Pehle kisi ko mat batana.</div>':"")
  +(o.status==="Shipped"?'<button class="hz-buy" style="background:#1E3A5F" onclick="hz.track(\''+o.id+'\')">🛵 Courier Ko Live Track Karo</button>':"")+(PAY_API&&o.paymentMethod==="UPI"&&o.paymentStatus!=="Paid"&&o.status!=="Rejected"?'<button class="hz-buy" style="background:#5F259F" onclick="hz.payOrder(\''+o.id+'\')">💳 Payment Baaki Hai - Abhi Pay Karo</button>':"")+pay+'</div>';
 }).join("");
 list.forEach(o=>{if(o.status==="Shipped"&&o.otpRequired)fillCode("hzOtp-"+o.id,"hanliOtp_"+o.id,"orderOtps","otp");if(o.returnStatus==="Requested"||o.returnStatus==="PickedUp")fillCode("hzRet-"+o.id,"hanliRet_"+o.id,"returnPickupCodes","code")});
}
/* ===== RETURN ===== */
hz.ret=id=>flow('<div class="hz-dt"><button onclick="hz.flowClose()">←</button><b>↩️ Return Karo</b></div><div class="hz-fb"><p class="hz-mu">Return ki wajah chuno:</p><select id="hzR"><option>Size sahi nahi aaya</option><option>Maal kharab / phata hua hai</option><option>Galat maal aaya</option><option>Photo se alag hai</option><option>Pasand nahi aaya</option></select><p class="hz-mu">Courier ghar se maal lene aayega. Maal original haalat me, pack karke dena. Courier ko maal dete waqt aapko ek 4 ank ka Return Code dena hoga (ye code My Orders me dikhega). Paisa maal seller ke paas wapas pahunchne ke baad aapko UPI se wapas milega.</p><button class="hz-buy" onclick="hz.retGo(\''+id+'\')">✅ Return Pakka Karo</button><button class="hz-no" onclick="hz.flowClose()">❌ Rehne Do</button></div>');
hz.retGo=async id=>{
 const reason=$("hzR").value;
 try{
  if(!auth.currentUser){try{await signInAnonymously(auth)}catch(e0){}}
  const uid=auth.currentUser?auth.currentUser.uid:"",code=genOtp();
  await setDoc(doc(db,"returnPickupCodes",id),{code:code,customerUid:uid,at:Date.now()});
  try{localStorage.setItem("hanliRet_"+id,code)}catch(e){}
  await updateDoc(doc(db,"orders",id),{returnStatus:"Requested",returnReason:reason,returnRequestedAt:Date.now()});
  hz.flowClose();alert("✅ Return maang liya gaya. Courier jald maal lene aayega. Apna Return Code 'Mere Orders' me dikhega.");ordersView();
 }catch(e){alert("Return nahi ho paya: "+(/permission/i.test(e.message||"")?"mohlat khatam ho gayi hai, ya ye order is phone se nahi diya gaya tha.":e.message))}
};
/* ===== LIVE COURIER TRACKING ===== */
function loadLeaflet(){
 if(window.L)return Promise.resolve();
 if(leaf)return leaf;
 leaf=new Promise((res,rej)=>{
  const l=document.createElement("link");l.rel="stylesheet";l.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(l);
  const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.onload=res;s.onerror=()=>{leaf=null;rej(new Error("map"))};document.head.appendChild(s);
 });
 return leaf;
}
const km=(a,b,c,d)=>{const R=6371,t=x=>x*Math.PI/180,dl=t(c-a),dn=t(d-b),h=Math.sin(dl/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const mIcon=e=>L.divIcon({className:"",html:'<div style="font-size:26px;line-height:28px;text-align:center">'+e+'</div>',iconSize:[30,30],iconAnchor:[15,15]});
hz.track=async id=>{
 const o=(window._hzOrd||[]).find(x=>x.id===id);if(!o)return;
 trk={id:id,o:o,t:null,map:null,cm:null,um:null,fit:false};
 $("hzTrkT").textContent="🛵 "+(o.productName||"Order");$("hzTrkI").innerHTML="⏳ Load ho raha hai...";$("hzTrk").classList.add("on");
 try{await loadLeaflet()}catch(e){$("hzTrkI").innerHTML="❌ Map load nahi hua. Internet check karo."}
 if(!trk)return;
 if(window.L){
  const hasU=o.customerLat!=null&&o.customerLng!=null;
  trk.map=L.map("hzMap").setView(hasU?[o.customerLat,o.customerLng]:[28.9845,77.7064],14);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(trk.map);
  if(hasU)trk.um=L.marker([o.customerLat,o.customerLng],{icon:mIcon("🏠")}).addTo(trk.map).bindPopup("Aapka Ghar");
  setTimeout(()=>{if(trk&&trk.map)trk.map.invalidateSize()},300);
 }
 tick();trk.t=setInterval(tick,8000);
};
hz.trkClose=()=>{if(trk&&trk.t)clearInterval(trk.t);if(trk&&trk.map){try{trk.map.remove()}catch(e){}}trk=null;$("hzTrk").classList.remove("on")};
async function tick(){
 if(!trk)return;const id=trk.id;let od=null,tr=null;
 try{const g=await getDoc(doc(db,"orders",id));if(g.exists())od=g.data()}catch(e){}
 try{const g=await getDoc(doc(db,"orderTrack",id));if(g.exists())tr=g.data()}catch(e){}
 if(!trk||trk.id!==id)return;
 const o=od||trk.o,st=o.status;let h=stepsHtml(st);
 if(st==="Delivered"){h+='<p><b>✅ Order Deliver Ho Gaya! Shukriya 🙏</b></p>';clearInterval(trk.t)}
 else if(st==="Shipped"){
  h+='<p><b>🛵 '+esc(o.courierName||"Courier")+'</b> aapka order le kar aa raha hai'+(o.courierMobile?' • <a href="tel:'+esc(o.courierMobile)+'">📞 Call Karo</a>':'')+'</p>';
  if(tr&&Number.isFinite(tr.lat)&&Number.isFinite(tr.lng)&&window.L&&trk.map){
   const ll=[tr.lat,tr.lng];
   if(trk.cm)trk.cm.setLatLng(ll);else trk.cm=L.marker(ll,{icon:mIcon("🛵")}).addTo(trk.map).bindPopup("Courier");
   if(!trk.fit){trk.fit=true;if(trk.um)trk.map.fitBounds(L.latLngBounds([ll,trk.um.getLatLng()]),{padding:[50,50],maxZoom:17});else trk.map.setView(ll,16)}
   const age=Math.round((Date.now()-(tr.at||0))/1000);
   if(o.customerLat!=null&&o.customerLng!=null){const d=km(tr.lat,tr.lng,o.customerLat,o.customerLng);h+='<p>📏 Courier aapse lagbhag <b>'+(d<1?Math.round(d*1000)+" meter":d.toFixed(1)+" km")+'</b> door hai</p><p>⏱️ Pahunchne me lagbhag <b>'+Math.max(1,Math.round(d/18*60))+' min</b> (andaza)</p>'}
   h+=age>120?'<p style="color:#92400E;font-size:12px">⚠️ Courier ki location abhi update nahi ho rahi</p>':'<p style="color:#065F46;font-size:12px">🟢 Live location chal rahi hai</p>';
  }else h+='<p style="color:#92400E;font-size:13px">⏳ Courier ki live location abhi nahi aa rahi. Thodi der me map pe dikhegi.</p>';
 }else if(st==="Accepted")h+='<p>✅ Seller ne order accept kar liya hai. Courier ke aate hi yahan live location dikhegi.</p>';
 else if(st==="Pending")h+='<p>⏳ Seller ke accept karne ka intezaar hai.</p>';
 $("hzTrkI").innerHTML=h;
}

/* ===== DUKAAN FOLLOW + FOLLOWERS ===== */
function shopHead(){
 const sp=PR.filter(p=>p.sellerUid===seller),f=sp[0]||{},tv=sp.reduce((a,p)=>a+Number(p.views||0),0),fl=FOL().includes(seller);
 return '<div class="hz-shop"><div class="hz-shr"><span class="hz-av">'+ini(f.seller)+'</span><div style="flex:1;min-width:0"><h3>🏪 '+esc(f.seller||"Dukaan")+'</h3><p>'+(f.city?"📍 "+esc(f.city)+" • ":"")+esc(f.sellerId||"")+'</p></div></div><div class="hz-stt"><div><b id="hzSF">'+num(FC[seller]||0)+'</b><span>Followers</span></div><div><b>'+sp.length+'</b><span>Catalogue</span></div><div><b>'+num(tv)+'</b><span>Views</span></div></div><div id="hzSR" style="text-align:center;font-size:13px;color:#CFE3DA;min-height:18px"></div><div class="hz-sbt"><button id="hzFB" class="'+(fl?"on":"")+'" onclick="hz.follow(\''+esc(seller)+'\')">'+(fl?"✓ Following":"+ Follow Dukaan")+'</button><button onclick="hz.rev(\'seller\',\''+esc(seller)+'\')">⭐ Reviews</button><button onclick="hz.shareShop()">↗ Share</button></div><button class="hz-all" onclick="hz.seller(\'\')">✖ Sab Dukaan Dekho</button></div>';
}
async function shopStats(){
 const u=seller;
 if(FC[u]===undefined){try{const g=await getDoc(doc(db,"sellers",u));if(g.exists()){FC[u]=Number(g.data().followers||0);const e=$("hzSF");if(e)e.textContent=num(FC[u])}}catch(e){}}
 try{
  const s=await getDocs(query(collection(db,"productComments"),where("sellerUid","==",u)));
  const cnt={good:0,ok:0,bad:0};let n=0;s.forEach(d=>{n++;const m=d.data().mood;if(cnt[m]!==undefined)cnt[m]++});
  const e=$("hzSR");if(e&&seller===u)e.textContent=n?("👍 "+cnt.good+"  😐 "+cnt.ok+"  👎 "+cnt.bad+"  •  💬 "+n+" raay"):"Abhi koi raay nahi aayi";
 }catch(e){}
}
hz.follow=async(uid,btn)=>{
 if(!uid)return;
 const c=me();
 if(!c||!c.phone){alert("Dukaan ko Follow karne ke liye pehle Login karo!");closeApp();if(window.showTab)window.showTab("prof");return}
 if(btn)btn.disabled=true;
 let l=FOL();const had=l.includes(uid);
 l=had?l.filter(x=>x!==uid):l.concat(uid);jset("hanliFollowed",l);
 FC[uid]=Math.max(0,(FC[uid]||0)+(had?-1:1));
 try{await updateDoc(doc(db,"sellers",uid),{followers:increment(had?-1:1)})}
 catch(e){try{const g=await getDoc(doc(db,"sellers",uid));if(g.exists())await updateDoc(doc(db,"sellers",uid),{followers:Math.max(0,Number(g.data().followers||0)+(had?-1:1))})}catch(e2){}}
 if(btn)btn.disabled=false;
 if(view==="list")grid();
 const sf=$("hzSF");if(sf&&seller===uid)sf.textContent=num(FC[uid]);
 const fb=$("hzFB");if(fb&&seller===uid){fb.className=had?"":"on";fb.textContent=had?"+ Follow Dukaan":"✓ Following"}
 toast(had?"Unfollow ho gaya":"✅ Follow ho gaya! Ab followers: "+FC[uid]);
};

/* ===== REVIEWS / CHAT (product + dukaan) ===== */
const MOOD={good:"👍 Mast Hai",ok:"😐 Theek Hai",bad:"👎 Bekaar"};
const dshort=x=>{try{const d=x.toDate();return d.getDate()+"/"+(d.getMonth()+1)}catch(e){return "abhi"}};
hz.rev=(type,id)=>{
 let sellerUid="",pname="",title="";
 if(type==="product"){const p=PR.find(x=>x.id===id)||(cur&&cur.id===id?cur:null);sellerUid=p?(p.sellerUid||""):"";pname=p?p.name:"";title="💬 "+(pname||"Product")+" - Reviews"}
 else{const p=PR.find(x=>x.sellerUid===id);title="⭐ "+((p&&p.seller)||"Dukaan")+" - Reviews"}
 rv={type:type,id:id,sellerUid:sellerUid,pname:pname,mood:"good"};
 $("hzRev").innerHTML='<div class="hz-dt"><button onclick="hz.revClose()">←</button><b>'+esc(title)+'</b></div><div id="hzRS"></div><div id="hzRL" class="hz-dbody"><div class="hz-sk"></div></div>'+(type==="product"?'<div class="hz-rbar"><div class="hz-moods">'+["good","ok","bad"].map(m=>'<button class="hz-chip'+(m==="good"?" on":"")+'" data-m="'+m+'" onclick="hz.mood(this)">'+MOOD[m]+'</button>').join("")+'</div><div style="display:flex;gap:8px"><input id="hzRI" maxlength="300" placeholder="Product kaisa hai? Apni raay likho..." style="margin:0"><button class="hz-buy" style="width:auto;margin:0;padding:12px 18px" id="hzRB" onclick="hz.revPost()">Bhejo</button></div><p class="hz-mu">Raay likhne ke liye Login zaroori hai. Sirf naam dikhta hai, mobile number nahi.</p></div>':"");
 $("hzRev").classList.add("on");revLoad();
};
hz.revClose=()=>{$("hzRev").classList.remove("on");rv=null};
hz.mood=el=>{if(!rv)return;rv.mood=el.dataset.m;document.querySelectorAll(".hz-moods .hz-chip").forEach(b=>b.classList.toggle("on",b===el))};
async function revLoad(){
 const ctx=rv;if(!ctx)return;
 try{
  const s=await getDocs(query(collection(db,"productComments"),where(ctx.type==="product"?"productId":"sellerUid","==",ctx.id)));
  if(rv!==ctx)return;
  const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>ms(y.createdAt)-ms(x.createdAt));
  const cnt={good:0,ok:0,bad:0};a.forEach(c=>{if(cnt[c.mood]!==undefined)cnt[c.mood]++});
  $("hzRS").innerHTML=a.length?'<div class="hz-rsum"><span>👍 '+cnt.good+'</span><span>😐 '+cnt.ok+'</span><span>👎 '+cnt.bad+'</span><span style="color:#6B7280">💬 '+a.length+' raay</span></div>':"";
  const my=auth.currentUser?auth.currentUser.uid:"";
  $("hzRL").innerHTML=a.length?a.map(c=>'<div class="hz-rv"><span class="hz-av sm">'+ini(c.name)+'</span><div style="flex:1;min-width:0"><b>'+esc(c.name)+'</b> <span class="hz-bd">'+(MOOD[c.mood]||"")+'</span> <small class="hz-mu">'+dshort(c.createdAt)+'</small>'+(ctx.type==="seller"&&c.productName?'<div class="hz-mu">📦 '+esc(c.productName)+'</div>':"")+'<p>'+esc(c.text)+'</p></div>'+((my&&c.authorUid===my)?'<button class="hz-del" onclick="hz.revDel(\''+c.id+'\')">🗑️</button>':"")+'</div>').join(""):'<p class="hz-mu" style="text-align:center;padding:30px">Abhi koi raay nahi hai.<br>'+(ctx.type==="product"?"Is product ke baare me pehli raay aap likho!":"Is dukaan ke products par abhi koi raay nahi aayi.")+'</p>';
 }catch(e){if(rv===ctx)$("hzRL").innerHTML='<p class="hz-mu" style="padding:20px">'+esc(e.message)+'</p>'}
}
function ccBump(pid,d){
 const p=PR.find(x=>x.id===pid)||(cur&&cur.id===pid?cur:null);if(p)p.comments=Math.max(0,Number(p.comments||0)+d);
 document.querySelectorAll('.hz-cc[data-p="'+pid+'"]').forEach(e=>{e.textContent=num(p?p.comments:0)});
 updateDoc(doc(db,"products",pid),{comments:increment(d)}).catch(()=>{});
}
hz.revPost=async()=>{
 const c=me();
 if(!c||!c.phone){alert("Raay likhne ke liye pehle Login karo!");hz.revClose();closeApp();if(window.showTab)window.showTab("prof");return}
 if(!rv||rv.type!=="product")return;
 const t=$("hzRI").value.trim();if(!t)return;
 const b=$("hzRB");b.disabled=true;
 try{
  if(!auth.currentUser){try{await signInAnonymously(auth)}catch(e0){}}
  await addDoc(collection(db,"productComments"),{productId:rv.id,sellerUid:rv.sellerUid||"",productName:rv.pname||"",authorUid:auth.currentUser?auth.currentUser.uid:"",name:String(c.name||"Customer").slice(0,40),mood:rv.mood,text:t.slice(0,300),createdAt:serverTimestamp()});
  $("hzRI").value="";ccBump(rv.id,1);await revLoad();
 }catch(e){alert("Raay nahi gayi: "+e.message)}
 b.disabled=false;
};
hz.revDel=async cid=>{
 if(!confirm("Apni ye raay delete karni hai?"))return;
 const pid=rv&&rv.type==="product"?rv.id:null;
 try{const g=await getDoc(doc(db,"productComments",cid));const pp=g.exists()?g.data().productId:pid;await deleteDoc(doc(db,"productComments",cid));if(pp)ccBump(pp,-1);await revLoad()}
 catch(e){alert("Delete nahi hua: "+e.message)}
};

/* ===== APP ME JODNA: header ka "Bazaar" button, reel ke Shop button, share links ===== */
{const a=document.querySelector('.top-r a[href*="hanli-bzr2"]');
 if(a){a.removeAttribute("href");a.textContent="🛍️ Shop";a.style.cursor="pointer";a.onclick=e=>{e.preventDefault();hz.open()}}}
{const old=window.openShopLink;
 window.openShopLink=u=>{
  u=String(u||"");
  const m=u.match(/[?&]shop=([^&#]+)/);
  if(m&&/hanli-bzr2|hanli-reel/i.test(u)){hz.seller(decodeURIComponent(m[1]));return}
  if(/nazimempire437-sys\.github\.io\/hanli-bzr2\/?(\?.*)?$/i.test(u)){hz.open();return}
  if(old)old(u);else window.open(u,"_blank","noopener,noreferrer");
 }}
{const qs=new URLSearchParams(location.search);
 if(qs.get("shop"))setTimeout(()=>hz.seller(qs.get("shop")),900);
 else if(qs.get("product"))setTimeout(async()=>{openApp();listView();await load();hz.det(qs.get("product"))},900);}
