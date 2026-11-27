// Chỉ dùng Publishable key (sb_publishable_...) của dự án Supabase.
window.SMARTLIB = { url: 'https://kichvtuywffiikycnkiw.supabase.co', publishableKey: 'sb_publishable_Ggou6lN637xonjvTnJDfuA_p-_XMfQR' };
window.openSmartLibAuth = (options) => {
  const { url, publishableKey } = window.SMARTLIB;
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ||
      !publishableKey.startsWith('sb_publishable_') || !window.supabase) return null;
  return window.supabase.createClient(url, publishableKey, options);
};
