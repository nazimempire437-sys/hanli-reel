/* Seller + Courier panel: bank / UPI / PAN */
import {getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp()),$=id=>document.getElementById(id);
const F=[["holder","Bank me jo naam hai"],["upi","UPI ID (jaise name@bank)"],["account","Account Number"],["ifsc","IFSC Code"],["pan","PAN Number"]];
const box=document.createElement("div");box.className="box";
box.innerHTML='<h3>Paisa Kahan Bheje</h3><p style="font-size:12px;color:#6B7280">UPI ID ya Account + IFSC, dono me se ek zaroori hai.</p>'+F.map(f=>'<input id="po_'+f[0]+'" placeholder="'+f[1]+'" autocomplete="off">').join("")+'<button class="mainbtn" id="po_save">Save Karo</button><p class="msg" id="po_msg"></p>';
const seller=!!$("payBox"),COL=seller?"sellerPayoutInfo":"courierPayoutInfo";
if(seller)$("payBox").before(box);else $("tab-profile").appendChild(box);
const say=t=>{$("po_msg").textContent=t};
onAuthStateChanged(auth,async u=>{
 F.forEach(f=>{$("po_"+f[0]).value=""});say("");
 if(!u)return;
 try{const g=await getDoc(doc(db,COL,u.uid));if(g.exists())F.forEach(f=>{$("po_"+f[0]).value=g.data()[f[0]]||""})}
 catch(e){say("Jaankari load nahi hui: "+e.message)}
});
$("po_save").onclick=async()=>{
 const u=auth.currentUser;if(!u){say("Pehle Login karo.");return}
 const d={};F.forEach(f=>{d[f[0]]=$("po_"+f[0]).value.trim()});
 d.ifsc=d.ifsc.toUpperCase();d.pan=d.pan.toUpperCase();d.account=d.account.replace(/\s/g,"");
 if(d.holder.length<2)return say("Naam bharo.");
 if(!d.upi&&!(d.account&&d.ifsc))return say("UPI ID ya Account + IFSC bharo.");
 if(d.upi&&!/^[\w.\-]{2,}@[A-Za-z][\w]+$/.test(d.upi))return say("UPI ID sahi nahi hai.");
 if(d.account&&!/^\d{9,18}$/.test(d.account))return say("Account number sahi nahi hai.");
 if(d.ifsc&&!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(d.ifsc))return say("IFSC sahi nahi hai.");
 if(!/^[A-Z]{5}\d{4}[A-Z]$/.test(d.pan))return say("PAN sahi nahi hai.");
 try{await setDoc(doc(db,COL,u.uid),{...d,updatedAt:Date.now()});say("✅ Save ho gaya.")}
 catch(e){say("Save nahi hua: "+e.message)}
};
