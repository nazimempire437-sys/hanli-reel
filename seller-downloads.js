/* Seller panel: Download menu (CSV files, Excel me khulti hain) */
import {getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {getFirestore,collection,getDocs,query,where} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp()),$=id=>document.getElementById(id);
const RETURN_MS=3*86400000;

const css=document.createElement("style");
css.textContent=`#dl_box select{margin:10px 0}
#dl_box .dl{display:block;width:100%;text-align:left;background:#fff;color:#0B3D2E;border:1px solid #E7E5DE;margin-top:8px;padding:14px}
#dl_box .dl small{display:block;font-weight:400;color:#6B7280;margin-top:3px}
#dl_box .dl:disabled{opacity:.5}`;
document.head.appendChild(css);

const box=document.createElement("div");box.className="box";box.id="dl_box";
box.innerHTML=`<h3>Download</h3>
<select id="dl_month" aria-label="Mahina"></select>
<button type="button" class="dl" data-r="sales">Sales / GST Data<small>Chune hue mahine ke orders (CA ko dene ke liye)</small></button>
<button type="button" class="dl" data-r="paid">Payments to Date<small>Ab tak mile sabhi payments</small></button>
<button type="button" class="dl" data-r="due">Outstanding Payments<small>Delivered orders aur baaki rakam (andaza)</small></button>
<p class="msg" id="dl_msg" role="status"></p>`;
$("payBox").before(box);

/* Pichhle 12 mahine */
const now=new Date();
for(let i=0;i<12;i++){
  const d=new Date(now.getFullYear(),now.getMonth()-i,1);
  $("dl_month").add(new Option(d.toLocaleDateString("en-IN",{month:"long",year:"numeric"}),d.getFullYear()+"-"+d.getMonth()));
}

const ms=x=>x&&x.toMillis?x.toMillis():Number(x||0);
const date=x=>ms(x)?new Date(ms(x)).toLocaleDateString("en-IN"):"";
const n=x=>Number(x||0);

async function mine(col){
  const s=await getDocs(query(collection(db,col),where("sellerUid","==",auth.currentUser.uid)));
  return s.docs.map(d=>({id:d.id,...d.data()}));
}

function save(name,rows){
  const cell=v=>{
    let s=String(v??"");
    if(typeof v==="string"&&/^[=+\-@\t\r]/.test(s))s="'"+s; /* Excel formula se bachav */
    return '"'+s.replace(/"/g,'""')+'"';
  };
  const blob=new Blob(["\uFEFF"+rows.map(r=>r.map(cell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name+".csv";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}

const reports={
  async sales(){
    const [y,m]=$("dl_month").value.split("-").map(Number);
    const list=(await mine("orders")).filter(o=>{const d=new Date(ms(o.createdAt));return d.getFullYear()===y&&d.getMonth()===m})
      .sort((a,b)=>ms(a.createdAt)-ms(b.createdAt));
    if(!list.length)return "Is mahine me koi order nahi hai.";
    save("sales-"+y+"-"+String(m+1).padStart(2,"0"),[
      ["Order ID","Order Date","Product","Size","Sale Price","Commission","Seller Amount","Payment","Payment Status","Order Status","Return Status","Delivery Date"],
      ...list.map(o=>[o.id,date(o.createdAt),o.productName,o.size,n(o.price),n(o.commission),n(o.sellerGets),o.paymentMethod,o.paymentStatus,o.status,o.returnStatus||"",date(o.deliveredAt)])
    ]);
  },
  async paid(){
    const list=(await mine("sellerPayouts")).sort((a,b)=>n(a.at)-n(b.at));
    if(!list.length)return "Abhi koi payment nahi mila.";
    save("payments-to-date",[
      ["Date","UTR","Orders","Return Kata","Amount"],
      ...list.map(p=>[date(p.at),p.utr,n(p.orderCount),n(p.deducted),n(p.amount)]),
      ["Total","","","",list.reduce((t,p)=>t+n(p.amount),0)]
    ]);
  },
  async due(){
    const [orders,pays]=await Promise.all([mine("orders"),mine("sellerPayouts")]);
    const list=orders.filter(o=>o.status==="Delivered"
      &&(!o.returnStatus||o.returnStatus==="Rejected")
      &&(o.paymentMethod!=="UPI"||o.paymentStatus==="Paid"));
    const ready=o=>ms(o.deliveredAt)>0&&Date.now()-ms(o.deliveredAt)>=RETURN_MS;
    const sum=a=>a.reduce((t,o)=>t+n(o.sellerGets),0);
    const paid=pays.reduce((t,p)=>t+n(p.amount),0);
    const eligible=sum(list.filter(ready)),waiting=sum(list.filter(o=>!ready(o)));
    if(!list.length&&!pays.length)return "Abhi koi delivered order nahi hai.";
    save("outstanding-payments",[
      ["Order ID","Delivery Date","Product","Seller Amount","Haalat"],
      ...list.map(o=>[o.id,date(o.deliveredAt),o.productName,n(o.sellerGets),ready(o)?"3 din poore":"Return mohlat me"]),
      [],
      ["3 din poore wali rakam","","",eligible],
      ["Ab tak mila","","",paid],
      ["Baaki (andaza)","","",eligible-paid],
      ["Return mohlat me","","",waiting]
    ]);
  }
};

box.addEventListener("click",async e=>{
  const b=e.target.closest(".dl");if(!b)return;
  const msg=$("dl_msg");
  if(!auth.currentUser){msg.textContent="Pehle Seller Login karo.";return}
  b.disabled=true;msg.textContent="File ban rahi hai...";
  try{msg.textContent=(await reports[b.dataset.r]())||"File download ho gayi."}
  catch(err){msg.textContent="Download nahi hua: "+err.message}
  finally{b.disabled=false}
});

/* ===== Payments, Download, Bank Details: home page se hata kar Menu me ===== */
const view=document.createElement("div");view.id="sellerTab-money";view.style.display="none";
$("dashboard").appendChild(view);
view.append($("dl_box"),$("payBox"));
if($("po_box"))view.prepend($("po_box"));

const oldTab=window.showSellerTab;
window.showSellerTab=tab=>{view.style.display="none";oldTab(tab)};

const PAGES={pay:"payBox",download:"dl_box",bank:"po_box"};
const oldGo=window.menuGo;
window.menuGo=t=>{
  if(!PAGES[t])return oldGo(t);
  window.closeMenu();
  if(!auth.currentUser)return;
  window.showSellerTab("money"); /* baaki tab band */
  view.style.display="block";
  for(const [k,id] of Object.entries(PAGES)){const el=$(id);if(el)el.style.display=k===t?"block":"none"}
};

/* Menu me "Mere Payments" ke neeche do naye button */
let last=document.querySelector(`.dr-item[onclick="menuGo('pay')"]`);
for(const [t,label,icon] of [["download","Download","i-doc"],["bank","Bank Details","i-key"]]){
  const b=document.createElement("button");b.className="dr-item";
  b.innerHTML=`<svg class="i"><use href="#${icon}"/></svg>${label}`;
  b.onclick=()=>window.menuGo(t);
  last.after(b);last=b;
}
