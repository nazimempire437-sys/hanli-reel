/* Hanli Reel: Notification system (dil ♡) - like, comment, follow, share ki soochna */
import {getApps,getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getFirestore,collection,doc,getDoc,setDoc,updateDoc,query,orderBy,limit,onSnapshot} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

const LS=window.localStorage;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cust=()=>{try{return JSON.parse(LS.getItem("hanliCustomer")||"null")}catch(e){return null}};
const ago=ms=>{const m=Math.floor((Date.now()-(ms||Date.now()))/60000);return m<1?"abhi":m<60?m+" min":m<1440?Math.floor(m/60)+" ghante":Math.floor(m/1440)+" din"};
let db=null;
function getDb(){
 if(db)return db;
 try{if(getApps().length)db=getFirestore(getApp())}catch(e){}
 return db;
}

/* ===== 1) Soochna banana ===== */
const sent=new Set();
async function push(to,type,key,extra){
 const me=cust();
 if(!me||!to||to===me.phone||!getDb())return;
 try{
  const ref=doc(db,"notifications",to,"items",key);
  if(type!=="comment"){
   if(sent.has(key))return;sent.add(key);
   if((await getDoc(ref)).exists())return;
  }
  await setDoc(ref,Object.assign({to:to,from:me.phone,fromName:String(me.name||"User").slice(0,30),type:type,at:Date.now(),seen:false},extra||{}));
 }catch(e){}
}
async function ownerOf(reelId){
 try{if(!getDb())return null;const g=await getDoc(doc(db,"reels",reelId));return g.exists()?g.data().uid:null}catch(e){return null}
}
async function onLike(reelId){const me=cust();if(!me)return;const o=await ownerOf(reelId);if(o)push(o,"like","like_"+reelId+"_"+me.phone,{reelId:reelId})}
function reelOfFollow(uid){
 try{
  const pg=$("pgReels"),pm=$("rpModal");
  if(!pg||!pg.classList.contains("active")||(pm&&pm.classList.contains("show")))return "";
  let best="",bh=0;
  document.querySelectorAll("#reelFeed .reel").forEach(el=>{
   const av=el.querySelector(".reel-av");if(!av||av.dataset.u!==uid)return;
   const r=el.getBoundingClientRect(),h=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);
   if(h>bh){bh=h;best=el.dataset.id}
  });
  return best;
 }catch(e){return ""}
}
async function onFollow(uid){const me=cust();if(!me)return;const rid=reelOfFollow(uid);push(uid,"follow","follow_"+me.phone,rid?{reelId:rid}:{})}
async function onComment(reelId,text){const me=cust();if(!me)return;const o=await ownerOf(reelId);if(o)push(o,"comment","c_"+Date.now()+"_"+String(me.phone).slice(-4),{reelId:reelId,text:String(text).slice(0,100)})}
async function onShare(reelId){const me=cust();if(!me)return;const o=await ownerOf(reelId);if(o)push(o,"share","share_"+reelId+"_"+me.phone,{reelId:reelId})}

/* ===== VIEWS soochna: 100, 500, 1000, 2000 ... views poore hone par ===== */
const MS=[100,500,1000,2000,3000,4000,5000,10000,25000,50000,100000,500000,1000000];
const vdone=new Set();
async function onViews(reelId,hit){
 try{
  if(!getDb())return;
  const o=await ownerOf(reelId);if(!o)return;
  const ref=doc(db,"notifications",o,"items","views_"+reelId+"_"+hit);
  if((await getDoc(ref)).exists())return;
  await setDoc(ref,{to:o,from:"hanli",fromName:"Hanli Reel",type:"views",at:Date.now(),seen:false,reelId:reelId,n:hit});
 }catch(e){}
}
function viewsHook(){
 const feed=$("reelFeed");if(!feed||feed._ntv)return;feed._ntv=1;
 new MutationObserver(ms=>ms.forEach(m=>{
  const t=m.target;if(!t||!t.id||t.id.indexOf("rvc-")!==0)return;
  const v=parseInt(String(t.textContent).replace(/[^0-9]/g,""),10)||0;
  let hit=0;for(const x of MS)if(v>=x)hit=x;
  if(!hit||v>Math.ceil(hit*1.25))return;      /* sirf milestone ke aas-paas ki ginti par */
  const rid=t.id.slice(4),key="views_"+rid+"_"+hit;
  if(vdone.has(key))return;vdone.add(key);
  onViews(rid,hit);
 })).observe(feed,{childList:true,subtree:true,characterData:true});
}

