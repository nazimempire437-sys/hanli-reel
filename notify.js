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
async function onFollow(uid){const me=cust();if(!me)return;push(uid,"follow","follow_"+me.phone,{})}
async function onComment(reelId,text){const me=cust();if(!me)return;const o=await ownerOf(reelId);if(o)push(o,"comment","c_"+Date.now()+"_"+String(me.phone).slice(-4),{reelId:reelId,text:String(text).slice(0,100)})}
async function onShare(reelId){const me=cust();if(!me)return;const o=await ownerOf(reelId);if(o)push(o,"share","share_"+reelId+"_"+me.phone,{reelId:reelId})}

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
const ICON={like:"❤️",comment:"💬",follow:"➕",share:"↗️"};
const LINE=n=>n.type==="like"?"ne aapki reel like ki":n.type==="follow"?"ne aapko follow kiya":n.type==="share"?"ne aapki reel share ki":(n.text?"ne comment kiya: "+n.text:"ne comment kiya");

{const st=document.createElement("style");
 st.textContent=[
 /* soochna ki list */
 "#ntModal{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:#fff;z-index:10011;flex-direction:column}#ntModal.show{display:flex}#ntList{flex:1;overflow-y:auto}#ntModal .acc{align-items:flex-start}.nt-dot{width:10px;height:10px;border-radius:50%;background:#FF3040;flex-shrink:0;margin-top:6px}.nt-ic{font-size:11px;margin-left:4px}",
 /* dil (heart) wali patti: Hanli Bazaar ke neeche, story ke upar */
 "#ntRow{display:flex;justify-content:flex-end;align-items:center;padding:4px 12px 0}",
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
  if(n.reelId&&window.goToReel)window.goToReel(n.reelId);
  else if(window.openReelProfile)window.openReelProfile(n.from);
 });
}
function badge(){
 const d=$("ntDot");if(!d)return;
 d.style.display=items.some(x=>!x.seen)?"block":"none";
}
function list(){
 const box=$("ntList");if(!box)return;
 box.innerHTML=items.length?items.map(n=>'<div class="acc" data-nt="'+esc(n.id)+'"><div class="cmt-av">'+esc((String(n.fromName||"?").trim()[0]||"?").toUpperCase())+'</div><div style="flex:1;min-width:0"><b>'+esc(n.fromName||"User")+'</b><span class="nt-ic">'+(ICON[n.type]||"🔔")+'</span><p style="font-size:13px;color:#4B5563;word-break:break-word">'+esc(LINE(n))+'</p><p>'+ago(n.at)+' pehle</p></div>'+(unseenAtOpen.has(n.id)||!n.seen?'<i class="nt-dot"></i>':'')+'</div>').join(""):'<p class="cmt-empty">Abhi koi notification nahi hai.<br>Jab koi aapki reel like, comment ya share karega ya aapko follow karega, yahan dikhega.</p>';
}
function openList(){
 if(!cust()){alert("Notification dekhne ke liye pehle Login karo!");if(window.showTab)window.showTab("prof");return}
 ensureModal();
 unseenAtOpen=new Set(items.filter(x=>!x.seen).map(x=>x.id));
 isOpen=true;$("ntModal").classList.add("show");list();
 unseenAtOpen.forEach(id=>{try{updateDoc(doc(db,"notifications",curPh,"items",id),{seen:true}).catch(()=>{})}catch(e){}});
}
function closeList(){isOpen=false;const m=$("ntModal");if(m)m.classList.remove("show")}
window.addEventListener("popstate",()=>{if(isOpen)closeList()});

function tick(){
 ensureBell();
 const me=cust(),ph=me&&me.phone?String(me.phone):"";
 if(ph===curPh)return;
 if(ph&&!getDb())return;
 curPh=ph;
 if(unsub){try{unsub()}catch(e){}unsub=null}
 items=[];badge();
 if(!ph)return;
 try{
  unsub=onSnapshot(query(collection(db,"notifications",ph,"items"),orderBy("at","desc"),limit(25)),snap=>{
   items=snap.docs.map(d=>Object.assign({id:d.id},d.data()));
   badge();if(isOpen)list();
  },()=>{});
 }catch(e){}
}
setInterval(tick,2500);
setTimeout(tick,1500);
