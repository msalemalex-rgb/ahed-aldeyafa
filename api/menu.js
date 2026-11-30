// /api/menu — GET: يرجّع المنيو والإعدادات (يزرع الافتراضي أول مرة) | POST: تحديث (أدمن)
// الصور المرفوعة (base64) تُنقل لمفاتيح منفصلة img:<id> وتُستبدل برابط /api/img؟id=
// لتقليل حجم بيانات المنيو وتسريع التحميل.
const { cmd } = require("../lib/kv");
let i18nFix = null;
try { i18nFix = require("../lib/i18n-data"); } catch (_) {}

const IMG = (u) => `https://images.unsplash.com/${u}?w=700&q=80&auto=format&fit=crop`;

const A = (name) => ({ name, fee: 0, minOrder: 0 });
const DEFAULT_AREAS = [
A("الشرق"), A("المرقاب"), A("القبلة"), A("الدسمة"), A("الدعية"), A("المنصورية"), A("الفيحاء"),
A("الشامية"), A("الروضة"), A("العديلية"), A("الخالدية"), A("قرطبة"), A("السرة"), A("اليرموك"),
A("الشويخ"), A("كيفان"), A("النزهة"), A("عبدالله السالم"), A("الدوحة"), A("النهضة"), A("غرناطة"),
A("الصليبخات"), A("جابر الأحمد"), A("الصوابر"), A("ضاحية عبدالله السالم"),
A("حولي"), A("السالمية"), A("الرميثية"), A("الجابرية"), A("مشرف"), A("بيان"), A("سلوى"),
A("البدع"), A("النقرة"), A("حطين"), A("الشعب"), A("السلام"), A("الزهراء"), A("الصديق"),
A("الشهداء"), A("الصالحية"),
A("الفروانية"), A("خيطان"), A("العمرية"), A("الرابية"), A("الأندلس"), A("جليب الشيوخ"),
A("الرقعي"), A("الفردوس"), A("العارضية"), A("صباح الناصر"), A("إشبيلية"), A("الرحاب"),
A("الضجيج"), A("عبدالله المبارك"), A("الري"), A("جنوب عبدالله المبارك"),
A("الأحمدي"), A("الفحيحيل"), A("المنقف"), A("أبو حليفة"), A("المهبولة"), A("الفنطاس"),
A("العقيلة"), A("الصباحية"), A("الرقة"), A("هدية"), A("جابر العلي"), A("فهد الأحمد"),
A("الظهر"), A("الوفرة"), A("علي صباح السالم"), A("الخيران"), A("صباح الأحمد"),
A("الجهراء"), A("القصر"), A("النعيم"), A("النسيم"), A("الواحة"), A("تيماء"), A("العيون"),
A("الصليبية"), A("أمغرة"), A("سعد العبدالله"), A("الجهراء الصناعية"), A("القيروان"),
A("مبارك الكبير"), A("أبو فطيرة"), A("العدان"), A("القصور"), A("صباح السالم"), A("المسيلة"),
A("المسايل"), A("الفنيطيس"), A("صبحان"), A("القرين"), A("الأحمدي الصناعية"),
];

