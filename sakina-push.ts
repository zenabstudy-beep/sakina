import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k)!;

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== env("CRON_SECRET")) return new Response("no", { status: 401 });
  webpush.setVapidDetails("https://zenabstudy-beep.github.io/sakina/", env("VAPID_PUBLIC"), env("VAPID_PRIVATE"));
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
  const { data: subs, error } = await db.from("sakina_push").select("*");
  if (error) return new Response(error.message, { status: 500 });
  let count = 0;

  for (const s of subs) {
    const { data: row } = await db.from("sakina_data").select("data").eq("user_id", s.user_id).maybeSingle();
    if (!row) continue;
    const d = row.data;
    const now = new Date();
    const day = now.toLocaleDateString("en-CA", { timeZone: s.tz });
    const [h, m] = now.toLocaleTimeString("en-GB", { timeZone: s.tz }).split(":").map(Number);
    // due now, or up to 5 minutes ago
    const due = (t: string) => {
      const [a, b] = t.split(":").map(Number);
      const late = h * 60 + m - (a * 60 + b);
      return late >= 0 && late < 5;
    };
    const list: { id: string; title: string; body: string }[] = [];
    for (const r of d.rem ?? []) {
      if (r.on && r.t && due(r.t)) list.push({ id: "r" + r.t + r.x, title: "⏰ سكينة", body: r.x });
    }
    if (d.nag?.on && d.nag.t && due(d.nag.t)) {
      const left = [...(d.top ?? []), ...(d.tasks ?? [])].filter((x) => !x[1]).map((x) => x[0]);
      if (left.length) list.push({ id: "nag", title: `لديكِ ${left.length} مهام لم تُنجز`, body: left.slice(0, 4).join("، ") });
    }
    for (const n of list) {
      if (s.sent[n.id] === day) continue;
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title: n.title, body: n.body, tag: n.id }));
        s.sent[n.id] = day;
        count++;
      } catch (e) {
        if ([404, 410].includes((e as { statusCode: number }).statusCode)) {
          await db.from("sakina_push").delete().eq("endpoint", s.endpoint);
          break;
        }
        console.error(e);
      }
    }
    await db.from("sakina_push").update({ sent: s.sent }).eq("endpoint", s.endpoint);
  }
  return Response.json({ sent: count });
});
