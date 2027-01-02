/* ===== HANLI REEL - HASHTAGS (Instagram / TikTok / YouTube jaisa) =====
   - Caption ke #tag clickable ho jate hain (reels, home feed, bio, comments)
   - Tag dabao -> us tag ki saari reels (Top / Recent) + related tags
   - Search me Trending Hashtags, aur "#" likhne par tag suggestions
   - Reel upload me caption me "#" likhte hi suggestions
   Koi naya database field nahi chahiye: tags reels ke caption se hi nikalte hain. */
import {getApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getFirestore,collection,getDocs,query,orderBy,limit} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";
const db=getFirestore(getApp());
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=n=>{n=Number(n||0);return n>=1000000?(n/1000000).toFixed(1).replace(/\.0$/,"")+"M":n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"k":String(n)};
const ms=x=>{try{return x&&x.toMillis?x.toMillis():0}catch(e){return 0}};
const RE=/#([\p{L}\p{M}\p{N}_]{2,30})/gu,RT=/#[\p{L}\p{M}\p{N}_]{2,30}/u;
const REEL_BASE=location.origin+location.pathname;

/* ===== STYLE ===== */
{const st=document.createElement("style");st.textContent=`
.ht{font-weight:700;color:#0B7A3E;cursor:pointer}.reel-info .ht{color:#FFD86B}
#htPage{display:none;position:fixed;inset:0;z-index:10020;background:#fff;flex-direction:column;font-family:Arial,sans-serif;color:#1A1A1A}#htPage.on{display:flex}
.ht-top{display:flex;align-items:center;gap:10px;background:#0B3D2E;color:#fff;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 12px;border-bottom:2px solid #C9A227;flex-shrink:0}
.ht-top b{flex:1;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ht-top button{background:rgba(255,255,255,.15);color:#fff;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700}
#htBody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}
.ht-hero{display:flex;align-items:center;gap:14px;padding:18px 14px 10px}.ht-ic{width:74px;height:74px;border-radius:50%;background:linear-gradient(135deg,#0B3D2E,#C9A227);color:#fff;font-size:34px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.ht-hero h2{font-size:22px;word-break:break-word}.ht-hero p{font-size:13px;color:#6B7280;margin-top:3px}
.ht-tabs{display:flex;border-top:1px solid #eee;border-bottom:1px solid #eee;margin-top:8px}.ht-tabs button{flex:1;background:#fff;border-radius:0;padding:12px;color:#9CA3AF;font-weight:700;border-bottom:3px solid transparent}.ht-tabs button.on{color:#0B3D2E;border-bottom-color:#0B3D2E}
.ht-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding:2px}.ht-cell{position:relative;aspect-ratio:9/14;background:#000;overflow:hidden;cursor:pointer}.ht-cell img{width:100%;height:100%;object-fit:cover;display:block}
.ht-cell span{position:absolute;left:5px;bottom:4px;color:#fff;font-size:11px;font-weight:700;text-shadow:0 1px 2px #000}
.ht-chips{display:flex;flex-wrap:wrap;gap:8px;padding:6px 14px 10px}
.ht-chip{background:#F1F7F3;color:#0B3D2E;border:1px solid #CFE3DA;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:700}.ht-chip small{color:#6B7280;font-weight:500;margin-left:4px}
.ht-empty{text-align:center;color:#6B7280;padding:40px 20px;font-size:14px}.ht-empty button{margin-top:12px;background:#0B3D2E;color:#fff;padding:12px 20px;border-radius:12px;font-weight:700}
#htSug{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 6px}#htSug .ht-chip{padding:6px 12px;font-size:13px}#htSug .hint{font-size:12px;color:#6B7280;width:100%}
`;document.head.appendChild(st)}

/* ===== DATA: reels se tags nikalo ===== */
let RL=[],TAG={},at=0,busy=null;
const tagsOf=c=>{const m=String(c||"").match(RE)||[];return [...new Set(m.map(x=>x.slice(1).toLowerCase()))]};
const thumb=u=>{u=String(u||"");return u.includes("/video/upload/")?u.replace("/video/upload/","/video/upload/so_0,w_360,h_560,c_fill,q_auto,f_jpg/").replace(/\.[a-z0-9]+(\?.*)?$/i,".jpg"):""};
async function loadReels(force){
 if(!force&&RL.length&&Date.now()-at<90000)return RL;
 if(busy)return busy;
 busy=(async()=>{
  try{
   const rs=await Promise.all([getDocs(query(collection(db,"reels"),orderBy("createdAt","desc"),limit(300))),getDocs(collection(db,"reelControl")).catch(()=>({docs:[]}))]);
   const hid=new Set();rs[1].docs.forEach(d=>{if(d.data().hidden)hid.add(d.id)});
   RL=rs[0].docs.map(d=>({id:d.id,...d.data()})).filter(r=>!hid.has(r.id));at=Date.now();
   const now=Date.now();TAG={};
   RL.forEach(r=>{
    const w=(1+Math.log10(Number(r.views||0)+1))*Math.pow(0.5,Math.max(0,now-(ms(r.createdAt)||now))/(72*3600000));
    const ts=tagsOf(r.caption);
    ts.forEach(t=>{const o=TAG[t]||(TAG[t]={tag:t,reels:[],views:0,likes:0,score:0,rel:{}});o.reels.push(r);o.views+=Number(r.views||0);o.likes+=Number(r.likes||0);o.score+=w;ts.forEach(x=>{if(x!==t)o.rel[x]=(o.rel[x]||0)+1})});
   });
  }catch(e){}
  busy=null;return RL;
 })();
 return busy;
}
const trending=n=>Object.values(TAG).sort((a,b)=>b.score-a.score||b.reels.length-a.reels.length).slice(0,n);
const chip=t=>'<button class="ht-chip" data-t="'+esc(t.tag)+'">#'+esc(t.tag)+'<small>'+t.reels.length+'</small></button>';

