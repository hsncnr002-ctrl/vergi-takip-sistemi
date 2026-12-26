import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async (req) => {
 if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
 try {
  const body=await req.json();
  const username=String(body.username??"").trim().toLowerCase();
  const password=String(body.password??"");
  if(!/^[a-z0-9._-]{3,30}$/.test(username)) return json({error:"Kullanıcı adı 3-30 karakter olmalı."},400);
  if(password.length<6) return json({error:"Şifre en az 6 karakter olmalı."},400);
  const url=Deno.env.get("SUPABASE_URL")!, key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin=createClient(url,key);
  const email=username+"@users.vergitakip.invalid";
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{username}});
  if(error) return json({error:error.message.includes("already")?"Bu kullanıcı adı zaten alınmış.":error.message},400);
  const {error:profileError}=await admin.from("profiles").upsert({id:data.user.id,username,role:"user",approval_status:"pending"},{onConflict:"id"});
  if(profileError){await admin.auth.admin.deleteUser(data.user.id);return json({error:profileError.message},500);}
  return json({success:true});
 } catch(e){return json({error:e instanceof Error?e.message:"Beklenmeyen sunucu hatası."},500);}
});