/* Hanli: Category system (seller upload + customer shop) */
const G={
"Women Ethnic":"Kurti,Kurta Set,Saree,Suit,Dress Material,Lehenga,Gown,Blouse,Dupatta,Petticoat,Sharara Set,Burqa & Abaya,Hijab & Scarf",
"Women Western":"Top,T-Shirt (Women),Dress,Jeans,Jeggings,Pants,Palazzo,Leggings,Skirt,Jumpsuit,Co-ord Set,Shrug & Jacket",
"Women Innerwear & Night":"Bra,Panty,Lingerie Set,Camisole,Nighty,Night Suit",
"Men":"Shirt,T-Shirt (Men),Jeans (Men),Trousers,Track Pants,Shorts,Kurta (Men),Kurta Pajama,Sherwani,Nehru Jacket,Jacket (Men),Sweater & Hoodie (Men),Innerwear (Men),Lungi & Pajama",
"Kids":"Boys Clothing,Girls Clothing,Baby Clothing,Kids Ethnic Wear,School Items,Toys,Baby Care",
"Footwear":"Women Sandals,Women Heels,Women Slippers,Men Shoes,Men Sandals,Men Slippers,Kids Footwear,Sports Shoes",
"Jewellery & Accessories":"Earrings,Necklace Set,Bangles & Bracelets,Rings,Anklets,Mangalsutra,Hair Accessories,Watches,Sunglasses,Belts,Wallets,Caps",
"Bags":"Handbags,Sling Bags,Clutches,Backpacks,School Bags,Travel Bags",
"Home & Kitchen":"Bedsheets,Curtains,Cushion Covers,Blankets & Quilts,Towels,Door Mats,Carpets,Home Decor,Wall Stickers,Lighting,Cookware,Kitchen Tools,Storage & Containers,Dinnerware,Bottles,Cleaning Items",
"Beauty & Care":"Makeup,Skin Care,Hair Care,Perfume & Attar,Mehendi,Grooming Tools",
"Electronics Accessories":"Mobile Covers,Chargers & Cables,Earphones,Speakers,Smart Watches,Power Banks,Trimmers",
"Other":"Stationery,Sports & Fitness,Car & Bike Accessories,Religious Items,Gifts,Other"
};
const fill=(sel,first,value)=>{
  sel.replaceChildren(new Option(first,value));
  for(const [name,list] of Object.entries(G)){
    const g=document.createElement("optgroup");g.label=name;
    list.split(",").forEach(c=>g.appendChild(new Option(c,c)));
    sel.appendChild(g);
  }
};

/* HSN (4 digit). Pehla code apne-aap bharta hai. CA se jaanch karwao. */
const H={};
const h=(names,codes)=>names.split(",").forEach(n=>{H[n]=codes.split(",")});
const W="6204:Buna kapda,6104:Knit/stretch",M="6203:Buna kapda,6103:Knit/stretch";
h("Kurti","6204:Buna kapda,6211:Kurta type,6104:Knit");
h("Kurta Set,Suit,Lehenga,Gown,Sharara Set,Dress,Pants,Palazzo,Skirt,Jumpsuit,Co-ord Set,Girls Clothing",W);
h("Jeans","6204:Jeans");h("Jeggings,Leggings","6104:Knit");
h("Saree","5407:Synthetic,5208:Cotton,5007:Silk");h("Dress Material","5208:Cotton,5407:Synthetic,5007:Silk");
h("Blouse,Top","6206:Buna kapda,6106:Knit");h("Dupatta,Hijab & Scarf","6214:Dupatta/Scarf");
h("Petticoat,Nighty,Night Suit","6208:Buna kapda,6108:Knit");h("Burqa & Abaya","6211:Burqa");
h("T-Shirt (Women),T-Shirt (Men)","6109:T-Shirt");h("Shrug & Jacket","6202:Buna kapda,6102:Knit");
h("Bra","6212:Bra");h("Panty,Camisole","6108:Knit");h("Lingerie Set","6212:Bra set,6108:Knit");
h("Shirt","6205:Buna kapda,6105:Knit");h("Jeans (Men),Trousers,Sherwani,Nehru Jacket,Kurta Pajama","6203:Buna kapda");
h("Track Pants,Shorts,Boys Clothing",M);h("Kurta (Men)","6211:Kurta,6203:Suit type");h("Jacket (Men)","6201:Buna kapda,6101:Knit");
h("Sweater & Hoodie (Men)","6110:Sweater");h("Innerwear (Men)","6107:Knit,6207:Buna kapda");h("Lungi & Pajama","6211:Lungi,6207:Pajama");
h("Baby Clothing","6111:Knit,6209:Buna kapda");h("Kids Ethnic Wear","6204:Girls,6203:Boys");h("Toys","9503:Toys");
h("Women Sandals,Women Heels,Women Slippers,Men Sandals,Men Slippers,Kids Footwear,Men Shoes,Sports Shoes","6402:Rubber/Plastic,6403:Leather,6404:Kapda upar");
h("Earrings,Necklace Set,Bangles & Bracelets,Rings,Anklets,Mangalsutra","7117:Artificial,7113:Gold/Silver");
h("Hair Accessories","9615:Hair");h("Watches","9102:Watch");h("Sunglasses","9004:Chashma");h("Belts","4203:Leather,6217:Kapda");h("Caps","6505:Cap");
h("Wallets,Handbags,Sling Bags,Clutches,Backpacks,School Bags,Travel Bags","4202:Bag/Wallet");
h("Bedsheets,Towels","6302:Linen");h("Curtains","6303:Parda");h("Cushion Covers","6304:Cover");h("Blankets & Quilts","6301:Blanket,9404:Razai");
h("Door Mats","5705:Mat");h("Carpets","5703:Tufted,5702:Buna,5701:Knotted");h("Wall Stickers","3919:Sticker");h("Lighting","9405:Light");
h("Cookware","7323:Steel/Iron,7615:Aluminium");h("Kitchen Tools","8205:Hand tool,3924:Plastic");
h("Storage & Containers,Dinnerware,Bottles","3924:Plastic,7323:Steel");h("Cleaning Items","9603:Brush/Jhadu");
h("Makeup,Skin Care","3304:Beauty");h("Hair Care","3305:Hair");h("Perfume & Attar","3303:Perfume");h("Mehendi","1404:Henna powder,3305:Hair mehendi");h("Grooming Tools","8214:Tool");
h("Mobile Covers","3926:Plastic/Silicone,4202:Pouch");h("Chargers & Cables","8504:Charger,8544:Cable");h("Earphones,Speakers","8518:Audio");
h("Smart Watches","8517:Smart watch");h("Power Banks","8507:Power bank");h("Trimmers","8510:Trimmer");
h("Stationery","4820:Copy/Diary,9608:Pen");h("Sports & Fitness","9506:Sports");h("Car & Bike Accessories","8708:Car,8714:Bike");

