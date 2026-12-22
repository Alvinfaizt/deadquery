/* Konfigurasi publik Supabase DeadQuery.
   Publishable key memang dirancang untuk publik; data tetap dilindungi
   Row Level Security di supabase/schema.sql. Jangan pernah menaruh
   secret key (sb_secret_...), service_role key di file ini,
   atau kata sandi database. */
window.DEADQUERY_SUPABASE = {
  url: 'https://adyedjftuxvxfgabrobr.supabase.co',
  publishableKey: 'sb_publishable_fIqbaEXQ1p29sQM4MJlmHw_2pZIEyUt'
};
