// Konfigurasi Supabase untuk CUAN.
// Kunci "publishable" memang publik; data diamankan oleh aturan RLS di supabase.sql.
window.TUANG_CONFIG = {
  url: "https://jpfqjddouqwpxvzzqjml.supabase.co",
  google: false,   // ubah ke true setelah Google diaktifkan di Supabase
  emailReset: false,   // ubah ke true setelah SMTP dipasang di Supabase
  anonKey: "sb_publishable_yd9aEZ4fv3BJkvNBobWZgA_lpqdNVAb"
};
