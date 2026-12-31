/* Seller + Courier panel: bank / UPI / PAN */
import {getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp()),$=id=>document.getElementById(id);
const F=[["holder","Beneficiary Name"],["account","Account Number"],["account2","Confirm Account Number"],["ifsc","IFSC Code"],["upi","UPI ID"],["pan","PAN Number"]];
const css=document.createElement("style");
css.textContent=`#po_box{background:#fff;color:#454353;border:1px solid #E4E2EC;border-radius:12px;padding:20px;margin-bottom:16px}
#po_box h3{margin:0 0 16px;font-size:20px}
#po_box label,#po_box dt{display:block;font-size:13px;color:#8F8D9E;margin:14px 0 4px}
#po_box input{box-sizing:border-box;width:100%;padding:12px;font-size:16px;border:1px solid #CFCDDA;border-radius:8px;background:#fff;color:#454353}
#po_box input:focus{outline:2px solid #4B32B8;border-color:transparent}
#po_box dd{margin:0;font-size:17px;font-weight:600;overflow-wrap:anywhere}
#po_box button{margin-top:20px;padding:13px 24px;border:0;border-radius:8px;background:#4B32B8;color:#fff;font-size:16px;font-weight:600}
#po_box button:disabled{opacity:.6}
#po_box [hidden]{display:none}`;
document.head.appendChild(css);
const box=document.createElement("div");box.className="box";box.id="po_box";
box.innerHTML='<h3>Bank Details</h3><div id="po_view" hidden><dl id="po_list"></dl><button type="button" id="po_edit">Edit Bank Details</button></div><div id="po_form"><p style="font-size:13px">Enter UPI ID, or Account Number with IFSC Code. PAN is required.</p>'+F.map(f=>'<label for="po_'+f[0]+'">'+f[1]+'</label><input id="po_'+f[0]+'" autocomplete="off">').join("")+'<button type="button" id="po_save">Save Details</button></div><p class="msg" id="po_msg" role="status"></p>';
const seller=!!$("payBox"),COL=seller?"sellerPayoutInfo":"courierPayoutInfo";
if(seller)$("payBox").before(box);else $("tab-profile").appendChild(box);
const say=t=>{$("po_msg").textContent=t};
const mask=(v,start,end)=>v.slice(0,start)+"*".repeat(Math.max(v.length-start-end,0))+v.slice(v.length-end);
function show(d){
 const rows=[["Beneficiary Name",d.holder],["Account Number",d.account&&mask(d.account,0,4)],["Bank Name",d.bank],["Branch",d.branch],["IFSC Code",d.ifsc&&mask(d.ifsc,4,0)],["UPI ID",d.upi],["PAN Number",d.pan&&mask(d.pan,0,4)],["Status",d.status==="verified"?"Verified":"Verification pending"]];
 $("po_list").replaceChildren(...rows.filter(r=>r[1]).flatMap(r=>[["dt",r[0]],["dd",r[1]]].map(([tag,t])=>{const e=document.createElement(tag);e.textContent=t;return e})));
 $("po_view").hidden=false;$("po_form").hidden=true;
}
const edit=()=>{$("po_view").hidden=true;$("po_form").hidden=false;say("")};
$("po_edit").onclick=edit;
onAuthStateChanged(auth,async u=>{
 F.forEach(f=>{$("po_"+f[0]).value=""});$("po_list").replaceChildren();edit();
 if(!u)return;
 try{const g=await getDoc(doc(db,COL,u.uid));if(!g.exists())return;const d=g.data();
  F.forEach(f=>{$("po_"+f[0]).value=d[f[0]==="account2"?"account":f[0]]||""});show(d)}
 catch(e){say("Could not load your details: "+e.message)}
});
async function findBank(code){
 let r;
 try{r=await fetch("https://ifsc.razorpay.com/"+code)}catch(e){throw new Error("Could not check IFSC. Check your internet and try again.")}
 if(r.status===404)throw new Error("This IFSC Code does not exist.");
 if(!r.ok)throw new Error("Could not check IFSC. Try again.");
 return r.json();
}
$("po_save").onclick=async()=>{
 const u=auth.currentUser;if(!u){say("Please log in first.");return}
 const d={};F.forEach(f=>{d[f[0]]=$("po_"+f[0]).value.trim()});
 d.ifsc=d.ifsc.toUpperCase();d.pan=d.pan.toUpperCase();d.account=d.account.replace(/\s/g,"");
 const again=d.account2.replace(/\s/g,"");delete d.account2;
 if(!/^[A-Za-z][A-Za-z .]+$/.test(d.holder))return say("Enter the name exactly as in your bank account.");
 if(!d.upi&&!d.account&&!d.ifsc)return say("Enter UPI ID, or Account Number with IFSC Code.");
 if(d.upi&&!/^[\w.\-]{2,}@[A-Za-z][A-Za-z0-9]+$/.test(d.upi))return say("UPI ID is not valid.");
 if(d.account||d.ifsc){
  if(!/^\d{9,18}$/.test(d.account))return say("Account Number is not valid.");
  if(d.account!==again)return say("Account Numbers do not match.");
  if(!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(d.ifsc))return say("IFSC Code is not valid.");
 }
 if(!/^[A-Z]{5}\d{4}[A-Z]$/.test(d.pan))return say("PAN Number is not valid.");
 $("po_save").disabled=true;say("Checking...");
 try{
  if(d.ifsc){const b=await findBank(d.ifsc);d.bank=b.BANK;d.branch=b.BRANCH}
  const data={...d,status:"pending",updatedAt:Date.now()};
  await setDoc(doc(db,COL,u.uid),data);
  if(auth.currentUser?.uid===u.uid){show(data);say("Details saved.")}
 }catch(e){say(e.message)}
 finally{$("po_save").disabled=false}
};

