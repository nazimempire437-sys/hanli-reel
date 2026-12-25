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

async function verify(email){
  status("⏳ OTP bhej rahe hain...");
  const sent=await api({action:"send",email:email});
  /* 1 minute wala message aaye to pichla OTP hi daal sakte hain */
  if(!sent.ok){
    alert(sent.msg);
    if(!/1 minute/.test(sent.msg))return false;
  }
  for(;;){
    const code=prompt(email+" par OTP bheja hai (Spam folder bhi dekho).\n6 ank ka OTP daalo:");
    if(code===null)return false;
    status("⏳ Check ho raha hai...");
    const res=await api({action:"check",email:email,code:code.trim()});
    if(res.ok){try{localStorage.setItem(KEY,email)}catch(e){}return true}
    alert(res.msg);
    if(res.expired)return false;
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