/* ===== CAPTION ke #tag clickable ===== */
const CAP=".reel-info p,.hf-c,.rp-bio,.cmt-item p";
function linkify(el){
 if(el.dataset.ht)return;el.dataset.ht="1";
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];let n;
 while((n=w.nextNode()))nodes.push(n);
 nodes.forEach(t=>{
  const s=t.nodeValue;if(!RT.test(s))return;
  RE.lastIndex=0;const f=document.createDocumentFragment();let last=0,m;
  while((m=RE.exec(s))){
   if(m.index>last)f.appendChild(document.createTextNode(s.slice(last,m.index)));
   const sp=document.createElement("span");sp.className="ht";sp.dataset.t=m[1].toLowerCase();sp.textContent=m[0];f.appendChild(sp);
   last=m.index+m[0].length;
  }
  if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));
  t.parentNode.replaceChild(f,t);
 });
}
let scanT=null;
function scanAll(){clearTimeout(scanT);scanT=setTimeout(()=>{document.querySelectorAll(CAP).forEach(linkify)},60)}
new MutationObserver(scanAll).observe(document.body,{childList:true,subtree:true});
scanAll();
document.addEventListener("click",e=>{
 const t=e.target.closest&&e.target.closest(".ht");
 if(!t)return;
 e.preventDefault();e.stopPropagation();openTag(t.dataset.t);
},true);

/* ===== HASHTAG PAGE ===== */
{const d=document.createElement("div");
 d.innerHTML='<div id="htPage"><div class="ht-top"><button id="htBack">←</button><b id="htTitle">#</b><button id="htShare">↗ Share</button></div><div id="htBody"></div></div>';
 document.body.appendChild(d.firstChild);}
