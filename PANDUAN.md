# CUAN dengan login email + Google (Supabase)

Isi folder: `index.html` (aplikasi), `config.js` (isi URL dan kunci Supabase), `supabase.sql` (tabel + aturan keamanan).

## 1. Buat project Supabase (gratis)
1. Daftar di supabase.com, klik **New project**, tunggu selesai.
2. Buka **SQL Editor**, tempel isi `supabase.sql`, klik **Run**.
3. Buka **Project Settings > API**. Salin **Project URL** dan kunci **anon / publishable**, lalu tempel ke `config.js`.
   Kunci anon memang publik. Data tiap pengguna diamankan oleh aturan RLS di SQL tadi, jangan pernah memakai kunci `service_role` di sini.

## 2. Hosting (Cloudflare Workers, gratis)
- Alamat aktif: https://cuan.sahammahasiswa-id.workers.dev
- Cloudflare > Workers & Pages > Create application > From Git repository > Connect GitHub, pilih repo ini.
- Project name `cuan`, Build command kosong, Deploy command `npx wrangler deploy`, Cloudflare Access mati.
- Setiap push ke `main` otomatis tayang. Pengaturan ada di `wrangler.jsonc`, berkas yang tidak ikut tayang ada di `.assetsignore`.
- Alamat lama di GitHub Pages dialihkan ke alamat baru.

## 3. Atur alamat di Supabase
**Authentication > URL Configuration**: isi **Site URL** dengan alamat situs, dan tambahkan alamat yang sama di **Redirect URLs**.
Tanpa ini, tautan konfirmasi email, reset password, dan Google akan salah arah.

## 4. Login Google (opsional)
1. Google Cloud Console > APIs & Services > Credentials > **OAuth client ID** (Web application).
2. Authorized redirect URI: `https://<PROJECT-ID>.supabase.co/auth/v1/callback`.
3. Salin Client ID dan Secret ke Supabase **Authentication > Providers > Google**, aktifkan.

## 5. Email
- Di project CUAN, **Confirm email** dimatikan (Authentication > Sign In / Providers), jadi pendaftar langsung masuk. Reset password lewat email belum jalan karena SMTP belum dipasang. Setelah SMTP dipasang, aktifkan lagi Confirm email dan ubah `emailReset` di `config.js` menjadi `true`.

### Pengguna lupa password (khusus admin)

1. Pastikan dulu yang meminta memang pemilik akun, misalnya lewat nomor atau kontak yang sudah dikenal.
2. Buka Supabase > **SQL Editor**, jalankan (ganti email dan password sementara):

```sql
update auth.users
set encrypted_password = extensions.crypt('PasswordSementara123', extensions.gen_salt('bf'))
where email = 'email-pengguna@contoh.com';
```

3. Kirim password sementara itu secara pribadi, dan minta pengguna segera menggantinya lewat **Lainnya > Ganti password**.
- Email bawaan Supabase hanya untuk uji coba: 2 email per jam dan hanya ke anggota tim project. Sebelum dipakai umum, pasang SMTP sendiri di **Authentication > SMTP**.

## Cara kerja
- Daftar atau masuk lewat email+password atau Google. Sesi disimpan dan diperbarui otomatis, jadi pengguna tidak perlu login ulang.
- Data (transaksi, akun, kategori, jadwal, bookmark, anggaran) disimpan di tabel `tuang_docs`, terpisah per pengguna.
- Perubahan disimpan otomatis dan data dimuat ulang tiap 20 detik, jadi dua perangkat saling sinkron.
- Kode sandi (PIN) hanya tersimpan di perangkat, tidak dikirim ke server.
- Kalau `config.js` belum diisi, aplikasi berjalan dalam mode lokal tanpa login.
- Tanpa internet, aplikasi tetap bisa dibuka dan dipakai mencatat (selama sudah pernah masuk). Perubahan dikirim dan digabung otomatis saat tersambung.