const DEFAULT_DATA = {
settings: { whatsapp: "96566348608", currency: "د.ك", directDiscount: 0.10, logo: "", pickupEnabled: true, areas: DEFAULT_AREAS },
menu: [
{cat:"المجبوس والبرياني", items:[
{id:1, name:"مجبوس لحم استرالي", desc:"Australian Meat Majboos", price:4.500, img:IMG("photo-1631292784640-2b24be784d5d")},
{id:2, name:"مجبوس لحم عربي", desc:"Arabic Meat Majboos", price:6.000, img:IMG("photo-1547928576-b822bc410bdf")},
{id:3, name:"مجبوس دجاج", desc:"Chicken Majboos", price:2.750, img:IMG("photo-1633945274405-b6c8069047b0")},
{id:4, name:"برياني لحم استرالي", desc:"Australian Meat Biryani", price:4.750, img:IMG("photo-1631292784640-2b24be784d5d")},
{id:5, name:"برياني دجاج", desc:"Chicken Biryani", price:3.000, img:IMG("photo-1633945274405-b6c8069047b0")},
]},
{cat:"المطبق والروبيان", items:[
{id:6, name:"مطبق زبيدي", desc:"Mutabbaq Zubaidi", price:4.750, img:IMG("photo-1604908176997-125f25cc6f3d")},
{id:7, name:"مطبق زبيدي ملكي", desc:"Mutabbaq Zubaidi Royal", price:6.250, img:IMG("photo-1604908176997-125f25cc6f3d")},
{id:8, name:"مطبق سيباس", desc:"Mutabbaq Seabas", price:4.500, img:IMG("photo-1535140728325-a4d3707eee61")},
{id:9, name:"مطبق سيباس ملكي", desc:"Mutabbaq Seabas Royal", price:6.000, img:IMG("photo-1535140728325-a4d3707eee61")},
{id:10, name:"مربين روبيان طري", desc:"Tender Shrimp", price:4.250, img:IMG("photo-1574484284002-952d92456975")},
{id:11, name:"مموش روبيان يابس", desc:"Mamoush Dry Shrimp", price:3.250, img:IMG("photo-1565299624946-b28f40a0ae38")},
{id:12, name:"مموش روبيان طري", desc:"Mamoush Tender Shrimp", price:4.500, img:IMG("photo-1574484284002-952d92456975")},
]},
{cat:"التشاريب والأطباق الشعبية", items:[
{id:13, name:"تشريب لحم استرالي", desc:"Australian Meat Impregnation", price:3.250, img:IMG("photo-1455619452474-d2be8b1e70cd")},
{id:14, name:"تشريب بدون لحم", desc:"Impregnation without Meat", price:1.500, img:IMG("photo-1547592166-23ac45744acd")},
{id:15, name:"قبوط لحم", desc:"Meat Qaboot", price:3.250, img:IMG("photo-1596797038530-2c107229654b")},
{id:16, name:"مرقوق خضار", desc:"Vegetable Margog", price:1.750, img:IMG("photo-1547592166-23ac45744acd")},
{id:17, name:"مشخول / عيش + مرق لحم", desc:"Mashkoul / Rice + Meat Broth", price:3.750, img:IMG("photo-1565958011703-44f9829ba187")},
{id:18, name:"معكرونة الطيبين باللحم", desc:"Taybeen Macaroni with Meat", price:2.250, img:IMG("photo-1621996346565-e3dbc646d9a9")},
{id:19, name:"كبه برغل باللحم (٦ قطع)", desc:"Meat Bulgur Kibbeh (6 pcs)", price:1.750, img:IMG("photo-1625944525533-473f1a3d54e7")},
{id:20, name:"كبه بطاطا باللحم (٦ قطع)", desc:"Meat Potato Kibbeh (6 pcs)", price:2.000, img:IMG("photo-1625944525533-473f1a3d54e7")},
{id:21, name:"الهريس", desc:"Groats (Hareis)", price:1.750, img:IMG("photo-1455619452474-d2be8b1e70cd")},
{id:22, name:"الجريش", desc:"Jerish", price:1.750, img:IMG("photo-1565958011703-44f9829ba187")},
]},
{cat:"السلطات", items:[
{id:23, name:"سلطة خضار", desc:"Vegetable Salad", price:1.250, img:IMG("photo-1512621776951-a57141f2eefd")},
{id:24, name:"سلطة جرجير", desc:"Arugula Salad", price:1.250, img:IMG("photo-1540420773420-3366772f4999")},
{id:25, name:"روب خيار", desc:"Rob & Cucumber", price:1.000, img:IMG("photo-1488477181946-6428a0291777")},
{id:26, name:"سلطة شمندر", desc:"Beetroot Salad", price:1.250, img:IMG("photo-1546069901-ba9599a7e63c")},
{id:27, name:"سلطة جرجير وشمندر", desc:"Arugula & Beetroot Salad", price:1.500, img:IMG("photo-1512621776951-a57141f2eefd")},
]},
{cat:"الشوربات", items:[
{id:28, name:"شوربة عدس", desc:"Lentil Soup", price:1.000, img:IMG("photo-1547592166-23ac45744acd")},
{id:29, name:"شوربة دجاج", desc:"Chicken Soup", price:1.000, img:IMG("photo-1604908176997-125f25cc6f3d")},
]},
{cat:"الإضافات", items:[
{id:30, name:"دبل لحم عربي", desc:"Arabic Double Meat", price:4.750, img:IMG("photo-1547928576-b822bc410bdf")},
{id:31, name:"دبل دجاج", desc:"Chicken Double", price:1.750, img:IMG("photo-1633945274405-b6c8069047b0")},
{id:32, name:"دبل روبيان طري", desc:"Soft Shrimp Double", price:3.250, img:IMG("photo-1574484284002-952d92456975")},
{id:33, name:"دبل روبيان يابس", desc:"Double Dry Shrimp", price:2.250, img:IMG("photo-1565299624946-b28f40a0ae38")},
{id:34, name:"دبل زبيدي / سيباس", desc:"Double Seabas / Zubaidi", price:3.750, img:IMG("photo-1535140728325-a4d3707eee61")},
{id:35, name:"دبل لحم استرالي", desc:"Australian Double Meat", price:3.250, img:IMG("photo-1547928576-b822bc410bdf")},
{id:36, name:"عيش مجبوس خالي", desc:"Empty Mahboos Rice", price:1.000, img:IMG("photo-1516684732162-798a0062be99")},
{id:37, name:"عيش سمك / روبيان خالي", desc:"Empty Fish/Shrimp Rice", price:1.000, img:IMG("photo-1516684732162-798a0062be99")},
{id:38, name:"عيش مموش خالي", desc:"Empty Mamoush Rice", price:1.250, img:IMG("photo-1516684732162-798a0062be99")},
{id:39, name:"مرق / دقوس / دقوس صبار", desc:"Broth / Dakus", price:0.250, img:IMG("photo-1455619452474-d2be8b1e70cd")},
]},
{cat:"الحلويات", items:[
{id:40, name:"كريم كراميل", desc:"Creme Caramel", price:0.500, img:IMG("photo-1488477181946-6428a0291777")},
{id:41, name:"مهلبية", desc:"Pudding", price:0.500, img:IMG("photo-1488477181946-6428a0291777")},
{id:42, name:"جيلي", desc:"Jelly", price:0.500, img:IMG("photo-1551024601-bec78aea704b")},
]},
{cat:"العصائر والمشروبات", items:[
{id:43, name:"عصير برتقال / ليمون", desc:"Orange / Lemon Juice", price:1.000, img:IMG("photo-1600271886742-f049cd451bba")},
{id:44, name:"عصير ليمون ونعناع", desc:"Lemon & Mint Juice", price:1.000, img:IMG("photo-1622597467836-f3285f2131b8")},
{id:45, name:"مشروب غازي", desc:"Soft Drink", price:0.150, img:IMG("photo-1581636625402-29b2a704ef13")},
{id:46, name:"لبن فرش", desc:"Fresh Laban", price:0.150, img:IMG("photo-1563636619-e9143da7973b")},
{id:47, name:"لبن اكتيفيا", desc:"Activia Laban", price:0.200, img:IMG("photo-1563636619-e9143da7973b")},
{id:48, name:"روب", desc:"Yogurt", price:0.200, img:IMG("photo-1488477181946-6428a0291777")},
{id:49, name:"ماء صحة صغير", desc:"Small Water", price:0.200, img:IMG("photo-1523362628745-0c100150b504")},
]},
],
};