/* ===== 2) Like aur Follow pakadna (ऐप ki saved list me naya naam judte hi) ===== */
const _si=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){
 try{
  if(this===window.localStorage&&(k==="hanliReelLiked"||k==="hanliReelFollowed")){
   let o=[],n=[];
   try{o=JSON.parse(LS.getItem(k)||"[]")}catch(e){}
   try{n=JSON.parse(v)}catch(e){}
   if(Array.isArray(o)&&Array.isArray(n)){
    const add=n.filter(x=>!o.includes(x));
    setTimeout(()=>add.forEach(x=>{if(k==="hanliReelLiked")onLike(x);else onFollow(x)}),0);
   }
  }
 }catch(e){}
 return _si.apply(this,arguments);
};

/* ===== 3) Comment aur Share pakadna ===== */
let curReel="",shReel="",wrapped=false;
function wrapAll(){
 const w=window;
 if(wrapped)return true;
 if(!(w.reelComments&&w.reelCmtPost&&w.reelShare&&w.shGo&&w.shSendFriends))return false;
 wrapped=true;
 const rc=w.reelComments;w.reelComments=function(id){curReel=id;return rc.apply(this,arguments)};
 const rp=w.reelCmtPost;
 w.reelCmtPost=async function(){
  const inp=$("cmtInput"),txt=(inp&&inp.value||"").trim(),rid=curReel;
  const r=await rp.apply(this,arguments);
  try{if(txt&&rid&&inp&&inp.value==="")onComment(rid,txt)}catch(e){}
  return r;
 };
 const rs=w.reelShare;w.reelShare=function(id){shReel=id;return rs.apply(this,arguments)};
 const sg=w.shGo;w.shGo=function(k){try{if(k!=="friends"&&shReel)onShare(shReel)}catch(e){}return sg.apply(this,arguments)};
 const sf=w.shSendFriends;
 w.shSendFriends=async function(){
  const r=await sf.apply(this,arguments);
  try{const m=$("shMsg");if(shReel&&m&&/^✅/.test(m.textContent))onShare(shReel)}catch(e){}
  return r;
 };
 return true;
}
const wt=setInterval(()=>{if(wrapAll())clearInterval(wt)},500);

/* ===== 4) Ghanti (🔔) + soochna ki list ===== */
let unsub=null,curPh="",items=[],isOpen=false,unseenAtOpen=new Set();
const ICON={like:"❤️",comment:"💬",follow:"➕",share:"↗️",views:"👁️"};
const LINE=n=>n.type==="views"?"aapki reel ke "+Number(n.n||n.count||0).toLocaleString("en-IN")+" views ho gaye 🎉":n.type==="like"?"ne aapki reel like ki":n.type==="follow"?(n.reelId?"ne aapko is reel se follow kiya":"ne aapko follow kiya"):n.type==="share"?"ne aapki reel share ki":(n.text?"ne comment kiya: "+n.text:"ne comment kiya");

{const st=document.createElement("style");
 st.textContent=[
 /* soochna ki list */
 "#ntModal{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:#fff;z-index:10011;flex-direction:column}#ntModal.show{display:flex}#ntModal .rp-top{padding-top:calc(10px + env(safe-area-inset-top,0px))}#ntList{flex:1;overflow-y:auto}#ntModal .acc{align-items:flex-start}.nt-dot{width:10px;height:10px;border-radius:50%;background:#FF3040;flex-shrink:0;margin-top:6px}.nt-ic{font-size:11px;margin-left:4px}.nt-th{width:46px;height:60px;border-radius:8px;overflow:hidden;background:#111;flex-shrink:0}.nt-th img,.nt-th video{width:100%;height:100%;object-fit:cover;display:block}.nt-gone{font-size:9px;color:#fff;display:block;padding:4px}.nt-who{cursor:pointer}",
 /* dil (heart) wali patti: Hanli Bazaar ke neeche, story ke upar */
 "#ntPop{display:none;position:absolute;top:100%;right:8px;z-index:20;gap:14px;padding:10px 14px;border-radius:14px;background:#FF3040;color:#fff;font-weight:700;font-size:15px;cursor:pointer}#ntPop.show{display:flex}#ntPop span{display:flex;align-items:center;gap:5px}#ntPop:before{content:'';position:absolute;top:-6px;right:14px;border:7px solid transparent;border-top:0;border-bottom-color:#FF3040}",
 "#ntRow{position:relative;display:flex;justify-content:flex-end;align-items:center;padding:4px 12px 0}",
 "#ntBell{position:relative;background:none;border:0;padding:8px;margin:0;color:#1A1A1A;line-height:0;border-radius:50%;cursor:pointer}#ntBell:active{background:#F3F4F6}#ntBell svg{display:block}",
 "#ntDot{display:none;position:absolute;top:6px;right:5px;width:11px;height:11px;border-radius:50%;background:#FF3040;border:2px solid #fff;box-sizing:content-box}",
 /* status bar (ghadi) logo ke upar na chadhe */
 "#pgHome .top{padding-top:calc(10px + env(safe-area-inset-top,0px))}",
 /* story ke gole bade: 3.5 gole dikhen, chautha aadha jhalke */
 ":root{--sw:min(calc((100vw - 48px) / 3.5),118px)}",
 "#pgHome #creators{padding:8px 12px 12px;gap:12px}",
 "#pgHome .st{width:var(--sw)}",
 "#pgHome .st-ring{width:calc(var(--sw) - 6px);height:calc(var(--sw) - 6px);padding:3px}",
 "#pgHome .st-av{font-size:30px}",
 "#pgHome .st span{font-size:12.5px;margin-top:6px}",
 "#pgHome .st-plus{width:28px;height:28px;line-height:23px;font-size:20px}"
 ].join("");
 document.head.appendChild(st);}

