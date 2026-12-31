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

/* Seller: upload form */
const up=document.getElementById("pCategory");
if(up){
  fill(up,"Category chuno","");
  const old=window.addProduct;
  window.addProduct=async function(){
    if(!up.value){alert("Category chuno!");return}
    await old();
  };
}

/* Customer shop: chips ki jagah category list */
let chosen="All";
new MutationObserver(()=>{
  const chips=document.querySelector("#hzBody .hz-chips");
  if(!chips)return;
  const s=document.createElement("select");s.setAttribute("aria-label","Category");
  s.style.cssText="width:calc(100% - 24px);margin:6px 12px 10px";
  fill(s,"Sab Category","All");s.value=chosen;
  s.onchange=()=>{chosen=s.value;window.hz.cat(chosen)};
  chips.replaceWith(s);
}).observe(document.body,{childList:true,subtree:true});