// ===== ترحيل لمرة واحدة لمواعيد العمل =====
// الصفوف القديمة كانت نصاً حراً (يظهر للعميل) ووقت الفتح/الإغلاق كان إعداداً منفصلاً
// بنفس المواعيد — مصدرين لنفس الشيء. هنا نحوّلهم لنطاق واحد قابل للقراءة آلياً
// مبني على وقت الفتح/الإغلاق المحفوظ فعلاً، ونشيل الإعداد القديم.
const HOURS_MIGRATION_V = 2;
function migrateHours(settings){
  if(!settings || settings._hoursV === HOURS_MIGRATION_V) return false;
  const hm = (v)=>{ const m=/^(\d{1,2}):(\d{2})$/.exec(String(v||"").trim());
    return m && +m[1]<24 && +m[2]<60 ? (String(+m[1]).padStart(2,"0")+":"+m[2]) : ""; };
  const o = hm(settings.openTime), c = hm(settings.closeTime);
  const rows = Array.isArray(settings.hours) ? settings.hours.filter(Boolean) : [];
  const allLegacy = rows.length>0 && rows.every(r=>typeof r==="object" && !Array.isArray(r.days));
  let did = false;
  if(allLegacy && o && c){
    // كل الصفوف القديمة كانت بنفس النافذة المحفوظة، فتتجمع في نطاق واحد لكل الأسبوع
    settings.hours = [{ days:[0,1,2,3,4,5,6], open:o, close:c }];
    delete settings.openTime; delete settings.closeTime;
    did = true;
  }
  // تنظيف بقايا الصيغة القديمة: نص أيام محفوظ من التحويل الأول ما يصحّ يخالف الأيام المختارة،
  // ونص الوقت القديم ما لهوش لازمة بعد ما بقى فيه وقت فتح/إغلاق حقيقي.
  (Array.isArray(settings.hours)?settings.hours:[]).forEach(r=>{
    if(!r || typeof r!=="object") return;
    if(Array.isArray(r.days) && r.days.length){ delete r.label; delete r.labelEn; }
    if(r.open && r.close){ delete r.time; delete r.timeEn; }
  });
  // لو فيه نطاق واحد على الأقل بأوقات حقيقية، مفيش داعي للإعداد القديم خالص
  if((Array.isArray(settings.hours)?settings.hours:[]).some(r=>r&&Array.isArray(r.days)&&r.days.length&&r.open&&r.close)){
    delete settings.openTime; delete settings.closeTime;
  }
  settings._hoursV = HOURS_MIGRATION_V;   // لا يتكرر أبداً، فأي تعديل لاحق منك محفوظ
  return did || true;                     // نحفظ العلامة على أي حال
}