const HEART='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>';
function ensureBell(){
 if($("ntBell"))return;
 const home=$("pgHome"),cr=$("creators");if(!home||!cr)return;
 const row=document.createElement("div");row.id="ntRow";
 row.innerHTML='<button id="ntBell" aria-label="Notifications">'+HEART+'<i id="ntDot"></i></button>';
 home.insertBefore(row,cr);
 $("ntBell").onclick=openList;
 badge();
}
function ensureModal(){
 if($("ntModal"))return;
 const m=document.createElement("div");m.id="ntModal";
 m.innerHTML='<div class="rp-top"><button id="ntBack">←</button><b>♡ Notifications</b></div><div id="ntList"></div>';
 document.body.appendChild(m);
 $("ntBack").onclick=closeList;
 $("ntList").addEventListener("click",e=>{
  const r=e.target.closest("[data-nt]");if(!r)return;
  const n=items.find(x=>x.id===r.dataset.nt);if(!n)return;
  closeList();
  if(n.type!=="views"&&e.target.closest(".nt-who")&&window.openReelProfile){window.openReelProfile(n.from);return}
  if(n.reelId&&window.goToReel)window.goToReel(n.reelId);
  else if(n.type!=="views"&&window.openReelProfile)window.openReelProfile(n.from);
 });
}
const svg=p=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff">'+p+'</svg>';
const POP=[["comment",svg('<path d="M12 3a9 9 0 1 0-4.3 16.9L3 21l1.2-4.6A9 9 0 0 0 12 3z"/>')],["like",svg('<path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.400-9 12-9 12z"/>')],["share",svg('<path d="M22 3 2 10l8 3 3 8z"/>')],["follow",svg('<circle cx="12" cy="7" r="4.500"/><path d="M3 21c0-5 4-7.500 9-7.500s9 2.500 9 7.500z"/>')]];
let popKey="",popT=0;
function badge(){
 const d=$("ntDot"),bell=$("ntBell");if(!d||!bell)return;
 const un=items.filter(x=>!x.seen);
 d.style.display=un.length?"block":"none";
 let p=$("ntPop");
 if(!p){p=document.createElement("div");p.id="ntPop";p.onclick=openList;bell.parentElement.appendChild(p)}
 const html=POP.map(t=>{const c=un.filter(x=>x.type===t[0]).length;return c?'<span>'+t[1]+c+'</span>':""}).join("");
 if(!html){p.classList.remove("show");popKey="";return}
 const key=un.map(x=>x.id+x.at).join();
 if(key===popKey)return;
 popKey=key;p.innerHTML=html;p.classList.add("show");
 clearTimeout(popT);popT=setTimeout(()=>p.classList.remove("show"),7000);
}
/* notification me user ki profile photo */
const PC={};
async function fillPhotos(){
 const box=$("ntList");if(!box)return;
 for(const el of box.querySelectorAll(".cmt-av[data-p]")){
  const id=el.dataset.p;
  if(!(id in PC)){try{const g=await getDoc(doc(getDb(),"reelUsers",id));PC[id]=g.exists()&&g.data().photo||""}catch(e){continue}}
  if(!PC[id]||!el.isConnected)continue;
  el.style.backgroundImage="url("+JSON.stringify(PC[id])+")";
  el.style.backgroundSize="cover";el.style.backgroundPosition="center";el.textContent="";
 }
}
const RC={};
async function reelInfo(id){
 if(id in RC)return RC[id];
 let r=null;
 try{const g=await getDoc(doc(getDb(),"reels",id));r=g.exists()?g.data():false}catch(e){r=null}
 RC[id]=r;return r;
}
function thUrl(u){u=String(u||"");return u.includes("/video/upload/")?u.replace("/video/upload/","/video/upload/so_0,w_120,h_160,c_fill,q_auto,f_jpg/").replace(/\.[a-z0-9]+(\?.*)?$/i,".jpg"):""}
async function fillThumbs(){
 const box=$("ntList");if(!box)return;
 for(const el of box.querySelectorAll(".nt-th[data-r]")){
  const r=await reelInfo(el.dataset.r);
  if(!el.isConnected)continue;
  if(!r){el.innerHTML='<span class="nt-gone">reel hat gayi</span>';continue}
  const t=thUrl(r.videoUrl);
  el.innerHTML=t?'<img src="'+esc(t)+'" alt="" onerror="this.style.display=\'none\'">':'<video src="'+esc(r.videoUrl)+'#t=0.1" muted playsinline preload="metadata"></video>';
  const row=el.closest(".acc"),cap=row&&row.querySelector(".nt-cap");
  if(cap&&r.caption)cap.textContent="🎬 "+String(r.caption).slice(0,40);
 }
}
function list(){
 const box=$("ntList");if(!box)return;
 box.innerHTML=items.length?items.map(n=>'<div class="acc" data-nt="'+esc(n.id)+'"><div class="cmt-av nt-who"'+(n.type!=="views"?' data-p="'+esc(n.from)+'"':"")+'>'+esc((String(n.fromName||"?").trim()[0]||"?").toUpperCase())+'</div><div style="flex:1;min-width:0"><b class="nt-who">'+esc(n.fromName||"User")+'</b><span class="nt-ic">'+(ICON[n.type]||"🔔")+'</span><p style="font-size:13px;color:#4B5563;word-break:break-word">'+esc(LINE(n))+'</p>'+(n.reelId?'<p class="nt-cap" style="font-size:12px;color:#6B7280"></p>':'')+'<p>'+ago(n.at)+' pehle</p></div>'+(n.reelId?'<div class="nt-th" data-r="'+esc(n.reelId)+'"></div>':'')+(unseenAtOpen.has(n.id)||!n.seen?'<i class="nt-dot"></i>':'')+'</div>').join(""):'<p class="cmt-empty">Abhi koi notification nahi hai.<br>Jab koi aapki reel like, comment ya share karega ya aapko follow karega, yahan dikhega.</p>';
 fillThumbs();fillPhotos();
}
function openList(){
 if(!cust()){alert("Notification dekhne ke liye pehle Login karo!");if(window.showTab)window.showTab("prof");return}
 ensureModal();
 unseenAtOpen=new Set(items.filter(x=>!x.seen).map(x=>x.id));
 isOpen=true;$("ntModal").classList.add("show");const pp=$("ntPop");if(pp)pp.classList.remove("show");list();
 unseenAtOpen.forEach(id=>{try{updateDoc(doc(db,"notifications",curPh,"items",id),{seen:true}).catch(()=>{})}catch(e){}});
}
function closeList(){isOpen=false;const m=$("ntModal");if(m)m.classList.remove("show")}
window.addEventListener("popstate",()=>{if(isOpen)closeList()});