/* ===== BINA PAYMENT WALE ONLINE ORDER SELLER KO NA DIKHEIN ===== */
import {collection as ordCol,query as ordQuery,where as ordWhere,onSnapshot} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
if(seller){
 let paid=new Set(),stop=null;
 const guard=()=>{
  document.querySelectorAll('button[onclick^="changeOrderStatus("]').forEach(btn=>{
   const card=btn.closest(".box"),id=(btn.getAttribute("onclick").match(/'([^']+)'/)||[])[1];
   if(!card||!card.querySelector(".badge-PAID"))return; /* COD pehle jaisa */
   const hide=paid.has(id)?"":"none";if(card.style.display!==hide)card.style.display=hide;
  });
  const set=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t};
  const shown=box=>new Set([...box.querySelectorAll('button[onclick^="changeOrderStatus("]')].map(x=>x.closest(".box")).filter(c=>c&&c.style.display!=="none")).size;
  ["orderList","sellerInlineOrders"].forEach(i=>{const box=$(i);if(!box)return;
   box.querySelectorAll("h3.title").forEach(h=>{if(!h.textContent.startsWith("Pending"))return;
    const n=shown(box);set(h,"Pending - Accept Karo ("+n+")");const d=n?"":"none";if(h.style.display!==d)h.style.display=d});
  });
  const list=$("orderList");if(list&&list.querySelector(".box,h3.title"))set($("dashPending"),shown(list)+" ›");
 };
 new MutationObserver(guard).observe(document.body,{childList:true,subtree:true});
 onAuthStateChanged(auth,u=>{
  if(stop){stop();stop=null}paid=new Set();guard();
  if(!u)return;
  stop=onSnapshot(ordQuery(ordCol(db,"orders"),ordWhere("paymentMethod","==","UPI"),ordWhere("paymentStatus","==","Paid")),s=>{paid=new Set(s.docs.map(d=>d.id));guard()},e=>console.log(e.message));
 });
}