function ensureFields(data){
if(!data || typeof data!=="object") data = JSON.parse(JSON.stringify(DEFAULT_DATA));
if(!data.settings) data.settings = {};
migrateHours(data.settings);
if(!Array.isArray(data.settings.areas) || !data.settings.areas.length) data.settings.areas = DEFAULT_AREAS;
if(data.settings.pickupEnabled == null) data.settings.pickupEnabled = true;
if(data.settings.currency == null) data.settings.currency = "د.ك";
// المواعيد المعروضة للعميل: مصدرها الوحيد لوحة التحكم. دي قيمة ابتدائية
// مطابقة للي كان ظاهر بالموقع، وتُستبدل أول ما يحفظ صاحب المطعم مواعيده.
if(!Array.isArray(data.settings.hours) || !data.settings.hours.length) data.settings.hours = [
  { days:[6,0,1,2,3,4], open:"", close:"", time:"١١ ص - ١٢ م", timeEn:"11 AM - 12 AM" },
  { days:[5],           open:"", close:"", time:"١ ظ - ١٢ م",  timeEn:"1 PM - 12 AM"  },
];
// أرقام الأيام: 0=الأحد .. 6=السبت — نفس اصطلاح المتصفح
data.settings.hours = data.settings.hours.map(h=>{
  if(!h || typeof h!=="object") return { days:[], open:"", close:"" };
  if(!Array.isArray(h.days)) return { days:[], open:"", close:"", label:(typeof h.days==="string"?h.days:""), labelEn:h.daysEn||"", time:h.time||"", timeEn:h.timeEn||"" };
  h.days = h.days.map(Number).filter(n=>n>=0&&n<=6);
  return h;
});
if(!Array.isArray(data.menu)) data.menu = [];
data.menu.forEach(c=>{ (c.items||[]).forEach(it=>{ if(it.prepTime==null) it.prepTime=20; if(it.available==null) it.available=true; }); });
return data;
}

// ينقل أي صورة مخزّنة كـ base64 إلى مفتاح منفصل img:<id> ويستبدلها برابط /api/img؟id=
async function offloadImages(data){
let changed=false;
for(const c of (data.menu||[])){
for(const it of (c.items||[])){
if(typeof it.img==="string" && it.img.indexOf("data:")===0){
const id=String(it.id);
try{ await cmd(["SET","img:"+id,it.img]); it.imgV=Date.now(); it.img="/api/img?id="+id; changed=true; }catch(_){}
}
}
}
return changed;
}