let curTag="",curSort="top";
function openPage(){
 const p=$("htPage");if(p.classList.contains("on"))return;
 p.classList.add("on");document.body.style.overflow="hidden";
 document.querySelectorAll("video").forEach(v=>{try{v.pause()}catch(e){}});
 try{history.pushState({ht:1},"")}catch(e){}
}
function closePage(){$("htPage").classList.remove("on");document.body.style.overflow=""}
window.addEventListener("popstate",()=>{if($("htPage").classList.contains("on"))closePage()});
$("htBack").onclick=closePage;
$("htShare").onclick=async()=>{
 if(!curTag)return;const l=REEL_BASE+"?tag="+encodeURIComponent(curTag),t="#"+curTag+" - Hanli Reel par dekho\n"+l;
 try{if(navigator.share)await navigator.share({title:"#"+curTag,text:t});else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}catch(e){}
};
async function openTag(tag){
 tag=String(tag||"").toLowerCase().replace(/^#/,"");if(!tag)return;
 curTag=tag;curSort="top";openPage();
 $("htTitle").textContent="#"+tag;
 $("htBody").innerHTML='<p class="ht-empty">⏳ Load ho raha hai...</p>';
 await loadReels(false);
 if(curTag===tag)renderTag();
}
window.hzOpenTag=openTag;
const eng=r=>Number(r.views||0)+Number(r.likes||0)*3+Number(r.comments||0)*5+Number(r.shares||0)*8;
function renderTag(){
 const tag=curTag,o=TAG[tag];
 if(!o){
  $("htBody").innerHTML='<div class="ht-hero"><div class="ht-ic">#</div><div><h2>#'+esc(tag)+'</h2><p>Abhi koi reel nahi hai</p></div></div><div class="ht-empty">Is hashtag par abhi koi reel nahi hai.<br>Pehli reel tum daalo, caption me <b>#'+esc(tag)+'</b> likho.<br><button onclick="document.getElementById(\'htBack\').click();if(window.reelOpenUp)reelOpenUp()">➕ Reel Daalo</button></div>';
  return;
 }
 const list=o.reels.slice().sort(curSort==="top"?(a,b)=>eng(b)-eng(a):(a,b)=>ms(b.createdAt)-ms(a.createdAt));
 const rel=Object.keys(o.rel).sort((a,b)=>o.rel[b]-o.rel[a]).slice(0,8).map(x=>TAG[x]).filter(Boolean);
 $("htBody").innerHTML='<div class="ht-hero"><div class="ht-ic">#</div><div><h2>#'+esc(tag)+'</h2><p>'+o.reels.length+' reels • 👁️ '+num(o.views)+' views • ❤️ '+num(o.likes)+'</p></div></div>'
 +(rel.length?'<div class="ht-chips">'+rel.map(chip).join("")+'</div>':"")
 +'<div class="ht-tabs"><button class="'+(curSort==="top"?"on":"")+'" data-s="top">🔥 Top</button><button class="'+(curSort==="new"?"on":"")+'" data-s="new">🆕 Recent</button></div>'
 +'<div class="ht-grid">'+list.map(r=>{const th=thumb(r.videoUrl);return '<div class="ht-cell" data-id="'+esc(r.id)+'">'+(th?'<img loading="lazy" src="'+esc(th)+'" alt="" onerror="this.style.display=\'none\'">':'')+'<span>▶ '+num(r.views)+'</span></div>'}).join("")+'</div>';
}
$("htBody").addEventListener("click",e=>{
 const c=e.target.closest(".ht-cell");
 if(c){closePage();if(window.goToReel)window.goToReel(c.dataset.id);return}
 const ch=e.target.closest(".ht-chip");
 if(ch){openTag(ch.dataset.t);return}
 const b=e.target.closest(".ht-tabs button");
 if(b){curSort=b.dataset.s;renderTag()}
});

/* ===== SEARCH TAB: Trending + "#" suggestions ===== */
{const sb=document.querySelector("#pgSearch .sbar");
 if(sb){
  const tr=document.createElement("div");tr.id="htTrend";sb.insertAdjacentElement("afterend",tr);
  tr.addEventListener("click",e=>{const ch=e.target.closest(".ht-chip");if(ch)openTag(ch.dataset.t)});
  const render=async()=>{
   const qi=$("qIn"),q=((qi&&qi.value)||"").trim();
   if(q&&!q.startsWith("#")){tr.innerHTML="";return}
   await loadReels(false);
   let list,title;
   if(q.startsWith("#")){const p=q.slice(1).toLowerCase();list=Object.values(TAG).filter(t=>t.tag.startsWith(p)).sort((a,b)=>b.reels.length-a.reels.length).slice(0,12);title="# Hashtags"}
   else{list=trending(12);title="🔥 Trending Hashtags"}
   tr.innerHTML=list.length?'<h3 class="sec">'+title+'</h3><div class="ht-chips">'+list.map(chip).join("")+'</div>':"";
  };
  const qi=$("qIn");if(qi)qi.addEventListener("input",render);
  const pg=$("pgSearch");
  new MutationObserver(()=>{if(pg.classList.contains("active"))render()}).observe(pg,{attributes:true,attributeFilter:["class"]});
  if(pg.classList.contains("active"))render();
 }}

/* ===== REEL UPLOAD: caption me "#" likhte hi suggestions ===== */
{const cap=$("reelCap");
 if(cap){
  const box=document.createElement("div");box.id="htSug";box.innerHTML='<span class="hint">💡 Caption me # lagao, jaise #fashion #meerut</span>';
  cap.insertAdjacentElement("afterend",box);
  const HINT='<span class="hint">💡 Caption me # lagao, jaise #fashion #meerut</span>';
  cap.addEventListener("input",async()=>{
   const m=cap.value.match(/#([\p{L}\p{M}\p{N}_]*)$/u);
   if(!m){box.innerHTML=HINT;return}
   await loadReels(false);
   const p=m[1].toLowerCase();
   const list=(p?Object.values(TAG).filter(t=>t.tag.startsWith(p)&&t.tag!==p):trending(8)).sort((a,b)=>b.reels.length-a.reels.length).slice(0,8);
   box.innerHTML=list.length?list.map(t=>'<button type="button" class="ht-chip" data-t="'+esc(t.tag)+'">#'+esc(t.tag)+'</button>').join(""):HINT;
  });
  box.addEventListener("click",e=>{
   const ch=e.target.closest(".ht-chip");if(!ch)return;
   cap.value=cap.value.replace(/#([\p{L}\p{M}\p{N}_]*)$/u,"#"+ch.dataset.t+" ");
   cap.focus();box.innerHTML=HINT;
  });
 }}

/* ===== LINK: ?tag=xyz ===== */
{const t=new URLSearchParams(location.search).get("tag");if(t)setTimeout(()=>openTag(t),900)}
setTimeout(()=>loadReels(false),8000);