function tick(){
 ensureBell();viewsHook();
 const me=cust(),ph=me&&me.phone?String(me.phone):"";
 if(ph===curPh)return;
 if(ph&&!getDb())return;
 curPh=ph;
 if(unsub){try{unsub()}catch(e){}unsub=null}
 items=[];badge();
 if(!ph)return;
 try{
  unsub=onSnapshot(query(collection(db,"notifications",ph,"items"),orderBy("at","desc"),limit(100)),snap=>{
   items=snap.docs.map(d=>Object.assign({id:d.id},d.data()));
   badge();if(isOpen)list();
  },()=>{});
 }catch(e){}
}
setInterval(tick,2500);
setTimeout(tick,1500);


/* ===== Privacy Policy, Block aur Account Delete ===== */
const blocked=()=>{try{return JSON.parse(LS.getItem("hanliBlocked")||"{}")[cust().phone]||{}}catch(e){return {}}};
function hideBlocked(){
 let st=$("blkCss");if(!st){st=document.createElement("style");st.id="blkCss";document.head.appendChild(st)}
 const css=Object.keys(blocked()).filter(u=>/^\d+$/.test(u)).map(u=>{
  const a='[data-u="'+u+'"]';
  return ['.reel:has(.reel-av'+a+')','.hf:has(.hf-h .uav'+a+')','.cmt-item:has(.cmt-av'+a+')','.acc:has(.uav'+a+')','.st:has(.uav'+a+')'].join(",")+"{display:none!important}";
 }).join("");
 if(st.textContent!==css)st.textContent=css;
}
async function setBlock(uid,name,on){
 const me=cust();if(!me)return;
 let all={};try{all=JSON.parse(LS.getItem("hanliBlocked")||"{}")}catch(e){}
 const m=all[me.phone]||{};if(on)m[uid]=name;else delete m[uid];all[me.phone]=m;
 LS.setItem("hanliBlocked",JSON.stringify(all));hideBlocked();
 if(on&&getDb()){try{const r=doc(db,"chats",[me.phone,uid].sort().join("_"));if((await getDoc(r)).exists())await updateDoc(r,{status:"declined"})}catch(e){}}
}
function blockButton(){
 const box=$("rpBody");if(!box||!cust()||box.querySelector("#blkBtn"))return;
 const chat=box.querySelector('button[onclick^="chatOpen("]');if(!chat)return;
 const m=chat.getAttribute("onclick").match(/'([^']+)'/);if(!m)return;
 const uid=m[1],nm=(box.querySelector(".rp-name")||{}).textContent||"User",is=uid in blocked();
 const b=document.createElement("button");b.id="blkBtn";b.textContent=is?"Unblock":"🚫 Block";
 b.onclick=async()=>{
  if(!confirm(is?"Unblock karna hai?":"Is user ko block karna hai?"))return;
  await setBlock(uid,nm.trim(),!is);alert(is?"Unblock ho gaya.":"Block ho gaya.");if(window.closeRP)window.closeRP();
 };
 chat.parentElement.appendChild(b);
}
async function unblockList(){
 const list=Object.entries(blocked());
 if(!list.length){alert("Aapne kisi ko block nahi kiya hai.");return}
 const n=prompt("Unblock karne ke liye number likho:\n"+list.map((x,i)=>(i+1)+". "+x[1]).join("\n"),"");
 const x=list[Number(n)-1];if(x){await setBlock(x[0],x[1],false);alert(x[1]+" unblock ho gaya.")}
}
async function deleteRequest(){
 const me=cust();if(!me||!getDb())return;
 if(!confirm("Account delete ki request bhejni hai? Aapka account aur data 30 din ke andar hata diya jayega."))return;
 try{await setDoc(doc(db,"deleteRequests",me.phone),{uid:me.phone,name:me.name,at:Date.now(),status:"pending"});alert("✅ Delete request chali gayi.")}
 catch(e){alert("Request nahi gayi. Privacy Policy me diye email par likho.")}
}
function menuItems(){
 const box=document.querySelector("#myMenu .mb");
 if(!box||box.dataset.pp||box.textContent.indexOf("Logout")<0)return;
 box.dataset.pp="1";box.style.cssText="max-height:85vh;overflow-y:auto";
 const last=box.querySelector(".mi.red");
 [["🔒","Privacy Policy",()=>{location.href="privacy.html"}],["🚫","Blocked Users",unblockList],["❌","Account Delete",deleteRequest]].forEach(it=>{
  const b=document.createElement("button");b.className="mi";b.innerHTML="<i>"+it[0]+"</i>"+it[1];
  b.onclick=e=>{e.stopPropagation();$("myMenu").remove();setTimeout(it[2],50)};
  box.insertBefore(b,last);
 });
}
function loginLink(){
 const box=document.querySelector("#profLogin .login-card");
 if(!box||box.querySelector(".pp-link"))return;
 box.insertAdjacentHTML("beforeend",'<p class="pp-link" style="margin-top:16px"><a href="privacy.html">🔒 Privacy Policy</a></p>');
}
new MutationObserver(menuItems).observe(document.body,{childList:true});
setInterval(()=>{hideBlocked();blockButton();loginLink()},800);
