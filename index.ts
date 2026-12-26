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
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Oturum doğrulanamadı." }, 401);

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json({ error: "Geçersiz oturum." }, 401);

    const adminClient = createClient(url, serviceKey);
    const { data: profile, error: profileError } = await adminClient
      .from("profiles").select("role").eq("id", user.id).single();
    if (profileError || profile?.role !== "admin") return json({ error: "Bu işlem için yönetici yetkisi gerekir." }, 403);

    const body = await req.json();
    const username = String(body.username ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) return json({ error: "Kullanıcı adı 3-30 karakter olmalı; harf, rakam, nokta, tire ve alt çizgi kullanılabilir." }, 400);
    if (password.length < 6) return json({ error: "Şifre en az 6 karakter olmalı." }, 400);

    const email = `${username}@users.vergitakip.invalid`;
    const { data, error } = await adminClient.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { username }
    });
    if (error) return json({ error: error.message }, 400);

    const { error: insertError } = await adminClient.from("profiles").upsert({
      id: data.user.id, username, role: "user"
    }, { onConflict: "id" });
    if (insertError) {
      await adminClient.auth.admin.deleteUser(data.user.id);
      return json({ error: insertError.message }, 500);
    }
    return json({ success: true, username });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Beklenmeyen sunucu hatası." }, 500);
  }
});
