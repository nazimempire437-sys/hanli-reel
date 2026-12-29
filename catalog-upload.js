/* Meesho style step-by-step Catalog Upload */
const $=id=>document.getElementById(id);
const tab=$("sellerTab-inventory"),form=$("pName").closest(".box");
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
document.head.appendChild(el("style",{textContent:`
#sellerTab-inventory [hidden]{display:none!important}
.cu-tabs,.cu-steps{display:grid;background:#fff;border-bottom:1px solid #E4E2EC}
.cu-tabs{grid-template-columns:1fr 1fr}.cu-steps{grid-template-columns:repeat(4,1fr)}
.cu-tabs button,.cu-steps button{background:none;border-radius:0;border-bottom:3px solid transparent;color:#8F8D9E}
.cu-tabs button.on,.cu-steps button.on{color:#3B24B5;border-bottom-color:#3B24B5}
.cu-steps button{font-size:12px;padding:12px 2px}
.cu-steps i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;margin:0 auto 6px;border:2px solid currentColor;border-radius:50%;font-style:normal}
.cu-steps button.done i{background:#3B24B5;border-color:#3B24B5;color:#fff}
.cu-label{display:block;margin:14px 0 2px;font-weight:600;color:#5B596B}
#sellerTab-inventory textarea{width:100%;padding:12px;border:1px solid #CFCDDA;border-radius:10px;font-size:15px;font-family:inherit}
.cu-upload{display:block;margin:6px 0;padding:24px;text-align:center;border:2px dashed #BDB4EC;border-radius:10px;background:#F4F3FC;color:#3B24B5;font-weight:700}
.cu-bar{position:sticky;bottom:calc(66px + env(safe-area-inset-bottom,0px));background:#fff;padding:12px;display:flex;gap:10px;border-top:1px solid #E4E2EC}
.cu-bar button,#sellerTab-inventory .cu-go{flex:1;width:100%;background:#3B24B5;color:#fff;padding:15px;margin:0}
.cu-bar button.back{background:#fff;color:#3B24B5;border:1px solid #3B24B5}
#sellerTab-inventory button:disabled{background:#C3C8D4;color:#fff}`}));

const label=(text,id)=>el("label",{className:"cu-label",htmlFor:id||"",textContent:text});
const file=$("pImageFile"),sizes=$("sizeChecks"),go=form.querySelector('[onclick="addProduct()"]');
const reel=$("pReelFile").parentElement,msg=$("productMsg"),preview=$("previewMulti"),count=$("photoCountText");
const desc=el("textarea",{id:"pDesc",rows:5,maxLength:1400,placeholder:"e.g. Cotton kurti with printed design"});
const counter=el("small",{textContent:"0/1400"});
$("pName").placeholder="e.g. Pink cotton kurti";$("pPrice").placeholder="Price in ₹";
$("pSellerPhone").placeholder="10 digit mobile number";$("pReelLink").placeholder="Your shop link";
reel.querySelector("p").textContent="Add Reel (Optional)";
file.hidden=true;go.textContent="Submit for Approval";go.className="cu-go";

const names=["Add Product","Basic Details","Additional Details","Add Variant(s)"];
const panels=[
 [label("Product Images* (up to 5)"),el("label",{className:"cu-upload",htmlFor:"pImageFile",textContent:"Upload"}),file,preview,count,label("Product Name*","pName"),$("pName"),label("Product Description","pDesc"),desc,counter],
 [label("Price*","pPrice"),$("pPrice"),$("sellerComm"),label("Category*","pCategory"),$("pCategory"),label("Phone Number*","pSellerPhone"),$("pSellerPhone")],
 [reel],
 [label("Select Size*"),sizes,go]
].map(k=>el("div",{},...k));

const ok=[
 ()=>preview.style.display!=="none"&&!!preview.querySelector("img")&&!!$("pName").value.trim(),
 ()=>Number($("pPrice").value)>0&&/^\d{10}$/.test($("pSellerPhone").value.trim()),
 ()=>true,
 ()=>!!sizes.querySelector("input:checked")
];
let step=0,done=[false,false,false,false],busy=false;
const heads=names.map((n,i)=>el("button",{type:"button",onclick:()=>{if(ok.slice(0,i).every((f,j)=>done[j]&&f()))show(i)}},el("i",{textContent:"✓"}),n));
const back=el("button",{type:"button",className:"back",textContent:"Back",onclick:()=>show(step-1)});
const next=el("button",{type:"button",textContent:"Next",onclick:()=>{done[step]=true;show(step+1)}});
const bar=el("div",{className:"cu-bar"},back,next);
function refresh(){
 done=done.map((d,i)=>d&&ok[i]());
 heads.forEach((h,i)=>{h.classList.toggle("on",i===step);h.classList.toggle("done",done[i])});
 next.disabled=!ok[step]();go.disabled=busy||!ok.every(f=>f());
}
function show(i){step=i;panels.forEach((p,j)=>p.hidden=j!==i);back.hidden=i===0;next.hidden=i===3;refresh();tab.scrollIntoView()}

form.replaceChildren(...panels,msg);
const upload=el("div",{},el("div",{className:"cu-steps"},...heads),form,bar);
const all=el("div",{hidden:true},...[tab.querySelector(".stats"),$("myProducts")]);
const t1=el("button",{type:"button",textContent:"Upload Product",className:"on"}),t2=el("button",{type:"button",textContent:"All Products (0)"});
const pick=a=>{upload.hidden=a;all.hidden=!a;t1.classList.toggle("on",!a);t2.classList.toggle("on",a)};
t1.onclick=()=>pick(false);t2.onclick=()=>pick(true);
tab.replaceChildren(el("h2",{className:"title",textContent:"Catalog Upload"}),el("div",{className:"cu-tabs"},t1,t2),upload,all);

form.addEventListener("input",()=>{counter.textContent=desc.value.length+"/1400";refresh()});
form.addEventListener("change",refresh);
new MutationObserver(refresh).observe(preview,{childList:true,attributes:true});
new MutationObserver(()=>{t2.textContent="All Products ("+$("myProducts").querySelectorAll(".inv-item").length+")"}).observe($("myProducts"),{childList:true});

const add=window.addProduct;
window.addProduct=async()=>{
 if(busy)return;busy=true;refresh();msg.textContent="";
 try{await add();
  if(/Upload Ho (Gaya|Gaye)/.test(msg.textContent)){desc.value="";counter.textContent="0/1400";done=[false,false,false,false];show(0)}
 }finally{busy=false;refresh()}
};
show(0);
