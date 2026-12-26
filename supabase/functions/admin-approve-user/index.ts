import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
 try{
  const auth=req.headers.get("Authorization");if(!auth)return json({error:"Oturum doğrulanamadı."},401);
  const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
  const {data:{user},error:userErr}=await userClient.auth.getUser();
  if(userErr||!user)return json({error:"Geçersiz oturum."},401);
  const admin=createClient(url,service);
  const {data:me}=await admin.from("profiles").select("role").eq("id",user.id).single();
  if(me?.role!=="admin")return json({error:"Yönetici yetkisi gerekir."},403);
  const {user_id}=await req.json();if(typeof user_id!=="string")return json({error:"Kullanıcı seçilmedi."},400);
  const {error}=await admin.from("profiles").update({approval_status:"approved"}).eq("id",user_id).eq("approval_status","pending");
  if(error)return json({error:error.message},500);
  return json({success:true});
 }catch(e){return json({error:e instanceof Error?e.message:"Beklenmeyen sunucu hatası."},500);}
});