# Vergi Takip Sistemi

## Önemli
Bu uygulama GİB veya başka bir kamu kurumundan borç sorgulamaz. Tutarlar yönetici tarafından girilen bilgilendirme kayıtlarıdır.

## Proje bilgileri
- Supabase URL: `https://lqyhtxiitawkflouqlpz.supabase.co`
- Tarayıcı anahtarı: `index.html` içinde ayarlanmıştır.
- `sb_secret_...` veya `service_role` anahtarını asla `index.html` içine koymayın.

## Mevcut kurulum durumu
Kullanıcı tarafından Supabase SQL Editor'de veritabanı şeması çalıştırılmış ve `admin` adlı ilk hesap oluşturulup `profiles.role='admin'` yapılmıştır.

## Yönetici kullanıcı oluşturma fonksiyonunu yayınlama
1. Supabase Dashboard > Edge Functions > Deploy a new function.
2. Function name: `admin-create-user`
3. `supabase/functions/admin-create-user/index.ts` içeriğini fonksiyon koduna yapıştırın.
4. Deploy edin.
5. Supabase projesinin Edge Function ortamında varsayılan `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` değişkenleri mevcut olmalıdır. Service role anahtarını sadece sunucu tarafında kullanın.

## Siteyi yayınlama
`index.html` dosyasını GitHub deposuna yükleyip Vercel ile bu depoyu yayınlayın. Vercel proje adı uygun ve boşsa `vergi-takip-sistemi` olarak seçilebilir. Yayın sonrası adres `https://vergi-takip-sistemi.vercel.app` olabilir; alan adı kullanılabilirliği Vercel'de kontrol edilir.

## Giriş
Kullanıcı adı `admin` olan ilk yönetici, Supabase Auth'ta oluşturduğunuz şifreyle giriş yapar. Diğer kullanıcılar yönetici panelinden oluşturulur.
