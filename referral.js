/* Hanli Reel: Dukandar Referral - naye user ko dukaan se jodta hai (QR ya 4 ank ka dukaan code) */
import {getApps,getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getFirestore,doc,getDoc,setDoc,updateDoc} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

const LS=window.localStorage;
const g=k=>{try{return LS.getItem(k)}catch(e){return null}};
const s=(k,v)=>{try{LS.setItem(k,v)}catch(e){}};
const dayKey=ms=>new Date(ms+19800000).toISOString().slice(0,10);
const seenCount=()=>{try{return JSON.parse(g("hanliReelSeen")||"[]").length}catch(e){return 0}};
async function uhash(p){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(p+"|hanli-ref"));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,24)}
const dev=()=>{let d=g("hanliDev");if(!d){d=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);s("hanliDev",d)}return d};

/* 1) Pehli baar khula? Purane users (jo pehle se app chala rahe hain) is system me nahi aate */
if(g("hanliRefInit")===null){
 s("hanliRefInit","1");
 const old=g("hanliCustomer")||g("hanliSavedLogin")||g("hanliReelSeen")||g("hanliReelLiked")||g("hanliReelFollowed");
 s("hanliNewV",old?"0":"1");
}
/* 2) QR se aaya: ?ref=4827 */
try{
 const q=new URLSearchParams(location.search).get("ref");
 if(q&&/^\d{4}$/.test(q)&&g("hanliNewV")==="1"&&!g("hanliRef"))s("hanliRef",q);
}catch(e){}

let db=null,busy=false,timer=null;
function getDb(){
 if(db)return db;
 try{if(getApps().length)db=getFirestore(getApp())}catch(e){}
 return db;
}
const cust=()=>{try{return JSON.parse(g("hanliCustomer")||"null")}catch(e){return null}};

async function shopExists(code){
 try{const x=await getDoc(doc(db,"shops",code));return x.exists()}catch(e){return false}
}
async function createRef(c,code){
 const now=Date.now(),days=[dayKey(now)],uh=await uhash(c.phone);
 await setDoc(doc(db,"refs",uh),{ref:code,uh:uh,p4:String(c.phone).slice(-4),name:String(c.name||"").split(" ")[0].slice(0,30),at:now,dev:dev(),seen:Math.min(seenCount(),5),days:days,status:"new"});
 s("hanliRefSt",c.phone+":done");s("hanliRefAt",String(now));s("hanliRefDays",JSON.stringify(days));s("hanliRefLast",String(now));
}
async function activity(c){
 const at=Number(g("hanliRefAt")||0),last=Number(g("hanliRefLast")||0);
 if(Date.now()-at>10*864e5){stop();return}
 if(Date.now()-last<3600e3)return;
 s("hanliRefLast",String(Date.now()));
 let days=[];try{days=JSON.parse(g("hanliRefDays")||"[]")}catch(e){}
 const t=dayKey(Date.now());if(!days.includes(t))days.push(t);
 days=days.slice(-10);s("hanliRefDays",JSON.stringify(days));
 try{await updateDoc(doc(db,"refs",await uhash(c.phone)),{seen:Math.min(seenCount(),100000),days:days,last:Date.now()})}catch(e){}
}
function stop(){if(timer){clearInterval(timer);timer=null}}

async function tick(){
 if(busy)return;
 if(g("hanliNewV")!=="1"){stop();return}
 const c=cust();if(!c||!c.phone)return;
 if(!getDb())return;
 busy=true;
 try{
  if(g("hanliRefSt")===c.phone+":done"){await activity(c)}
  else{
   const snap=await getDoc(doc(db,"refs",await uhash(c.phone)));
   if(snap.exists()){
    const d=snap.data();
    s("hanliRefSt",c.phone+":done");s("hanliRefAt",String(d.at||Date.now()));s("hanliRefDays",JSON.stringify(d.days||[]));
   }else{
    const code=g("hanliRef");
    if(code&&await shopExists(code))await createRef(c,code);
    else if(!g("hanliRefAsked")){s("hanliRefAsked","1");askCode(c)}
   }
  }
 }catch(e){}
 busy=false;
}

function askCode(c){
 const w=document.createElement("div");
 w.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Arial,sans-serif";
 w.innerHTML='<div style="background:#fff;border-radius:16px;padding:20px;max-width:380px;width:100%;text-align:center">'+
  '<div style="font-size:38px">🏪</div><h3 style="margin:6px 0">Kisi dukaan ne ye ऐप bataya?</h3>'+
  '<p style="font-size:13px;color:#6B7280;margin:0 0 10px">Dukaan ka 4 ank ka code daalo. Nahi pata to Skip karo.</p>'+
  '<input id="rfCode" inputmode="numeric" maxlength="4" placeholder="Dukaan code (jaise 4827)" style="width:100%;padding:13px;border:1px solid #E5E7EB;border-radius:10px;font-size:16px;text-align:center;box-sizing:border-box">'+
  '<p id="rfMsg" style="font-size:13px;color:#B91C1C;min-height:18px;margin:6px 0"></p>'+
  '<button id="rfOk" style="width:100%;background:#0B3D2E;color:#fff;border:0;border-radius:10px;padding:12px;font-weight:700;font-size:15px">✅ Save Karo</button>'+
  '<button id="rfNo" style="width:100%;background:#F3F4F6;color:#111;border:0;border-radius:10px;padding:12px;font-weight:700;margin-top:8px">Skip Karo</button></div>';
 document.body.appendChild(w);
 const close=()=>w.remove();
 w.querySelector("#rfNo").onclick=close;
 w.querySelector("#rfOk").onclick=async()=>{
  const v=w.querySelector("#rfCode").value.trim(),m=w.querySelector("#rfMsg");
  if(!/^\d{4}$/.test(v)){m.textContent="4 ank ka code daalo.";return}
  m.style.color="#6B7280";m.textContent="Check ho raha hai...";
  if(!await shopExists(v)){m.style.color="#B91C1C";m.textContent="Ye code galat hai. Dukaandar se dobara poochho.";return}
  try{await createRef(c,v);s("hanliRef",v);close()}
  catch(e){m.style.color="#B91C1C";m.textContent="Save nahi hua, thodi der baad try karo."}
 };
}

timer=setInterval(tick,3000);
setTimeout(tick,1500);
