/* Seller orders: Pending > Label > Ready To Ship (courier scan hote hi hat jata hai) */
import {getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {getFirestore,collection,query,where,onSnapshot,doc,getDoc} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp()),$=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const css=document.createElement("style");
css.textContent=`#sellerInlineOrders{display:none}
#ot_tabs{display:flex;gap:8px;overflow-x:auto;padding:0 12px 8px;scrollbar-width:none}
#ot_tabs button{flex:0 0 auto;background:#fff;border:1px solid #E7E5DE;color:#6B7280;border-radius:20px;white-space:nowrap}
#ot_tabs button.on{background:#0B3D2E;color:#fff;border-color:#0B3D2E}`;
document.head.appendChild(css);

const ok=o=>!o.returnStatus||o.returnStatus==="Rejected";
const TABS=[
  ["pending","Pending",o=>o.status==="Pending"],
  ["label","Label",o=>o.status==="Accepted"&&!o.labelDone],
  ["ready","Ready To Ship",o=>o.status==="Accepted"&&o.labelDone],
  ["done","Delivered",o=>o.status==="Delivered"&&ok(o)],
  ["ret","Return",o=>!ok(o)]
];
let orders=[],tab="pending",stop=null;

const root=document.createElement("div");
root.innerHTML='<div id="ot_tabs"></div><div id="ot_list"></div>';
$("sellerTab-orders").appendChild(root);
const shipCard=$("dashShipped")?.closest(".todo-card");
if(shipCard)shipCard.style.display="none";

function buttons(o){
  const id=esc(o.id);
  if(tab==="pending")return `<div style="display:flex;gap:8px;margin-top:10px"><button class="green" style="flex:1" onclick="changeOrderStatus('${id}','Accepted')">Accept Karo</button><button class="red" style="flex:1" onclick="changeOrderStatus('${id}','Rejected')">Reject</button></div>`;
  if(tab==="label")return `<button class="label-btn" onclick="printLabel('${id}','seller')">Label Download Karo</button>`;
  if(tab==="ready")return `<div class="ready-box">Courier ke scan ka intezaar hai</div><button class="label-btn2" onclick="printLabel('${id}','seller')">Label Dobara Download Karo</button>`;
  if(tab==="ret")return `<div class="ready-box">Return: <b>${esc(o.returnStatus)}</b>${["Requested","PickedUp"].includes(o.returnStatus)?`<br>Aapka Code: <b data-code="${id}" style="font-size:22px">...</b><br><small>Maal wapas milne par hi courier ko batao.</small>`:""}</div>`;
  return "";
}

function draw(){
  $("ot_tabs").replaceChildren(...TABS.map(([key,name,test],i)=>{
    const n=orders.filter(test).length;
    const b=document.createElement("button");b.type="button";
    b.textContent=(i<3?(n?(i+1)+". ":"✓ "):"")+name+" ("+n+")";
    if(key===tab)b.className="on";
    b.onclick=()=>{tab=key;draw()};
    return b;
  }));
  const list=orders.filter(TABS.find(t=>t[0]===tab)[2]);
  $("ot_list").innerHTML=list.map(o=>`<div class="box"><b>${esc(o.productName)}</b><p>₹${esc(o.price)} | Size ${esc(o.size)} | ${o.paymentMethod==="UPI"?"Online Paid":"COD"}</p>${o.productImage?`<img class="order-thumb" src="${esc(o.productImage)}" alt="">`:""}<p>${esc(o.customerName)}<br>${esc(o.customerAddress)}</p><p style="font-size:11px;color:#6B7280">Order: ${esc(o.id)}</p>${buttons(o)}</div>`).join("")
    ||'<p style="text-align:center;color:#888;padding:30px">Is folder me koi order nahi.</p>';
  $("ot_list").querySelectorAll("[data-code]").forEach(async el=>{
    try{const g=await getDoc(doc(db,"returnHandoverCodes",el.dataset.code));if(g.exists())el.textContent=g.data().code}catch(e){}
  });
}

/* Live: courier scan karte hi screen khud badal jati hai */
onAuthStateChanged(auth,u=>{
  if(stop){stop();stop=null}
  orders=[];draw();
  if(!u)return;
  stop=onSnapshot(query(collection(db,"orders"),where("sellerUid","==",u.uid)),s=>{
    orders=s.docs.map(d=>({id:d.id,...d.data()}))
      .filter(o=>o.paymentMethod!=="UPI"||o.paymentStatus==="Paid")
      .sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));
    draw();
    if(window.loadOrders)window.loadOrders(); /* dashboard aur label ka data taza */
  },e=>{$("ot_list").textContent="Orders load nahi hue: "+e.message});
});
