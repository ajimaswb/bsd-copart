// Vercel Cron: kirim satu permintaan kecil ke Supabase setiap hari
// supaya project paket gratis tidak di-pause karena tidak aktif 7 hari.
// Memakai anon key publik yang sama dengan web/config.js; tidak membaca atau mengubah data.
const SUPABASE_URL = "https://rmrowigqnrkyujcvoyzi.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJtcm93aWdxbnJreXVqY3ZveXppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzMDA4MjIsImV4cCI6MjEwOTg3NjgyMn0.JA0sxAoQEYAfUdmlUnsIxzBejpScCATZ_BDpRhL1QIs";

export default async function handler(req, res) {
  const headers = { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY };
  const started = Date.now();
  const out = { at: new Date().toISOString() };
  try {
    // Panggil fungsi keepalive(): mencatat waktu ping di tabel heartbeat (aktivitas database nyata).
    const r = await fetch(SUPABASE_URL + "/rest/v1/rpc/keepalive", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: "{}",
    });
    out.database = r.status;
    if (r.ok) out.lastPing = await r.json();
    const a = await fetch(SUPABASE_URL + "/auth/v1/health", { headers });
    out.auth = a.status;
  } catch (e) {
    out.error = String((e && e.message) || e);
  }
  out.ms = Date.now() - started;
  res.setHeader("Cache-Control", "no-store");
  res.status(out.error || out.database !== 200 ? 502 : 200).json(out);
}