function readBody(req){
if(req.body&&typeof req.body==="object")return Promise.resolve(req.body);
if(typeof req.body==="string"){try{return Promise.resolve(JSON.parse(req.body||"{}"));}catch{return Promise.resolve({});}}
return new Promise(r=>{let d="";req.on("data",c=>d+=c);req.on("end",()=>{try{r(JSON.parse(d||"{}"));}catch{r({});}});});
}
function isAdmin(req){const k=(req.query&&req.query.key)||req.headers["x-admin-key"];return process.env.ADMIN_PASSWORD&&k===process.env.ADMIN_PASSWORD;}

module.exports = async (req,res)=>{
res.setHeader("Access-Control-Allow-Origin","*");
res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
res.setHeader("Access-Control-Allow-Headers","Content-Type, x-admin-key");
if(req.method==="OPTIONS")return res.status(200).end();
try{
if(req.method==="GET"){
// تقرير نصّي مختصر عن حالة المنيو (بدون بيانات حسّاسة): /menu-report.txt
if(req.query && req.query.report==="1"){
  const raw=await cmd(["GET","menu_data"]);
  const d=raw?JSON.parse(raw):DEFAULT_DATA;
  const noImg=[],noEn=[],off=[];
  let total=0;
  for(const c of (d.menu||[])){
    for(const it of (c.items||[])){
      total++;
      const nm=(it.name||"(بدون اسم)").trim();
      if(!String(it.img||"").trim()) noImg.push(`${c.cat} | ${nm}`);
      if(!String(it.nameEn||"").trim()) noEn.push(`${c.cat} | ${nm}`);
      if(it.available===false) off.push(`${c.cat} | ${nm}`);
    }
  }
  const sec=(t,a)=>`### ${t} (${a.length})\n`+(a.length?a.map((x,i)=>`${i+1}. ${x}`).join("\n"):"—")+"\n";
  // ملخّص أسعار (بيانات عامة أصلاً) — يستخدم في حساب اقتصاديات الطلب
  const px=[],perCat=[];
  for(const c of (d.menu||[])){
    const ps=(c.items||[]).map(it=>Number(it.price)||0).filter(v=>v>0);
    ps.forEach(v=>px.push(v));
    const avg=ps.length?ps.reduce((a,b)=>a+b,0)/ps.length:0;
    perCat.push(`${c.cat} | عدد ${(c.items||[]).length} | أقل ${ps.length?Math.min(...ps):0} | متوسط ${avg.toFixed(3)} | أعلى ${ps.length?Math.max(...ps):0}`);
    }
  const sorted=px.slice().sort((a,b)=>a-b);
  const med=sorted.length?(sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2):0;
  const allItems=[];
  for(const c of (d.menu||[])) for(const it of (c.items||[])) if(Number(it.price)>0) allItems.push({n:(it.name||"").trim(),p:Number(it.price),c:c.cat});
  allItems.sort((a,b)=>b.p-a.p);
  const priceBlock=`### ملخّص الأسعار\n`
    +`أصناف بسعر > 0: ${px.length} من ${total}\n`
    +`أقل سعر: ${sorted[0]||0} | الوسيط: ${med.toFixed(3)} | المتوسط: ${(px.reduce((a,b)=>a+b,0)/(px.length||1)).toFixed(3)} | أعلى سعر: ${sorted[sorted.length-1]||0}\n`
    +`توزيع: أقل من 2 = ${px.filter(v=>v<2).length} | 2–4.999 = ${px.filter(v=>v>=2&&v<5).length} | 5–9.999 = ${px.filter(v=>v>=5&&v<10).length} | 10–19.999 = ${px.filter(v=>v>=10&&v<20).length} | 20+ = ${px.filter(v=>v>=20).length}\n\n`
    +`#### حسب القسم\n`+perCat.map((x,i)=>`${i+1}. ${x}`).join("\n")+"\n\n"
    +`#### أعلى 20 صنف سعراً\n`+allItems.slice(0,20).map((x,i)=>`${i+1}. ${x.p} — ${x.n} (${x.c})`).join("\n")+"\n";
  const st=(raw?JSON.parse(raw):{}).settings||{};
  const hoursRaw=Object.prototype.hasOwnProperty.call(st,"hours")?JSON.stringify(st.hours):"(المفتاح غير موجود)";
  const body=`# تقرير المنيو\nالأقسام: ${(d.menu||[]).length} | الأصناف: ${total}\n\n`
    +`### الإعدادات المحفوظة فعلاً (كما هي في قاعدة البيانات)\n`
    +`settings.hours = ${hoursRaw}\n`
    +`settings.openTime = ${Object.prototype.hasOwnProperty.call(st,"openTime")?JSON.stringify(st.openTime):"(المفتاح غير موجود)"}\n`
    +`settings.closeTime = ${Object.prototype.hasOwnProperty.call(st,"closeTime")?JSON.stringify(st.closeTime):"(المفتاح غير موجود)"}\n`
    +`مفاتيح settings الموجودة: ${Object.keys(st).join(", ")||"—"}\n\n`
    +priceBlock+"\n"
    +sec("أصناف بدون صورة",noImg)+"\n"+sec("أصناف بدون اسم إنجليزي",noEn)+"\n"+sec("أصناف غير متاحة للزبائن",off);
  res.setHeader("Content-Type","text/plain; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Robots-Tag","noindex");
  return res.status(200).send(body);
}
// أداة الترجمات (أدمن) — مدموجة من /api/i18n-fix: ?key=..&i18nReport=1[&apply=1]
if(req.query && req.query.i18nReport==="1"){
  if(!isAdmin(req))return res.status(401).json({error:"unauthorized — أضف ?key=كلمة سر الأدمن"});
  if(!i18nFix)return res.status(500).json({error:"i18n lib unavailable"});
  const applyQ=req.query.apply==="1"||req.query.apply==="true";
  const raw0=await cmd(["GET","menu_data"]);
  if(!raw0)return res.status(404).json({error:"menu_data not found"});
  const d0=JSON.parse(raw0);
  const rep0=i18nFix.applyI18nFix(d0);
  rep0.mode=applyQ?"APPLIED ✅ تم الحفظ":"DRY-RUN 👀 معاينة فقط — أضف &apply=1 للتنفيذ";
  if(applyQ){d0._i18nFixV=i18nFix.I18N_FIX_V;await cmd(["SET","menu_data",JSON.stringify(d0)]);}
  rep0.summary={"أقسام اتسمّت إنجليزي":rep0.cats.length,"أصناف اتنقل اسمها من الوصف":rep0.fromDesc.length,"أصناف اتجاب اسمها من qonsole":rep0.fromQonsole.length,"أسماء اتصلّحت":rep0.fixedExisting.length,"كانت سليمة من الأول":rep0.alreadyOk,"لسه ناقصة":rep0.stillMissing.length,"أوصاف اتترجمت":rep0.descTranslated.length,"أوصاف من غير ترجمة":rep0.descMissing.length,"فئات من غير ترجمة":rep0.catMissing.length};
  return res.status(200).json(rep0);
}
let raw=await cmd(["GET","menu_data"]);
if(!raw){ await cmd(["SET","menu_data",JSON.stringify(DEFAULT_DATA)]); raw=JSON.stringify(DEFAULT_DATA); }
const _rawSettings = (()=>{ try{ return JSON.parse(raw).settings||{}; }catch(_){ return {}; } })();
const _hoursVBefore = _rawSettings._hoursV;
const data = ensureFields(JSON.parse(raw));
const migrated = data.settings._hoursV !== _hoursVBefore;
// ترحيل لمرة واحدة: انقل صور base64 القديمة لروابط مخدومة
const changed = await offloadImages(data);
// تنظيف لمرة واحدة: نقل الأسماء الإنجليزية من الوصف + إكمال الناقص من قاموس qonsole
let fixed = false;
if (i18nFix && data._i18nFixV !== i18nFix.I18N_FIX_V) { try { i18nFix.applyI18nFix(data); data._i18nFixV = i18nFix.I18N_FIX_V; fixed = true; } catch (_) {} }
if(changed||fixed||migrated){ try{ await cmd(["SET","menu_data",JSON.stringify(data)]); }catch(_){} }
/* ===== تخزين مؤقّت على حافة الشبكة =====
   المنيو بيانات عامة واحدة للجميع، فلا داعي لأن يضرب قاعدة البيانات مع كل زائر.
   نترك شبكة Vercel تحتفظ بالرد دقيقتين وتقدّم النسخة السابقة أثناء التحديث،
   فينزل استهلاك الباندويدث لأقل من ١٪ دون أن يشعر الزبون بأي فرق.
   ولوحة التحكم تطلب fresh=1 فتتخطّى الكاش وترى آخر تعديل فوراً. */
const _noCache = !!(req.query && (req.query.fresh || req.query.key)) || !!req.headers["x-admin-key"];
if (_noCache) res.setHeader("Cache-Control","no-store");
else {
  res.setHeader("Cache-Control","public, s-maxage=120, stale-while-revalidate=600");
  // وسم النسخة المخزّنة، ليُمسح ما يحملـه عند الحفظ بدل انتظار الدقيقتين.
  res.setHeader("Vercel-Cache-Tag", MENU_CACHE_TAG);
}
return res.status(200).json(data);
}
/* ===== مسح النسخة المخزّنة بعد الحفظ =====
   المنيو يُخزَّن على شبكة Vercel دقيقتين (و`/menu` عشر دقائق)، فتعديلٌ يُحفظ
   الآن كان يظهر للزبون بعد انتهاء المدة لا قبلها. وهنا يُطلب حذف ما يحمل
   الوسم فور الحفظ، فتُبنى النسخة التالية من جديد لأول زائر.
   و«delete» لا «invalidate»: الثانية تقدّم النسخة القديمة مرة أخيرة ثم
   تُحدِّث، وهذا الموقع طلباته قليلة فتلك «المرة الأخيرة» قد تتأخر ساعات.
   وغياب المفتاح لا يكسر الحفظ — يُحفظ ويُقال إن المسح لم يتم. */
const MENU_CACHE_TAG = "menu";
const VERCEL_PROJECT_ID = "prj_UHs7wdA08iv15ikM9eJzAV1Zd9it";
const VERCEL_TEAM_ID = "team_E7XpWndciN0O0xl5MO7rrKyE";

async function purgeMenuCache(){
  const token = process.env.VERCEL_PURGE_TOKEN;
  if (!token) return { purged:false, reason:"no_token" };
  const url = "https://api.vercel.com/v1/edge-cache/dangerously-delete-by-tags"
    + "?projectIdOrName=" + encodeURIComponent(VERCEL_PROJECT_ID)
    + "&teamId=" + encodeURIComponent(VERCEL_TEAM_ID);
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 4000);   // الحفظ لا ينتظر أكثر من ذلك
  try{
    const r = await fetch(url,{
      method:"POST",
      headers:{ "Authorization":"Bearer "+token, "Content-Type":"application/json" },
      body: JSON.stringify({ tags:[MENU_CACHE_TAG], target:"production" }),
      signal: ctrl.signal,
    });
    if (r.ok) return { purged:true };
    return { purged:false, reason:"http_"+r.status };
  }catch(e){
    return { purged:false, reason: e && e.name==="AbortError" ? "timeout" : "network" };
  }finally{ clearTimeout(timer); }
}

if(req.method==="POST"){
if(!isAdmin(req))return res.status(401).json({error:"unauthorized"});
const b=await readBody(req);
const cur = ensureFields(JSON.parse((await cmd(["GET","menu_data"]))||JSON.stringify(DEFAULT_DATA)));
const next = { menu: b.menu||cur.menu, settings: Object.assign({},cur.settings,b.settings||{}) };
// انقل أي صور جديدة رفعها الأدمن إلى مفاتيح منفصلة قبل الحفظ
await offloadImages(next);
await cmd(["SET","menu_data",JSON.stringify(next)]);
const purge = await purgeMenuCache();
return res.status(200).json({ok:true, cache:purge});
}
return res.status(405).json({error:"method"});
}catch(e){return res.status(500).json({error:"server_error"});}
};
