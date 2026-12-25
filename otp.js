/* Hanli OTP login: Hanli Reel aur Hanli Bazaar dono ke liye */
import {initializeApp} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {getAuth,setPersistence,inMemoryPersistence,RecaptchaVerifier,signInWithPhoneNumber,signOut} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";

/* alag app instance: seller login aur customer orders wala session nahi chhedta */
const app=initializeApp({apiKey:"AIzaSyCmYTa25MrWmPVkWf4IgVJ7C7gvjjjZ5xQ",authDomain:"hanli-bazaar-371f5.firebaseapp.com",projectId:"hanli-bazaar-371f5",appId:"1:214125118916:web:aafd9a50e58db92154d091"},"hanli-otp");
const auth=getAuth(app);
auth.languageCode="hi";
const KEY="hanliOtpOk";
let busy=false,verifier=null;
const done=p=>{try{return localStorage.getItem(KEY)===p}catch(e){return false}};

function freshVerifier(){
  if(verifier){try{verifier.clear()}catch(e){}}
  let box=document.getElementById("otpCaptcha");
  if(box)box.remove();
  box=document.createElement("div");box.id="otpCaptcha";document.body.appendChild(box);
  verifier=new RecaptchaVerifier(auth,box,{size:"invisible"});
  return verifier;
}

async function verify(phone){
  await setPersistence(auth,inMemoryPersistence);
  const sent=await signInWithPhoneNumber(auth,"+91"+phone,freshVerifier());
  for(let i=0;i<3;i++){
    const code=prompt("+91 "+phone+" par SMS aaya hai.\n6 ank ka OTP daalo:");
    if(code===null)return false;
    try{
      await sent.confirm(code.trim());
      try{localStorage.setItem(KEY,phone)}catch(e){}
      await signOut(auth).catch(()=>{});
      return true;
    }catch(e){
      if(e.code!=="auth/invalid-verification-code")throw e;
      alert("Galat OTP. Dobara daalo.");
    }
  }
  return false;
}

/* purane login function ke aage OTP laga do */
function guard(fnName,phoneId,needIds){
  const original=window[fnName];
  if(typeof original!=="function")return;
  window[fnName]=async function(...args){
    const val=id=>(document.getElementById(id)?.value||"").trim();
    const phone=val(phoneId);
    /* form adhura ho to purana function hi message dikhayega, SMS kharch nahi hoga */
    if(!/^[0-9]{10}$/.test(phone)||needIds.some(id=>!val(id))||done(phone))return original.apply(this,args);
    if(busy)return;
    busy=true;
    try{
      if(await verify(phone))return await original.apply(this,args);
    }catch(e){
      alert("OTP nahi ho paya: "+(e.code||e.message));
    }finally{busy=false}
  };
}

guard("appLogin","lgPhone",["lgName","lgEmail"]);                          /* Hanli Reel */
guard("custLoginSave","cpPhone",["cpName","cpAddr","cpZone"]);             /* Bazaar login */
guard("saveAddressAndGoConfirm","custPhoneInput",["custNameInput","custAddrInput","custZoneInput"]); /* Bazaar order */
