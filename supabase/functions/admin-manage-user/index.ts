import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    if (req.method !== "POST") return json({ error: "Yalnızca POST desteklenir." }, 405);
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Oturum doğrulanamadı." }, 401);

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json({ error: "Geçersiz oturum." }, 401);

    const adminClient = createClient(url, serviceKey);
    const { data: adminProfile, error: adminError } = await adminClient
      .from("profiles").select("role").eq("id", user.id).single();
    if (adminError || adminProfile?.role !== "admin") return json({ error: "Bu işlem için yönetici yetkisi gerekir." }, 403);

    const body = await req.json();
    const userId = String(body.user_id ?? "");
    const action = String(body.action ?? "");
    if (!userId || !["activate", "deactivate", "delete"].includes(action)) {
      return json({ error: "Kullanıcı veya işlem bilgisi geçersiz." }, 400);
    }
    if (userId === user.id) return json({ error: "Yönetici kendi hesabında bu işlemi yapamaz." }, 400);

    const { data: target, error: targetError } = await adminClient
      .from("profiles").select("id,role").eq("id", userId).single();
    if (targetError || !target) return json({ error: "Kullanıcı bulunamadı." }, 404);
    if (target.role === "admin") return json({ error: "Yönetici hesapları bu ekrandan değiştirilemez." }, 403);

    const account_status = action === "activate" ? "active" : action === "deactivate" ? "inactive" : "deleted";
    const { error: updateError } = await adminClient.from("profiles")
      .update({ account_status }).eq("id", userId);
    if (updateError) return json({ error: updateError.message }, 500);

    // Vergi kayıtları ve dekontlar özellikle silinmez; yönetici daha sonra manuel silebilir.
    return json({ success: true, account_status, related_records_preserved: true });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Beklenmeyen sunucu hatası." }, 500);
  }
});
