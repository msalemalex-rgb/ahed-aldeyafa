// مساعد Upstash Redis عبر REST API (بدون مكتبات)
const crypto = require("crypto");
const URL = process.env.KV_REST_API_URL;
const TOKEN = process.env.KV_REST_API_TOKEN;

async function rawPost(path, body) {
  const r = await fetch(path ? URL.replace(/\/+$/, "") + path : URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

// رقم يزيد مع كل كتابة على الطلبات أو الحجوزات، من أي ملف كانت: لوحة الأدمن
// تسأل عنه وحده كل ٦ ثوانٍ بدل قراءة القائمة كلها. ولو فاتت زيادةٌ لأي سبب
// فاللوحة تراجع القائمة نفسها كل دقيقة (listIfChanged).
// واللوحة تقرأ الرقم من المخزن مباشرة عبر ‎/rev/<المعرّف>‎ (vercel.json) دون تشغيل
// دالة. المعرّف مشتقّ من مفتاح المخزن فلا يُخمَّن، ولا يصل إلا للأدمن مع قائمته.
const REV_ID = crypto.createHmac("sha256", TOKEN || "").update("rev:orders").digest("hex").slice(0, 32);
const REV_KEY = "rev:orders:" + REV_ID;
const READS = new Set(["GET", "MGET", "LRANGE", "LLEN", "EXISTS", "TTL"]);
const touchesList = (c) => !READS.has(String(c[0]).toUpperCase()) && /^(order:|rsv:|orders$|reservations$)/.test(String(c[1] || ""));

async function cmd(args) {
  if (touchesList(args)) {
    const j = await rawPost("/pipeline", [args, ["INCR", REV_KEY]]);
    if (!Array.isArray(j)) throw new Error((j && j.error) || "pipeline_failed");
    if (j[0] && j[0].error) throw new Error(j[0].error);
    return j[0] ? j[0].result : null;
  }
  const j = await rawPost("", args);
  if (j.error) throw new Error(j.error);
  return j.result;
}

// تنفيذ عدة أوامر في طلب واحد (Upstash pipeline) — يوفّر رحلات شبكة متتالية
async function pipe(cmds) {
  if (!cmds || !cmds.length) return [];
  if (cmds.length === 1) return [await cmd(cmds[0])];
  const bump = cmds.some(touchesList);
  const j = await rawPost("/pipeline", bump ? [...cmds, ["INCR", REV_KEY]] : cmds);
  if (!Array.isArray(j)) throw new Error((j && j.error) || "pipeline_failed");
  if (bump) j.pop();
  return j.map((x) => (x && x.error ? null : x ? x.result : null));
}

const newId = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// تاريخ الكويت (UTC+3) بصيغة YYYYMMDD
function kwDateStr() {
  const d = new Date(Date.now() + 3 * 3600 * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

// ===== الطلبات =====
// presetId: يسمح للمُنادي بمعرفة رقم الطلب قبل الكتابة (لتشغيل عمليات أخرى بالتوازي)
async function addOrder(o, presetId) {
  const id = presetId || newId("ORD");
  // رقم طلب ودّي متسلسل يومياً: Inv-YYYYMMDD-001
  const ds = kwDateStr();
  let seq = 1;
  try {
    // رحلة واحدة بدل رحلتين
    const r = await pipe([["INCR", "seq:" + ds], ["EXPIRE", "seq:" + ds, "259200"]]);
    if (r && r[0]) seq = r[0];
  } catch (_) {}
  const no = `Inv-${ds}-${String(seq).padStart(3, "0")}`;
  const order = { id, no, createdAt: new Date().toISOString(), status: "new", ...o };
  // رحلة واحدة بدل ثلاث
  await pipe([
    ["SET", "order:" + id, JSON.stringify(order)],
    ["LPUSH", "orders", id],
    ["LTRIM", "orders", "0", "999"],
  ]);
  return order;
}
async function listOrders(limit) {
  const ids = await cmd(["LRANGE", "orders", "0", String((limit || 200) - 1)]);
  if (!ids || !ids.length) return [];
  const vals = await cmd(["MGET", ...ids.map((i) => "order:" + i)]);
  return (vals || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}
// القائمة مع رقم آخر كتابة (r) وبصمة محتواها (v). لوحة الأدمن تسأل كل ٦ ثوانٍ
// والقائمة نادراً ما تتغيّر، فإن لم يتغيّر شيء نردّ «لم يتغيّر» بدل إعادة إرسالها.
// - r وحده يكفي في أغلب النداءات: قراءة رقم واحد.
// - full: مراجعة كاملة ببصمة البيانات نفسها — تطلبها اللوحة مرة كل دقيقة، فلا
//   يفوت تعديل ولو كُتب من خارج هذا الملف.
// الرقم يُقرأ قبل القائمة: كتابةٌ تقع بينهما تُعيد القراءة في النداء التالي.
async function listIfChanged(listKey, prefix, limit, known) {
  const k = known || {};
  const rev = String((await cmd(["GET", REV_KEY])) || "0");
  if (k.v && k.r === rev && !k.full) return { same: true, v: k.v, r: rev };
  const ids = (await cmd(["LRANGE", listKey, "0", String(limit - 1)])) || [];
  const vals = ids.length ? (await cmd(["MGET", ...ids.map((i) => prefix + i)])) || [] : [];
  const h = crypto.createHash("sha1").update(limit + "\n");
  for (const s of vals) h.update(s == null ? "\0" : s).update("\n");
  const v = h.digest("hex");
  if (k.v === v) return { same: true, v, r: rev };
  return { v, r: rev, rows: vals.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean) };
}
async function setOrderStatus(id, status) {
  const s = await cmd(["GET", "order:" + id]);
  if (!s) return null;
  const o = JSON.parse(s); o.status = status;
  await cmd(["SET", "order:" + id, JSON.stringify(o)]);
  return o;
}

// ===== الحجوزات =====
async function addReservation(o) {
  const id = newId("RSV");
  const r = { id, createdAt: new Date().toISOString(), status: "new", ...o };
  await pipe([
    ["SET", "rsv:" + id, JSON.stringify(r)],
    ["LPUSH", "reservations", id],
    ["LTRIM", "reservations", "0", "999"],
  ]);
  return r;
}
async function listReservations(limit) {
  const ids = await cmd(["LRANGE", "reservations", "0", String((limit || 200) - 1)]);
  if (!ids || !ids.length) return [];
  const vals = await cmd(["MGET", ...ids.map((i) => "rsv:" + i)]);
  return (vals || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}

// حد أقصى للطلبات: عدّاد بنافذة زمنية. لو قاعدة البيانات وقعت، ما نوقفش الزبائن الحقيقيين.
async function rateLimit(bucket, limit, windowSec) {
  const key = "rl:" + bucket;
  try {
    const r = await pipe([["INCR", key], ["EXPIRE", key, String(windowSec)]]);
    const n = Number(r && r[0]) || 0;
    return { ok: n <= limit, count: n, limit, retryAfter: windowSec };
  } catch (_) { return { ok: true, count: 0, limit, degraded: true }; }
}

// IP الزبون من خلف Vercel
function clientIp(req) {
  const h = (req && req.headers) || {};
  const xf = String(h["x-forwarded-for"] || "").split(",")[0].trim();
  return xf || String(h["x-real-ip"] || "").trim() || "unknown";
}

module.exports = { cmd, pipe, newId, rateLimit, clientIp, addOrder, listOrders, listIfChanged, REV_ID, setOrderStatus, addReservation, listReservations };
