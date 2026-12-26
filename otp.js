/* Hanli Reel: Email OTP login */
const OTP_URL="https://script.google.com/macros/s/AKfycbyIXmLsdcIRU8Mg66oYRR87IyzfGaFUSu54gawosT79tas8h4DtPGIvm4qHnj7Epbg/exec";
const KEY="hanliEmailOk";
const original=window.appLogin;
let busy=false;

const val=id=>(document.getElementById(id)?.value||"").trim();
const done=m=>{try{return localStorage.getItem(KEY)===m}catch(e){return false}};

async function api(data){
  const r=await fetch(OTP_URL,{method:"POST",body:JSON.stringify(data)});
  return r.json();
}

function status(text){
  const b=document.getElementById("lgBtn");
  if(b){b.textContent=text;b.disabled=text!=="✅ Login Karo"}
}

/* 6 khano wala OTP box. Cancel par null */
function askCode(email,error){
  return new Promise(resolve=>{
    const w=document.createElement("div");
    w.style.cssText="position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.85);display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px";
    w.innerHTML='<div style="background:#fff;color:#111;border-radius:18px;padding:22px 16px;width:100%;max-width:340px;text-align:center;font-family:system-ui">'
      +'<b style="font-size:20px">OTP daalo</b><p class="m" style="font-size:14px;color:#555;margin:8px 0"></p><p class="e" style="color:#d00;font-size:14px;margin:6px 0"></p>'
      +'<div style="position:relative;margin:14px 0"><div class="bx" style="display:flex;gap:6px;justify-content:center"></div>'
      +'<input inputmode="numeric" autocomplete="one-time-code" aria-label="6 ank ka OTP" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px"></div>'
      +'<button class="ok" style="width:100%;padding:13px;border:0;border-radius:10px;background:#0095f6;color:#fff;font-size:16px;font-weight:700">Verify</button>'
      +'<button class="no" style="margin-top:8px;border:0;background:none;color:#666;font-size:15px;padding:8px">Cancel</button></div>';
    const q=s=>w.querySelector(s),inp=q("input"),ok=q(".ok");
    q(".m").textContent=email+" par 6 ank ka OTP bheja hai. Inbox me na mile to Spam folder dekho.";
    q(".e").textContent=error||"";
    const draw=()=>{
      const v=inp.value;
      q(".bx").innerHTML=[0,1,2,3,4,5].map(i=>'<span style="width:40px;height:50px;line-height:50px;border-radius:8px;font-size:24px;font-weight:700;border:2px solid '+(i===v.length?"#0095f6":"#ccc")+'">'+(v[i]||"")+'</span>').join("");
      ok.disabled=v.length!==6;ok.style.opacity=ok.disabled?".5":"1";
    };
    const close=x=>{w.remove();resolve(x)};
    inp.oninput=()=>{inp.value=inp.value.replace(/\D/g,"").slice(0,6);draw()};
    inp.onkeydown=e=>{if(e.key==="Enter"&&!ok.disabled)close(inp.value)};
    ok.onclick=()=>close(inp.value);
    q(".no").onclick=()=>close(null);
    document.body.appendChild(w);draw();inp.focus();
  });
}

async function verify(email){
  status("⏳ OTP bhej rahe hain...");
  const sent=await api({action:"send",email:email});
  /* 1 minute wala message aaye to pichla OTP hi daal sakte hain */
  if(!sent.ok){
    alert(sent.msg);
    if(!/1 minute/.test(sent.msg))return false;
  }
  let error="";
  for(;;){
    const code=await askCode(email,error);
    if(code===null)return false;
    status("⏳ Check ho raha hai...");
    const res=await api({action:"check",email:email,code:code});
    if(res.ok){try{localStorage.setItem(KEY,email)}catch(e){}return true}
    if(res.expired){alert(res.msg);return false}
    error=res.msg;
  }
}

if(typeof original==="function"){
  window.appLogin=async function(...args){
    const email=val("lgEmail").toLowerCase(),phone=val("lgPhone");
    /* form adhura ho to purana function hi message dikhayega */
    if(val("lgName").length<2||!/^[0-9]{10}$/.test(phone)||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)||done(email))
      return original.apply(this,args);
    if(busy)return;
    busy=true;
    let ok=false;
    try{ok=await verify(email)}
    catch(e){alert("OTP nahi ho paya. Internet check karke dobara try karo.")}
    status("✅ Login Karo");
    busy=false;
    if(ok)return original.apply(this,args);
  };
}