/* Seller: category chunte hi HSN */
const up=document.getElementById("pCategory");
if(up){
  fill(up,"Category chuno","");
  const tip=document.createElement("div");tip.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0;font-size:12px";
  up.after(tip);
  up.addEventListener("change",()=>{
    const box=document.getElementById("pHsn"),list=H[up.value]||[];
    tip.replaceChildren();
    if(box)box.value=list[0]?list[0].split(":")[0]:"";
    if(!list.length){tip.textContent=up.value?"Is category ka HSN khud bharo.":"";return}
    for(const item of list){
      const [code,label]=item.split(":");
      const b=document.createElement("button");b.type="button";b.textContent=code+" • "+label;
      const mark=()=>[...tip.children].forEach(x=>{const on=x.dataset.c===document.getElementById("pHsn")?.value;x.style.cssText="padding:7px 10px;border-radius:20px;border:1px solid #0B3D2E;background:"+(on?"#0B3D2E;color:#fff":"#fff;color:#0B3D2E")});
      b.dataset.c=code;b.onclick=()=>{const i=document.getElementById("pHsn");if(i)i.value=code;mark()};
      tip.appendChild(b);mark();
    }
  });
  const old=window.addProduct;
  window.addProduct=async function(){
    if(!up.value){alert("Category chuno!");return}
    await old();
    if(document.getElementById("productMsg").innerText.includes("Upload Ho Gaya")){up.value="";tip.replaceChildren()}
  };
}

/* Customer shop: Instagram jaisi saaf scroll tabs */
const css=document.createElement("style");
css.textContent=`.hz-tabs{background:transparent;padding:0 0 6px}
.hz-tr{display:flex;align-items:baseline;gap:20px;overflow-x:auto;padding:0 16px;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 90%,transparent);mask-image:linear-gradient(90deg,#000 90%,transparent)}.hz-tr::-webkit-scrollbar{display:none}
.hz-tr button{flex:0 0 auto;background:none;border:0;border-radius:0;padding:8px 0;white-space:nowrap;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:23px;font-weight:800;letter-spacing:-.5px;color:#B4B4B4;transition:color .2s}
.hz-tr+.hz-tr{gap:18px}.hz-tr+.hz-tr button{font-size:16px;font-weight:700;letter-spacing:-.2px}
.hz-tr button.on{color:#0A0A0A}`;
document.head.appendChild(css);
let chosen="All",open="All",x=[0,0];
const groupTabs=["All",...Object.keys(G)];
function row(i,items,active,tap){
  const r=document.createElement("div");r.className="hz-tr";
  for(const name of items){
    const b=document.createElement("button");b.textContent=name==="All"?"Sab":name;
    if(name===active)b.className="on";
    b.onclick=()=>tap(name);r.appendChild(b);
  }
  r.onscroll=()=>{x[i]=r.scrollLeft};
  return r;
}
function tabs(){
  const t=document.createElement("div");t.className="hz-tabs";
  const pick=c=>{chosen=c;window.hz.cat(c)};
  t.appendChild(row(0,groupTabs,open,g=>{
    open=g;x[1]=0;
    if(g==="All")pick("All");else t.replaceWith(tabs());
  }));
  if(open!=="All")t.appendChild(row(1,G[open].split(","),chosen,pick));
  requestAnimationFrame(()=>[...t.children].forEach((r,i)=>{r.scrollLeft=x[i]}));
  return t;
}
new MutationObserver(()=>{
  const chips=document.querySelector("#hzBody .hz-chips");
  if(chips)chips.replaceWith(tabs());
}).observe(document.body,{childList:true,subtree:true});
