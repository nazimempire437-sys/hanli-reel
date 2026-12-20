/* Hanli Reel: Premium Profile (hara + sunehra) - upar logo, + aur 3 line ka menu, sone ka ring wali photo, saaf buttons */
(function(){
 if(window.__puLoaded)return;window.__puLoaded=1;
 var P=":is(#pgProf,#rpModal)";
 var gold="linear-gradient(90deg,#B8901E,#E8D9A0,#C9A227)";
 var css=[
  /* poora profile page hara */
  "body:has(#pgProf.active){background:#031610}",
  "#pgProf.active{min-height:100vh;background:linear-gradient(180deg,#0A3327 0%,#031610 70%);color:#E5EFEA}",
  "#rpModal{background:linear-gradient(180deg,#0A3327 0%,#031610 70%);color:#E5EFEA}",
  "#rpModal .rp-top{padding-top:calc(10px + env(safe-area-inset-top,0px))}",
  /* photo: sone ka ring + (+) nishan */
  P+" .rp-av{width:86px;height:86px;border:3px solid #C9A227;box-shadow:0 0 0 3px #0A3327,0 0 20px rgba(201,162,39,.35)}",
  P+" .rp-av.rp-own::after{content:'+';background:#C9A227;color:#0B2E24;border:2px solid #0A3327;font-size:20px;font-weight:800;line-height:1;width:28px;height:28px;right:-2px;bottom:-2px}",
  /* likhawat */
  P+" .rp-st b{color:#fff;font-size:19px}"+P+" .rp-st span{color:#9FB7AE}",
  P+" .rp-name{color:#fff;font-size:18px}"+P+" .rp-bio{color:#D4E3DC}",
  P+" .rp-link{background:rgba(201,162,39,.14);color:#E8D9A0;border:1px solid rgba(201,162,39,.35)}",
  /* buttons */
  P+" .rp-btns button{background:rgba(255,255,255,.09);color:#fff;border:1px solid rgba(255,255,255,.14);font-weight:700}",
  P+" .rp-btns .rp-follow{background:"+gold+";color:#0B2E24;border:0}",
  P+" .rp-btns .rp-on{background:rgba(52,211,153,.14);color:#6EE7B7;border:1px solid rgba(52,211,153,.35)}",
  P+" .rp-btns .pu-gold{background:"+gold+";color:#0B2E24;border:0;flex:1 1 auto;font-size:15px}",
  P+" .rp-btns .pu-ic{flex:0 0 54px;display:flex;align-items:center;justify-content:center;padding:10px}",
  /* tabs aur grid */
  P+" .rp-tabs{border-color:rgba(255,255,255,.1)}"+P+" .rp-tabs button{background:transparent;color:#7FA093}"+P+" .rp-tabs button.on{color:#E8D9A0;border-bottom-color:#C9A227}",
  P+" .rp-cell{background:#0A2A20}"+P+" .cmt-empty{color:#7FA093}",
  /* dashboard */
  P+" .rp-box{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12)}"+P+" .rp-box b{color:#E8D9A0}"+P+" .rp-box span{color:#9FB7AE}",
  P+" .rp-best{background:rgba(201,162,39,.12);border-color:rgba(201,162,39,.35);color:#E8D9A0}",
  P+" .mz{background:rgba(201,162,39,.1);border-color:rgba(201,162,39,.35);color:#E5EFEA}"+P+" .mz p{color:#C3D5CC}"+P+" .mz-on{background:rgba(52,211,153,.1);border-color:rgba(52,211,153,.35)}"+P+" .mz-amt{color:#E8D9A0}"+P+" .mz-bar{background:rgba(255,255,255,.14)}",
  P+" .rp-h4{color:#E8D9A0}"+P+" .rp-row{border-bottom-color:rgba(255,255,255,.08)}"+P+" .rp-row p{color:#9FB7AE}"+P+" .rp-cap{color:#fff}"+P+" .acc p{color:#9FB7AE}",
  P+" .shop-card h3{color:#fff}"+P+" .shop-card p{color:#9FB7AE}",
  "#pgProf .login-card p,#pgProf .login-card a{color:#9FB7AE}",
  /* neeche ki patti */
  "body:has(#pgProf.active) #nav{background:#031610;border-top:1px solid rgba(255,255,255,.08)}",
  "body:has(#pgProf.active) #nav button{color:#7FA093}body:has(#pgProf.active) #nav button.on,body:has(#pgProf.active) #nav button.nav-plus{color:#fff}",
  /* upar ki patti: logo + (+) + 3 line */
  "#myTop{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:20;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;background:rgba(10,51,39,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-bottom:1px solid rgba(255,255,255,.06)}",
  "#myTop .lg{font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:800;font-size:25px;background:linear-gradient(90deg,#F1E4B0,#C9A227);-webkit-background-clip:text;background-clip:text;color:transparent}",
  "#myTop .ic{display:flex;gap:4px;align-items:center}",
  "#myTop .ic button{background:none;color:#fff;padding:6px 8px;border-radius:10px;display:flex;align-items:center;border:0;cursor:pointer}#myTop .ic button:active{background:rgba(255,255,255,.1)}",
  /* menu (neeche se nikalne wala) */
  "#myMenu{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.55);z-index:10010;display:flex;align-items:flex-end}",
  "#myMenu .mb{background:#0A2A20;width:100%;border-radius:18px 18px 0 0;border-top:1px solid rgba(201,162,39,.35);padding:8px 8px calc(14px + env(safe-area-inset-bottom,0px))}",
  "#myMenu .mb .mi{display:flex;align-items:center;gap:14px;width:100%;background:none;text-align:left;padding:15px 14px;font-size:16px;color:#fff;border-radius:12px;border:0;cursor:pointer}#myMenu .mb .mi:active{background:rgba(255,255,255,.08)}",
  "#myMenu .mi i{font-style:normal;font-size:22px;width:30px;text-align:center}#myMenu .mb .mi.red{color:#FF8A8A}",
  "#myMenu .mx{display:block;width:36px;height:4px;background:#2E5448;border-radius:3px;margin:6px auto 8px}"
 ].join("\n");
 var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

 var $=function(i){return document.getElementById(i)};
 var SV='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">';
 var PLUS=SV+'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>';
 var BURG=SV+'<path d="M3 6h18M3 12h18M3 18h18"/></svg>';
 var SHARE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
 var call=function(n){return function(){if(typeof window[n]==="function")window[n]()}};

 function closeM(){var m=$("myMenu");if(m)m.remove()}
 function sheet(items){
  closeM();
  var o=document.createElement("div");o.id="myMenu";
  var h='<div class="mb"><span class="mx"></span>';
  items.forEach(function(it,i){h+='<button class="mi'+(it.red?' red':'')+'" data-i="'+i+'"><i>'+it.ic+'</i>'+it.t+'</button>'});
  o.innerHTML=h+'</div>';
  o.onclick=function(e){
   if(e.target===o){closeM();return}
   var b=e.target.closest(".mi");if(!b)return;
   var it=items[+b.dataset.i];closeM();setTimeout(it.f,50);
  };
  document.body.appendChild(o);
 }
 function topbar(box){
  var d=document.createElement("div");
  d.id="myTop";d.setAttribute("data-pu","1");
  d.innerHTML='<span class="lg">Hanli Reel</span><div class="ic"><button id="myPlus" aria-label="Naya">'+PLUS+'</button><button id="myBurger" aria-label="Menu">'+BURG+'</button></div>';
  box.insertBefore(d,box.firstChild);
  $("myPlus").onclick=function(){sheet([
   {ic:"🎬",t:"Reel",f:call("reelOpenUp")},
   {ic:"📸",t:"Story",f:call("storyOpenUp")}
  ])};
  $("myBurger").onclick=function(){
   var items=[
    {ic:"✏️",t:"Profile Edit",f:call("rpEditBio")},
    {ic:"🖼️",t:"Profile Photo Badlo",f:call("rpPhotoPick")}
   ];
   if(box.querySelector('[onclick*="rpPhotoDel"]'))items.push({ic:"🗑️",t:"Profile Photo Hatao",f:call("rpPhotoDel")});
   items.push({ic:"↗️",t:"Profile Share / QR",f:call("rpShare")});
   items.push({ic:"🏪",t:"Dukandar Dashboard",f:function(){window.open("dukandar.html","_blank")}});
   items.push({ic:"🚪",t:"Logout",red:1,f:call("appLogout")});
   sheet(items);
  };
 }
 function tidy(box,inline){
  if(!box||!box.querySelector(".rp-av.rp-own"))return;
  [].forEach.call(box.querySelectorAll(".rp-btns button"),function(b){
   var oc=b.getAttribute("onclick")||"";
   if(/rpPhotoPick|reelOpenUp|storyOpenUp|appLogout/.test(oc)){b.style.display="none";return}
   if(b.dataset.pu)return;
   if(/rpEditBio/.test(oc)){b.dataset.pu="1";b.classList.add("pu-gold");b.textContent="Edit Profile"}
   else if(/rpShare/.test(oc)){b.dataset.pu="1";b.classList.add("pu-ic");b.innerHTML=SHARE;b.setAttribute("aria-label","Share")}
  });
  [].forEach.call(box.querySelectorAll(".rp-btns"),function(r){
   var any=[].some.call(r.querySelectorAll("button"),function(b){return b.style.display!=="none"});
   r.style.display=any?"":"none";
  });
  var del=box.querySelector('[onclick*="rpPhotoDel"]');
  if(del&&del.parentElement)del.parentElement.style.display="none";
  if(inline){
   var t=$("myTop");
   if(t&&!t.getAttribute("data-pu"))t.remove();   /* purani (dusri) patti ho to hata do */
   if(!$("myTop"))topbar(box);
  }
 }
 function hook(id,inline){
  var el=$(id);if(!el)return;
  var T,run=function(){tidy(el,inline)};
  new MutationObserver(function(){clearTimeout(T);T=setTimeout(run,0)}).observe(el,{childList:true,subtree:true});
  run();
 }
 hook("profBody",true);hook("rpBody",false);
})();
