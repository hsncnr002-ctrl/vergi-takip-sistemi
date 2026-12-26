import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
 try{
  const auth=req.headers.get("Authorization");if(!auth)return json({error:"Oturum doğrulanamadı."},401);
  const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const uc=createClient(url,anon,{global:{headers:{Authorization:auth}}});const {data:{user}}=await uc.auth.getUser();if(!user)return json({error:"Geçersiz oturum."},401);
  const admin=createClient(url,service);const {data:me}=await admin.from("profiles").select("role").eq("id",user.id).single();if(me?.role!=="admin")return json({error:"Yönetici yetkisi gerekir."},403);
  const body=await req.json(),username=String(body.username??"").trim().toLowerCase(),password=String(body.password??"");
  if(!/^[a-z0-9._-]{3,30}$/.test(username))return json({error:"Kullanıcı adı 3-30 karakter olmalı."},400);
  if(password.length<6)return json({error:"Şifre en az 6 karakter olmalı."},400);
  const {data,error}=await admin.auth.admin.createUser({email:username+"@users.vergitakip.invalid",password,email_confirm:true,user_metadata:{username}});
  if(error)return json({error:error.message},400);
  const {error:pe}=await admin.from("profiles").upsert({id:data.user.id,username,role:"user",approval_status:"approved"},{onConflict:"id"});
  if(pe){await admin.auth.admin.deleteUser(data.user.id);return json({error:pe.message},500);}
  return json({success:true,username});
 }catch(e){return json({error:e instanceof Error?e.message:"Beklenmeyen sunucu hatası."},500);}
});