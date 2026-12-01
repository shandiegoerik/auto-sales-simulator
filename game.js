"use strict";
/* Sales Simulator: Road to the Top
   Karier sales mobil: Probation -> Sales -> Senior -> SPV -> Manager -> Kepala Cabang -> Regional.
   Gagal target = SP, SP menumpuk = dipecat, lalu cari brand baru. */

const CONFIG = {
  startCash:0.5, maxEnergy:100, dayStartMinute:480, dayEndMinute:1320,
  livingCostPerDay:0.05, monthlyBills:1.5, defaultRate:0.065,
  maxLevel:100, maxActiveLeads:60
};

const BRANDS = [
  { id:"sakura", name:"Sakura Motors", desc:"Brand mainstream Jepang. Traffic showroom tinggi, komisi standar, target normal.",
    traffic:1.3, commission:0.9, targetMod:1.0, reqRep:0,
    models:[{name:"Sakura City",price:185},{name:"Sakura Family MPV",price:285},{name:"Sakura SUV X",price:420},{name:"Sakura Hybrid Prime",price:560}] },
  { id:"stellar", name:"Stellar AWD", desc:"Brand niche AWD & mesin Boxer. Pembeli loyal dan paham produk, komisi lebih besar.",
    traffic:0.95, commission:1.25, targetMod:0.9, reqRep:20,
    models:[{name:"Stellar Crossover",price:410},{name:"Stellar Wagon AWD",price:520},{name:"Stellar Sport Coupe",price:610},{name:"Stellar SUV 7-Seater",price:680}] },
  { id:"garuda", name:"Garuda EV", desc:"Brand EV agresif. Promo kencang, pembeli sensitif harga, pasar lagi tumbuh.",
    traffic:1.1, commission:1.0, targetMod:1.0, reqRep:10,
    models:[{name:"Garuda EV City",price:210},{name:"Garuda EV SUV",price:330},{name:"Garuda EV Long Range",price:455},{name:"Garuda EV Premium",price:590}] },
  { id:"prestige", name:"Prestige Auto", desc:"Brand premium Jerman. Traffic sepi tapi komisi per unit gede banget. Butuh reputasi tinggi.",
    traffic:0.6, commission:2.6, targetMod:0.6, reqRep:60,
    models:[{name:"Prestige Sedan",price:820},{name:"Prestige SUV",price:1150},{name:"Prestige Coupe",price:1400},{name:"Prestige Flagship",price:1900}] },
  { id:"nusantara", name:"Nusantara Niaga", desc:"Brand kendaraan niaga & fleet. Banyak pembeli perusahaan, proses lambat tapi bisa borongan.",
    traffic:0.85, commission:1.1, targetMod:0.9, reqRep:15,
    models:[{name:"Nusantara Pick Up",price:230},{name:"Nusantara Van",price:310},{name:"Nusantara Double Cabin",price:445},{name:"Nusantara Truck Ringan",price:520}] }
];

const RANKS = [
  { name:"Probation Sales", target:3, salary:3.5, commission:0.75, team:0, teamTarget:0, override:0 },
  { name:"Sales Consultant", target:5, salary:4.5, commission:1.0, team:0, teamTarget:0, override:0 },
  { name:"Senior Sales", target:7, salary:6.0, commission:1.25, team:0, teamTarget:0, override:0 },
  { name:"Supervisor (SPV)", target:2, salary:9.0, commission:1.0, team:4, teamTarget:18, override:0.15 },
  { name:"Sales Manager", target:0, salary:14.0, commission:0, team:12, teamTarget:45, override:0.10 },
  { name:"Kepala Cabang", target:0, salary:22.0, commission:0, team:30, teamTarget:90, override:0.06 },
  { name:"Regional Manager", target:0, salary:35.0, commission:0, team:80, teamTarget:220, override:0.03 }
];
const PROMO_REQ = [null,
  {streak:0, level:1, rep:0},
  {streak:3, level:5, rep:60},
  {streak:3, level:8, rep:65},
  {streak:3, level:12, rep:70},
  {streak:3, level:16, rep:75},
  {streak:3, level:20, rep:80}
];

const BUYER_TYPES = [
  { id:"serius", name:"Pembeli Serius", intent:70, patience:10, credit:85, nego:30, ghost:5, blurb:"Sudah riset, tinggal cocok harga & unit." },
  { id:"pembanding", name:"Pembanding Harga", intent:45, patience:7, credit:70, nego:85, ghost:20, blurb:"Sudah keliling 3 dealer, nego paling keras." },
  { id:"keluarga", name:"Keluarga Muda", intent:55, patience:9, credit:65, nego:55, ghost:10, blurb:"Fokus cicilan ringan & fitur keselamatan." },
  { id:"sultan", name:"Sultan Cash Keras", intent:80, patience:5, credit:100, nego:40, ghost:8, blurb:"Bayar cash, maunya cepat dan trim tertinggi." },
  { id:"fleet", name:"Fleet Perusahaan", intent:50, patience:14, credit:75, nego:70, ghost:15, blurb:"Proses approval lama, tapi bisa ambil beberapa unit." },
  { id:"tukartambah", name:"Tukar Tambah", intent:55, patience:8, credit:60, nego:65, ghost:12, blurb:"Mobil lamanya harus dihargai bagus dulu." },
  { id:"kredit", name:"Kredit Pas-pasan", intent:60, patience:8, credit:35, nego:50, ghost:15, blurb:"Niat besar, BI checking-nya yang deg-degan." },
  { id:"fans", name:"Fans Brand", intent:75, patience:12, credit:80, nego:25, ghost:3, blurb:"Sudah cinta brand-nya, tinggal diyakinkan." },
  { id:"php", name:"PHP / Ghosting", intent:35, patience:4, credit:50, nego:60, ghost:45, blurb:"Chat dibalas seperlunya, gampang hilang." },
  { id:"hunter", name:"Test Drive Hunter", intent:25, patience:6, credit:55, nego:45, ghost:30, blurb:"Datang cuma mau coba mobilnya." }
];

const MODEL_META = {
  "Sakura City":{type:"city",seats:5,stock:6}, "Sakura Family MPV":{type:"mpv",seats:7,stock:5},
  "Sakura SUV X":{type:"suv",seats:5,stock:4}, "Sakura Hybrid Prime":{type:"hybrid",seats:5,stock:3},
  "Stellar Crossover":{type:"suv",seats:5,stock:3}, "Stellar Wagon AWD":{type:"wagon",seats:5,stock:2},
  "Stellar Sport Coupe":{type:"coupe",seats:4,stock:2}, "Stellar SUV 7-Seater":{type:"suv7",seats:7,stock:3},
  "Garuda EV City":{type:"ev",seats:5,stock:5}, "Garuda EV SUV":{type:"evsuv",seats:5,stock:4},
  "Garuda EV Long Range":{type:"ev",seats:5,stock:3}, "Garuda EV Premium":{type:"ev",seats:5,stock:2},
  "Prestige Sedan":{type:"sedan",seats:5,stock:2}, "Prestige SUV":{type:"suv",seats:5,stock:2},
  "Prestige Coupe":{type:"coupe",seats:4,stock:1}, "Prestige Flagship":{type:"sedan",seats:5,stock:1},
  "Nusantara Pick Up":{type:"niaga",seats:2,stock:5}, "Nusantara Van":{type:"niaga",seats:8,stock:4},
  "Nusantara Double Cabin":{type:"niaga",seats:5,stock:3}, "Nusantara Truck Ringan":{type:"niaga",seats:3,stock:3}
};
const PERSONA_PROFILE = {
  serius:{need:"Unit siap dan harga transparan",vehicleNeed:"suv",installment:[6,10],dp:[60,140],payment:"kredit",urgency:75,trust:60},
  pembanding:{need:"Harga paling masuk akal dibanding dealer lain",vehicleNeed:"city",installment:[3,6],dp:[30,80],payment:"kredit",urgency:55,trust:35},
  keluarga:{need:"Cicilan ringan, kabin lega, dan fitur keselamatan",vehicleNeed:"mpv",installment:[3.5,5.5],dp:[40,90],payment:"kredit",urgency:60,trust:55},
  sultan:{need:"Cepat, trim tertinggi, bayar cash",vehicleNeed:"suv",installment:[20,40],dp:[700,2000],payment:"cash",urgency:90,trust:50},
  fleet:{need:"Unit operasional perusahaan dan proses rapi",vehicleNeed:"niaga",installment:[15,35],dp:[150,500],payment:"fleet",urgency:45,trust:50},
  tukartambah:{need:"Harga mobil lama dihargai bagus",vehicleNeed:"suv",installment:[4,7],dp:[50,120],payment:"kredit",urgency:60,trust:45},
  kredit:{need:"DP ringan dan approval dibantu",vehicleNeed:"city",installment:[2.5,4.5],dp:[20,60],payment:"kredit",urgency:70,trust:50},
  fans:{need:"Model favorit dari brand kesayangan",vehicleNeed:"suv",installment:[5,9],dp:[50,120],payment:"kredit",urgency:65,trust:75},
  php:{need:"Masih lihat-lihat dan belum yakin",vehicleNeed:"city",installment:[2,4],dp:[20,50],payment:"kredit",urgency:25,trust:30},
  hunter:{need:"Mau merasakan test drive dulu",vehicleNeed:"coupe",installment:[3,6],dp:[30,70],payment:"kredit",urgency:35,trust:40}
};
const STAGES = ["Baru","Terkontak","Qualified","Penawaran","Test Drive","Booking/SPK","Finance Pending","Ready DO"];
const LOCATIONS = [
  { id:"rumah", name:"Rumah", icon:"🏠", x:62, y:78, desc:"Istirahat & manajemen hidup. Setiap pagi berangkat dari sini.", hint:"Tidur buat akhiri hari." },
  { id:"dealer", name:"Dealer", icon:"🚗", x:50, y:43, desc:"Kantor & showroom. Tamu walk-in datang ke sini.", hint:"Jaga showroom buat dapat walk-in." },
  { id:"mall", name:"Mall", icon:"🛍️", x:37, y:26, desc:"Pameran & lifestyle. Booth mall terbuka mulai Level 12.", hint:"Booth pameran mall butuh Level 12." },
  { id:"deptstore", name:"Department Store", icon:"🏬", x:45, y:24, desc:"Pameran kecil di department store. Terbuka mulai Level 8.", hint:"Booth department store butuh Level 8." },
  { id:"arena", name:"Arena Event", icon:"🎪", x:27, y:35, desc:"Pameran besar & launching. Lead banyak, biaya besar.", hint:"Pameran besar buat panen lead." },
  { id:"sirkuit", name:"Sirkuit", icon:"🏁", x:78, y:12, desc:"Area test drive & event otomotif.", hint:"Customer test drive berkumpul di sini." },
  { id:"leasing", name:"Kantor Leasing", icon:"🏦", x:63, y:44, desc:"Pembiayaan kredit. Konsultasi bikin approval lebih mulus.", hint:"Bawa lead buat cek kredit." },
  { id:"bank", name:"Bank", icon:"🏛️", x:37, y:89, desc:"Keuangan & investasi. Cek laporan penjualanmu.", hint:"Lihat laporan & tabungan." },
  { id:"iklan", name:"Kantor Iklan", icon:"📣", x:70, y:30, desc:"Digital marketing. Pasang iklan & buat konten.", hint:"Iklan sosmed dari sini." },
  { id:"coworking", name:"Co-Working", icon:"💻", x:74, y:55, desc:"Produktivitas & tim. Fleet dan coaching di sini.", hint:"Door-to-door fleet & coaching tim." },
  { id:"cafe", name:"Café", icon:"☕", x:21, y:46, desc:"Meet customer & relax. Ajak lead ketemu santai.", hint:"Ajak lead ketemu di café." },
  { id:"pasar", name:"Pasar", icon:"🧺", x:13, y:38, desc:"Observasi pasar & tren pembeli.", hint:"Riset tren, kadang dapat lead." },
  { id:"taman", name:"Taman Kota", icon:"🌳", x:25, y:62, desc:"Santai & jaga stamina.", hint:"Istirahat sebentar pulihkan energi." },
  { id:"resto", name:"Resto", icon:"🍽️", x:55, y:58, desc:"Makan & energi.", hint:"Makan buat pulihkan energi." },
  { id:"gym", name:"Gym", icon:"🏋️", x:6, y:50, desc:"Tingkatkan stamina maksimal.", hint:"Latihan naikkan energi maksimal." },
  { id:"bengkel", name:"Bengkel", icon:"🔧", x:19, y:86, desc:"Maintenance & aksesoris. Unit siap DO lebih mulus.", hint:"Pasang aksesoris, peluang DO naik." },
  { id:"spbu", name:"SPBU / Pom Bensin", icon:"⛽", x:9, y:75, desc:"Transportasi & mobil pribadi. Booth pom bensin terbuka mulai Level 3.", hint:"Booth pom bensin butuh Level 3." },
  { id:"carwash", name:"Carwash", icon:"🫧", x:15, y:70, desc:"Cuci mobil & booth pameran kecil. Terbuka mulai Level 5.", hint:"Booth carwash butuh Level 5." },
  { id:"pelabuhan", name:"Pelabuhan", icon:"🚢", x:85, y:40, desc:"Distribusi unit dari pabrik.", hint:"Cek distribusi, DO hari ini lebih lancar." },
  { id:"wisata", name:"Area Wisata", icon:"📸", x:90, y:55, desc:"Konten & networking di spot wisata.", hint:"Buat konten di spot wisata." },
  { id:"universitas", name:"Universitas", icon:"🎓", x:17, y:17, desc:"Training & skill buat sales.", hint:"Training naikkan XP." },
  { id:"camping", name:"Camping Ground", icon:"🏕️", x:8, y:10, desc:"Healing & event alam.", hint:"Healing pulihkan energi & reputasi." },
  { id:"apartemen", name:"Apartemen", icon:"🏢", x:68, y:72, desc:"Pindah & upgrade hunian.", hint:"Upgrade hunian naikkan reputasi." },
  { id:"menara", name:"Menara View", icon:"🗼", x:50, y:6, desc:"Unlock area baru di Level 10.", hint:"Butuh Level 10." }
];
const SOURCE_LOCATION = { "Walk-in Showroom":"dealer", "Pameran Pasar":"pasar", "Pameran Pom Bensin":"spbu", "Pameran Carwash":"carwash", "Pameran Department Store":"deptstore", "Pameran Mall":"mall", "Pameran Bank Expo":"bank", "Pameran GAW":"arena", "Pameran IIMS":"arena", "Pameran GIIAS":"arena", "Fleet / Kantor":"coworking", "Area Wisata":"wisata" };
const EXHIBITIONS = [
  { id:"pasar", name:"Pasar", minLevel:1, leadMin:2, leadMax:5, cost:0, energy:25, minutes:60, locationId:"pasar", reqRep:0, reqProduk:0, capacity:999, schedule:{type:"daily"} },
  { id:"spbu", name:"Pom Bensin", minLevel:3, leadMin:3, leadMax:7, cost:0.05, energy:25, minutes:60, locationId:"spbu", reqRep:0, reqProduk:0, capacity:999, schedule:{type:"daily"} },
  { id:"carwash", name:"Carwash", minLevel:5, leadMin:4, leadMax:8, cost:0.1, energy:30, minutes:60, locationId:"carwash", reqRep:0, reqProduk:0, capacity:999, schedule:{type:"daily"} },
  { id:"deptstore", name:"Department Store kecil", minLevel:8, leadMin:5, leadMax:10, cost:0.2, energy:35, minutes:90, locationId:"deptstore", reqRep:45, reqProduk:2, capacity:20, schedule:{type:"periodic",mod:3,rem:0} },
  { id:"mall", name:"Mall", minLevel:12, leadMin:8, leadMax:18, cost:0.35, energy:40, minutes:120, locationId:"mall", reqRep:55, reqProduk:3, capacity:16, schedule:{type:"periodic",mod:4,rem:1} },
  { id:"bankexpo", name:"Bank Expo", minLevel:20, leadMin:10, leadMax:25, cost:0.6, energy:45, minutes:120, locationId:"bank", reqRep:60, reqProduk:4, capacity:14, schedule:{type:"periodic",mod:5,rem:2} },
  { id:"gaw", name:"GAW", minLevel:30, leadMin:15, leadMax:35, cost:1, energy:50, minutes:180, locationId:"arena", reqRep:65, reqProduk:5, capacity:12, schedule:{type:"seasonal",days:[15,16,17]} },
  { id:"iims", name:"IIMS", minLevel:45, leadMin:25, leadMax:50, cost:1.5, energy:55, minutes:180, locationId:"arena", reqRep:70, reqProduk:6, capacity:10, schedule:{type:"seasonal",days:[20,21,22]} },
  { id:"giias", name:"GIIAS", minLevel:60, leadMin:35, leadMax:80, cost:2.5, energy:60, minutes:240, locationId:"arena", reqRep:75, reqProduk:7, capacity:8, schedule:{type:"seasonal",days:[25,26,27,28]} }
];
const FIRST_NAMES = ["Budi","Andi","Rina","Dewi","Agus","Sari","Bambang","Rudi","Fitri","Hendra","Yoga","Dian","Eko","Putri","Joko","Ayu","Rizky","Nina","Fajar","Lestari","Dimas","Wulan","Arif","Intan","Galih","Maya","Teguh","Ratna","Bagus","Sinta"];
const SOURCES = ["Walk-in Showroom","Pameran Mall","Sosmed / TikTok","Database Lama","Referensi Teman","Iklan Online","Fleet / Kantor"];

const SAVE_KEY = "sales-simulator-save-v2";
const SAVE_BACKUP_KEY = "sales-simulator-save-v2-backup";
const OLD_SAVE_KEY = "spk-hunter-save-v1";
let S = null; // game state
let leadSeq = 1;

function rand(a,b){ return a + Math.random()*(b-a); }
function randInt(a,b){ return Math.floor(rand(a,b+1)); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function fmtRp(jt){
  const n = Number(jt) || 0;
  if (Math.abs(n) < 1) return "Rp " + Math.round(n*1000).toLocaleString("id-ID") + " rb";
  return "Rp " + n.toFixed(1).replace(".",",") + " jt";
}
function xpNeed(level){ return 50 + level*20; }
function formatClock(minute){
  const m = clamp(Math.round(minute || CONFIG.dayStartMinute), 0, 1439);
  return String(Math.floor(m/60)).padStart(2,"0") + ":" + String(m%60).padStart(2,"0");
}
function addLedger(amount, reason){
  if (!S.ledger) S.ledger = [];
  S.ledger.unshift({ month:S.month, day:S.day, minute:S.minute || CONFIG.dayStartMinute, amount, reason, balance:S.money });
  if (S.ledger.length > 120) S.ledger.pop();
}
function addMoney(amount, reason){
  S.money = Math.round((S.money + amount) * 1000) / 1000;
  addLedger(amount, reason);
}
function spendMoney(amount, reason){
  if (S.money < amount) return false;
  addMoney(-amount, reason);
  return true;
}
function advanceTime(minutes){
  S.minute = clamp((S.minute || CONFIG.dayStartMinute) + (minutes || 0), CONFIG.dayStartMinute, CONFIG.dayEndMinute);
}
function refundSpend(cost){
  S.energy = clamp(S.energy + cost, 0, S.maxEnergy || CONFIG.maxEnergy);
  if (S._lastSpendMinutes){
    S.minute = clamp((S.minute || CONFIG.dayStartMinute) - S._lastSpendMinutes, CONFIG.dayStartMinute, CONFIG.dayEndMinute);
    S._lastSpendMinutes = 0;
  }
}
function modelMeta(name){ return MODEL_META[name] || { type:"suv", seats:5, stock:3 }; }
function initStock(){
  S.stock = {};
  for (const m of brand().models) S.stock[m.name] = modelMeta(m.name).stock;
}
function stockFor(name){
  if (!S.stock) initStock();
  return S.stock[name] || 0;
}
function customerDeals(){
  const ids = new Set();
  for (const l of S.leads) if (l.status === "done" || (l.status === "active" && l.stage >= 5)) ids.add(l.id);
  return ids.size;
}
function tutorialAdvance(event){
  if (!S.tutorial || S.tutorial.skipped || S.tutorial.done) return;
  const stepFor = { walkin:0, discover:1, offer:2, booking:3, delivery:4, exhibition:5 };
  if (stepFor[event] === S.tutorial.step){
    S.tutorial.step++;
    if (S.tutorial.step >= 6){
      S.tutorial.done = true;
      log("Tutorial selesai. Kamu sudah paham loop utama sales!", "good");
      gainXP(20);
    }
  }
}
function skipTutorial(){
  if (!S.tutorial) S.tutorial = { step:0, skipped:false, done:false };
  S.tutorial.skipped = true;
  log("Tutorial dilewati. Semua fitur tetap terbuka sesuai level.");
  saveGame(); render();
}
function brand(){ return BRANDS.find(b=>b.id===S.brandId) || BRANDS[0]; }
function rank(){ return RANKS[S.rankIdx]; }
function monthTarget(){ const r=rank(); return Math.max(1, Math.round((r.target + r.teamTarget) * brand().targetMod)); }
function totalUnits(){ return S.units + S.teamUnitsSoFar; }

function log(msg, kind){
  S.log.unshift({ day:S.day, month:S.month, msg, kind: kind||"" });
  if (S.log.length > 80) S.log.pop();
}

function newGame(name, brandId){
  leadSeq = 1;
  S = {
    name: name || "Erik", brandId, rankIdx:0,
    month:1, day:1, minute:CONFIG.dayStartMinute, energy:CONFIG.maxEnergy,
    level:1, xp:0, skillPoints:0,
    skills:{ komunikasi:2, produk:2, nego:1, followup:2, digital:1, jaringan:1 },
    money:CONFIG.startCash, rep:50, sp:0, streak:0, probationMonths:0, probationUnits:0,
    units:0, teamUnitsSoFar:0, commissionEarned:0, commissionPaidMonth:0, teamBoost:0,
    leads:[], log:[], history:[], ledger:[], actedToday:[], fired:false, totalUnitsCareer:0,
    location:"rumah", selectedLeadId:null, view:"beranda", mapX:62, mapY:78,
    maxEnergy:CONFIG.maxEnergy, doBoost:0, doBoostDay:0, dailyFlags:{},
    dailyStats:{ fu:0, td:0, spk:0, do:0, prospect:0, chat:0 }, claimedMissions:[], promoDay:0,
    stock:{}, exhibitionDay:{}, exhibitionHistory:[], livingPaidMonth:0,
    tutorial:{ step:0, skipped:false, done:false }
  };
  initStock();
  addLedger(CONFIG.startCash, "Modal awal");
  log("Hari pertama probation di " + brand().name + ". Tutorial: jalan ke Dealer dan layani walk-in pertama. Target: 3 unit/bulan!", "good");
  saveGame();
  return S;
}

function addLeads(count, source, opts){
  opts = opts || {};
  const added = [];
  for (let i=0;i<count;i++){
    let type = pick(BUYER_TYPES.filter(t => t.id!=="fleet" || S.brandId==="nusantara" || source==="Fleet / Kantor"));
    if (S.brandId==="nusantara" && Math.random()<0.35) type = BUYER_TYPES.find(t=>t.id==="fleet");
    if (S.brandId==="stellar" && Math.random()<0.25) type = BUYER_TYPES.find(t=>t.id==="fans");
    if (opts.tutorial) type = BUYER_TYPES.find(t=>t.id==="keluarga");
    const profile = PERSONA_PROFILE[type.id] || PERSONA_PROFILE.serius;
    const matching = brand().models.filter(m => modelMeta(m.name).type === profile.vehicleNeed);
    const model = opts.tutorial ? (matching[0] || brand().models[0]) : pick(matching.length ? matching : brand().models);
    const src = source || pick(SOURCES);
    const lead = {
      id: leadSeq++, name: pick(FIRST_NAMES), typeId: type.id,
      model: model.name, price: model.price,
      stage:0, interest: clamp(type.intent + randInt(-12,8) + (opts.quality||0), 5, 95),
      trust: clamp(profile.trust + randInt(-8,8) + Math.round((opts.quality||0)/2), 5, 95),
      urgency: clamp(profile.urgency + randInt(-10,10), 5, 100),
      patience: type.patience + randInt(0,2),
      paymentPref: profile.payment, vehicleNeed: profile.vehicleNeed, needText: profile.need,
      maxInstallment: Math.round(rand(profile.installment[0], profile.installment[1]) * 10) / 10,
      maxDp: Math.round(rand(profile.dp[0], profile.dp[1])),
      revealed:{ need:false, budget:false, payment:false }, offer:null,
      creditChecked:false, creditOk:null, financeAttempts:0, testDriveDone:false, stockReserved:false,
      appraisalDone:false, negotiated:false, discount:0,
      units: type.id==="fleet" ? randInt(2,4) : 1,
      source: src, daysOld:0, status:"active", fuCount:0,
      location: opts.location || SOURCE_LOCATION[src] || "phone",
      lastMsg:"Lead baru masuk dari " + src + "."
    };
    if (opts.tutorial){
      lead.interest = 72; lead.trust = 65; lead.maxInstallment = 6; lead.maxDp = 90;
      lead.location = "dealer"; lead.lastMsg = "Walk-in tutorial: keluarga muda cari mobil aman dan cicilan ringan.";
    }
    S.leads.push(lead); added.push(lead);
  }
  return added;
}

function buyerType(lead){ return BUYER_TYPES.find(t=>t.id===lead.typeId); }
function activeLeads(){ return S.leads.filter(l=>l.status==="active"); }

function gainXP(n){
  S.xp += n;
  while (S.xp >= xpNeed(S.level) && S.level < CONFIG.maxLevel){
    S.xp -= xpNeed(S.level); S.level++; S.skillPoints++;
    log("Naik level " + S.level + "! Dapat 1 poin skill.", "good");
  }
}

function bump(key){ if (!S.dailyStats) S.dailyStats = { fu:0, td:0, spk:0, do:0, prospect:0, chat:0 }; S.dailyStats[key]++; }
const MISSIONS = [
  { id:"fu3", name:"Follow-up 3 lead", key:"fu", goal:3, xp:20, money:0.2 },
  { id:"td1", name:"Test drive 1 customer", key:"td", goal:1, xp:25, money:0.2 },
  { id:"spk1", name:"Dapat 1 SPK", key:"spk", goal:1, xp:40, money:0.5 },
  { id:"prospect2", name:"Prospecting 2 kali", key:"prospect", goal:2, xp:20, money:0.2 },
  { id:"chat3", name:"Chat 3 lead", key:"chat", goal:3, xp:15, money:0.1 },
  { id:"do1", name:"DO 1 unit", key:"do", goal:1, xp:50, money:0.5 }
];
function dailyMissions(){
  const start = (S.month*31 + S.day) % MISSIONS.length;
  return [0,1,2].map(i=>MISSIONS[(start+i) % MISSIONS.length]);
}
function claimMission(id){
  const m = dailyMissions().find(x=>x.id===id);
  if (!m || S.claimedMissions.includes(id)) return;
  if ((S.dailyStats[m.key]||0) < m.goal) return;
  S.claimedMissions.push(id);
  addMoney(m.money, "Hadiah misi: " + m.name); gainXP(m.xp);
  log("Misi harian selesai: " + m.name + ". Hadiah " + m.xp + " XP + " + fmtRp(m.money) + ".", "good");
  saveGame(); render();
}
function hitungCicilan(harga, dpPersen, tenorBulan, bungaTahunan){
  const price = Math.max(0, Number(harga) || 0);
  const dpPct = clamp(Number(dpPersen) || 0, 0, 100);
  const tenor = Math.max(1, Math.round(Number(tenorBulan) || 1));
  const rate = Math.max(0, Number(bungaTahunan == null ? CONFIG.defaultRate : bungaTahunan) || 0);
  const dp = price * dpPct / 100;
  const pokok = Math.max(0, price - dp);
  const bunga = pokok * rate * tenor / 12;
  const total = pokok + bunga;
  return { dp, pokok, bunga, total, cicilan: pokok > 0 ? total / tenor : 0 };
}
function makeOffer(lead, modelName, dpPct, tenor, discount){
  const model = brand().models.find(m=>m.name===modelName) || brand().models.find(m=>m.name===lead.model) || brand().models[0];
  const disc = discount == null ? (lead.discount || 0) : Math.max(0, discount);
  const priceAfter = Math.max(1, model.price - disc);
  const calc = hitungCicilan(priceAfter, dpPct, tenor);
  let affordable = true;
  let reason = "Penawaran masuk budget.";
  if (lead.paymentPref === "cash"){
    affordable = priceAfter <= lead.maxDp;
    reason = affordable ? "Harga cash masuk budget." : "Harga cash masih di atas budget customer.";
  } else {
    affordable = calc.cicilan <= lead.maxInstallment && calc.dp <= lead.maxDp * 1.15;
    reason = affordable ? "Cicilan dan DP masuk budget." :
      (calc.cicilan > lead.maxInstallment ? "Cicilan masih di atas budget customer." : "DP masih di atas kemampuan customer.");
  }
  lead.model = model.name; lead.price = model.price; lead.discount = disc;
  lead.offer = { model:model.name, price:model.price, discount:disc, priceAfter, dpPct, dpAmount:calc.dp, tenor, installment:calc.cicilan, affordable, reason };
  lead.revealed.budget = true;
  if (lead.stage < 5) lead.stage = Math.max(lead.stage, 3);
  return lead.offer;
}
function bestOfferFor(lead){
  if (lead.paymentPref === "cash"){
    const affordable = brand().models.filter(m => m.price - (lead.discount||0) <= lead.maxDp).sort((a,b)=>b.price-a.price);
    const model = affordable[0] || brand().models.slice().sort((a,b)=>a.price-b.price)[0];
    return makeOffer(lead, model.name, 100, 1, lead.discount || 0);
  }
  const baseDp = clamp(Math.round(lead.maxDp / Math.max(lead.price,1) * 100), 10, 50);
  const dpOptions = [...new Set([baseDp, Math.min(50, baseDp+10), 20, 30])];
  const models = [brand().models.find(m=>m.name===lead.model), ...brand().models.slice().sort((a,b)=>a.price-b.price)].filter(Boolean);
  for (const model of models){
    for (const tenor of [36,48,60]){
      for (const dpPct of dpOptions){
        const offer = makeOffer(lead, model.name, dpPct, tenor, lead.discount || 0);
        if (offer.affordable) return offer;
      }
    }
  }
  const cheapest = brand().models.slice().sort((a,b)=>a.price-b.price)[0];
  return makeOffer(lead, cheapest.name, baseDp, 60, lead.discount || 0);
}
function exhibitionOpenToday(tier){
  const sch = tier.schedule || { type:"daily" };
  if (sch.type === "daily") return true;
  if (sch.type === "periodic") return S.day % sch.mod === sch.rem;
  if (sch.type === "seasonal") return sch.days.includes(S.day);
  return true;
}
function exhibitionScheduleLabel(tier){
  const sch = tier.schedule || { type:"daily" };
  if (sch.type === "daily") return "Harian";
  if (sch.type === "periodic") return "Berkala (hari ini " + (exhibitionOpenToday(tier) ? "buka" : "tutup") + ")";
  if (sch.type === "seasonal") return "Musiman, hari " + sch.days.join(", ");
  return "Harian";
}
function exhibitionQuotaLeft(tier){
  if (!tier.capacity || tier.capacity >= 999) return 999;
  const filled = (dayKey()*7 + tier.minLevel*3) % (tier.capacity + 1);
  return tier.capacity - filled;
}
function exhibitionStatus(tier){
  if (S.level < tier.minLevel) return { ok:false, reason:"Butuh Level " + tier.minLevel + " (kamu Level " + S.level + ")" };
  if (S.rep < tier.reqRep) return { ok:false, reason:"Butuh reputasi " + tier.reqRep + " (kamu " + S.rep + ")" };
  if (S.skills.produk < tier.reqProduk) return { ok:false, reason:"Butuh Product Knowledge " + tier.reqProduk + " (kamu " + S.skills.produk + ")" };
  if (!exhibitionOpenToday(tier)) return { ok:false, reason:"Tutup hari ini. Jadwal: " + exhibitionScheduleLabel(tier) };
  if (exhibitionQuotaLeft(tier) <= 0) return { ok:false, reason:"Kuota booth penuh hari ini" };
  if (S.exhibitionDay && S.exhibitionDay[tier.id] === dayKey()) return { ok:false, reason:"Sudah ikut pameran ini hari ini" };
  if (S.money < tier.cost) return { ok:false, reason:"Saldo kurang. Biaya " + fmtRp(tier.cost) };
  if (S.energy < tier.energy) return { ok:false, reason:"Energi kurang. Butuh " + tier.energy };
  if ((S.minute || CONFIG.dayStartMinute) >= CONFIG.dayEndMinute) return { ok:false, reason:"Sudah malam, tidur dulu" };
  if (activeLeads().length >= CONFIG.maxActiveLeads) return { ok:false, reason:"CRM penuh, proses lead aktif dulu" };
  return { ok:true, reason:"Bisa diikuti hari ini" };
}
function joinExhibition(id){
  const tier = EXHIBITIONS.find(t=>t.id===id);
  if (!tier || S.fired) return false;
  const st = exhibitionStatus(tier);
  if (!st.ok){
    log("Pameran " + tier.name + " belum bisa diikuti: " + st.reason + ".", "bad");
    saveGame(); render();
    return false;
  }
  if (!spendMoney(tier.cost, "Biaya pameran " + tier.name)){
    log("Saldo tidak cukup buat pameran " + tier.name + ".", "bad");
    render();
    return false;
  }
  if (!spendEnergy(tier.energy, tier.minutes)){
    addMoney(tier.cost, "Refund biaya pameran " + tier.name);
    render();
    return false;
  }
  setPosTo(tier.locationId);
  const visitors = randInt(tier.leadMin, tier.leadMax);
  const room = Math.max(0, CONFIG.maxActiveLeads - activeLeads().length);
  const addedCount = Math.min(visitors, 30, room);
  const quality = tier.minLevel >= 20 ? 12 : tier.minLevel >= 8 ? 7 : tier.minLevel >= 3 ? 3 : 0;
  addLeads(addedCount, "Pameran " + tier.name, { location:tier.locationId, quality });
  S.exhibitionDay[tier.id] = dayKey();
  S.exhibitionHistory.unshift({ tierId:tier.id, month:S.month, day:S.day, leads:addedCount });
  bump("prospect");
  gainXP(12 + Math.round(tier.minLevel/2));
  log("Pameran " + tier.name + ": " + addedCount + " prospek masuk CRM" + (visitors > addedCount ? " dari " + visitors + " pengunjung." : "."), "good");
  tutorialAdvance("exhibition");
  saveGame(); render();
  return true;
}

function sebarkanPromo(){
  if (!S || S.fired) return;
  const dayKey = S.month*100 + S.day;
  if (S.promoDay === dayKey){ log("Promo hari ini sudah disebarkan. Besok lagi ya."); render(); return; }
  if (!spendEnergy(10, 20)) return render();
  S.promoDay = dayKey;
  for (const l of activeLeads()){ l.interest = clamp(l.interest+4,0,100); l.lastMsg = "Lihat promo " + brand().name + " hari ini."; }
  log("Promo " + brand().name + " disebarkan. Minat semua lead aktif naik.", "good");
  gainXP(3); saveGame(); render();
}
function broadcastModel(modelName){
  if (!S || S.fired) return;
  if (!spendEnergy(10, 20)) return render();
  let n = 0;
  for (const l of activeLeads()) if (l.model===modelName){ l.interest = clamp(l.interest+6,0,100); l.lastMsg = "Dapat info promo " + modelName + "."; n++; }
  log("Broadcast " + modelName + " terkirim ke " + n + " lead.", n ? "good" : "");
  gainXP(2); saveGame(); render();
}
function spendEnergy(cost, minutes){
  minutes = minutes || 0;
  if ((S.minute || CONFIG.dayStartMinute) >= CONFIG.dayEndMinute){
    log("Sudah jam 22:00. Tidur dulu, bro.", "bad");
    return false;
  }
  if (S.energy < cost){
    log("Energi habis. Akhiri hari dulu, bro.", "bad");
    return false;
  }
  S.energy -= cost;
  S._lastSpendMinutes = minutes;
  advanceTime(minutes);
  return true;
}

/* ---------- Prospecting ---------- */
let adBudget = 0.1;
function setAdBudget(v){ adBudget = clamp(Number(v) || 0.1, 0.05, 0.5); render(); }
const PROSPECT_ACTIONS = [
  { id:"sosmed", name:"📱 Posting Konten Sosmed", cost:20, minutes:30, desc:"Konten TikTok/IG. Lead dari digital, reputasi bisa naik.",
    run(){ const n = clamp(Math.round(rand(0,1.2) * brand().traffic * (0.6 + S.skills.digital*0.12)), 0, 2);
      if (n>0){ addLeads(n,"Sosmed / TikTok"); log("Kontenmu menghasilkan " + n + " lead baru.", "good"); }
      else log("Konten sepi hari ini. Coba hook yang lebih nendang.");
      if (Math.random()<0.3){ S.rep = clamp(S.rep+1,0,100); } gainXP(6); } },
  { id:"iklan", name:"📣 Pasang Iklan Sosmed", cost:15, minutes:30, desc:"Budget campaign bisa dipilih di HP. Hasil lead bervariasi, tidak ada jaminan closing.",
    run(){ if (!spendMoney(adBudget, "Iklan sosmed")){ log("Tabungan tidak cukup buat iklan.", "bad"); return false; }
      const cpl = 0.09 / (0.7 + S.skills.digital*0.12);
      const expected = (adBudget / cpl) * brand().traffic;
      const n = clamp(Math.round(expected * rand(0.7,1.3)), 1, 8);
      addLeads(n,"Iklan Sosmed", { quality: Math.round(S.skills.digital/2) });
      log("Iklan " + fmtRp(adBudget) + " jalan: " + n + " lead masuk lewat HP.", "good"); gainXP(6); } },
  { id:"showroom", name:"🏢 Jaga Showroom (Walk-in)", cost:25, minutes:60, desc:"Sambut tamu yang datang langsung. Gratis dan aman dari soft-lock.",
    run(){ setPosTo("dealer");
      if (S.tutorial && !S.tutorial.skipped && !S.tutorial.done && S.tutorial.step === 0 && activeLeads().length === 0){
        const lead = addLeads(1,"Walk-in Showroom", { tutorial:true, location:"dealer" })[0];
        S.selectedLeadId = lead.id;
        log("Walk-in tutorial masuk: " + lead.name + " mencari " + lead.model + ". Gali kebutuhannya dulu.", "good");
        tutorialAdvance("walkin");
        gainXP(8);
        return;
      }
      const n = clamp(Math.round(rand(0.2,1.2) * brand().traffic), 0, 2);
      if (n>0){ addLeads(n,"Walk-in Showroom", { location:"dealer" }); log(n + " tamu walk-in masuk pipeline.", "good"); }
      else log("Showroom sepi hari ini, belum ada walk-in.");
      gainXP(5); } },
  { id:"database", name:"🗂️ Follow-up Database Lama", cost:20, minutes:30, desc:"Hidupkan lagi lead dormant/lost yang sempat hilang.",
    run(){ const lost = S.leads.filter(l=>l.status==="lost" || l.status==="dormant");
      if (!lost.length){ log("Database masih kosong. Kumpulkan lead dulu lewat walk-in, pameran, atau iklan."); return false; }
      let revived = 0;
      for (const l of lost.slice(0,3)){
        if (Math.random() < 0.4 + S.skills.followup*0.06){
          l.status = "active"; l.stage = Math.max(l.stage,1); l.interest = clamp(l.interest+18,0,95);
          l.trust = clamp((l.trust||50)+5,0,100); l.patience = 5; l.lastMsg = "Lead lama aktif lagi dari database."; revived++;
        }
      }
      log(revived ? revived + " lead lama hidup lagi dari database." : "Database lama belum ada yang nyangkut.", revived ? "good" : "");
      gainXP(5); } },
  { id:"fleet", name:"🏭 Door-to-Door Fleet", cost:30, minutes:60, desc:"Butuh Level 4. Incar pembelian perusahaan.",
    run(){ if (S.level < 4){ log("Fitur fleet terbuka di Level 4.", "bad"); return false; }
      setPosTo("coworking");
      if (Math.random() < 0.5 + S.skills.jaringan*0.05){ const l = addLeads(1,"Fleet / Kantor", { location:"coworking" })[0];
        l.typeId = "fleet"; l.units = randInt(2,4); l.paymentPref = "fleet";
        log("Perusahaan " + l.name + " berminat fleet " + l.units + " unit!", "good"); }
      else log("Kunjungan fleet belum membuahkan hasil.");
      gainXP(8); } },
  { id:"wisata", name:"📸 Konten di Area Wisata", cost:20, minutes:45, desc:"Buat konten di spot wisata. Lead + reputasi.",
    run(){ setPosTo("wisata"); const n = clamp(Math.round(rand(0.4,1.4) * (0.7 + S.skills.digital*0.15)), 1, 2);
      addLeads(n,"Area Wisata", { location:"wisata" }); S.rep = clamp(S.rep+1,0,100);
      log("Konten wisata jadi: " + n + " lead masuk, reputasi naik.", "good"); gainXP(6); } },
  { id:"coaching", name:"👥 Coaching Tim", cost:25, minutes:45, desc:"Khusus SPV ke atas. Naikkan performa tim bulan ini.",
    run(){ if (rank().team === 0){ log("Kamu belum punya tim. Naik SPV dulu.", "bad"); return false; }
      S.teamBoost += 1; log("Tim makin semangat. Boost performa bulan ini: +" + (S.teamBoost*5) + "%.", "good"); gainXP(6); } }
];

function doProspect(id){
  const act = PROSPECT_ACTIONS.find(a=>a.id===id);
  if (!act || S.fired) return;
  if (!spendEnergy(act.cost, act.minutes || 30)) { render(); return; }
  const ok = act.run();
  if (ok === false) refundSpend(act.cost); else bump("prospect");
  saveGame(); render();
}

function doBroadcast(){
  if (!S || S.fired) return;
  if (!spendEnergy(15, 30)) return render();
  let revived = 0;
  for (const l of activeLeads()){ l.interest = clamp(l.interest+3,0,100); l.lastMsg = "Dapat broadcast promo " + brand().name + "."; }
  for (const l of S.leads.filter(x=>x.status==="lost" || x.status==="dormant").slice(0,3)){
    if (revived < 2 && Math.random() < 0.35){
      l.status = "active"; l.stage = Math.max(l.stage,1); l.interest = clamp(l.interest+15,0,95);
      l.patience = 5; l.lastMsg = "Balas broadcast promo brand baru."; revived++;
    }
  }
  log("Broadcast promo terkirim ke semua lead." + (revived ? " " + revived + " lead lama ikut balas!" : ""), "good");
  gainXP(5); saveGame(); render();
}

/* ---------- Aksi ke Lead ---------- */
function leadAction(leadId, action){
  const lead = S.leads.find(l=>l.id===leadId);
  if (!lead || lead.status!=="active" || S.fired) return;
  const t = buyerType(lead);
  const sk = S.skills;
  S.selectedLeadId = lead.id;
  const mark = () => { if (!S.actedToday.includes(lead.id)) S.actedToday.push(lead.id); };
  const stop = (cost, msg, kind) => { refundSpend(cost); log(msg, kind || "bad"); saveGame(); render(); };

  if (action==="chat"){
    if (!spendEnergy(5, 10)) return render();
    mark(); bump("chat");
    const chance = 45 + sk.komunikasi*4 + (lead.trust-50)*0.2 + (lead.interest-50)*0.15;
    if (Math.random()*100 < chance){
      if (lead.stage===0) lead.stage = 1;
      lead.interest = clamp(lead.interest + randInt(4,9), 0, 100);
      lead.trust = clamp(lead.trust + randInt(2,5), 0, 100);
      lead.patience += 1;
      lead.lastMsg = "Membalas chat dan mulai terbuka soal kebutuhan.";
      log(lead.name + " (" + t.name + ") membalas chat. Minat " + lead.interest + "%, trust " + lead.trust + "%.", "good");
    } else { lead.patience -= 1; lead.trust = clamp(lead.trust-2,0,100); log(lead.name + " cuma read doang. Sabar, follow-up lagi besok."); }
    gainXP(3);
  }
  else if (action==="discover"){
    if (!spendEnergy(5, 15)) return render();
    mark();
    if (lead.stage===0) lead.stage = 1;
    if (!lead.revealed.need){
      lead.revealed.need = true;
      lead.trust = clamp(lead.trust+4,0,100);
      lead.interest = clamp(lead.interest+5,0,100);
      lead.lastMsg = "Kebutuhan terungkap: " + lead.needText + ".";
      log(lead.name + " cerita kebutuhannya: " + lead.needText + ".", "good");
    } else if (!lead.revealed.budget){
      lead.revealed.budget = true;
      lead.trust = clamp(lead.trust+3,0,100);
      lead.lastMsg = lead.paymentPref === "cash" ? "Budget cash sampai " + fmtRp(lead.maxDp) + "." : "Budget cicilan maksimal " + fmtRp(lead.maxInstallment) + "/bulan, DP sampai " + fmtRp(lead.maxDp) + ".";
      log(lead.name + " membuka budget: " + lead.lastMsg, "good");
    } else if (!lead.revealed.payment){
      lead.revealed.payment = true;
      lead.trust = clamp(lead.trust+2,0,100);
      lead.lastMsg = "Preferensi pembayaran: " + lead.paymentPref + ".";
      log(lead.name + " maunya pembayaran " + lead.paymentPref + ".", "good");
    } else {
      lead.trust = clamp(lead.trust+1,0,100);
      log(lead.name + " sudah cukup terbuka. Lanjut buat penawaran yang sesuai budget.");
    }
    if (lead.revealed.need && lead.revealed.budget){
      lead.stage = Math.max(lead.stage, 2);
      tutorialAdvance("discover");
    }
    gainXP(6);
  }
  else if (action==="followup"){
    if (!spendEnergy(5, 10)) return render();
    mark();
    bump("fu");
    if (lead.stage===0) lead.stage = 1;
    lead.fuCount = (lead.fuCount||0) + 1;
    const fuGain = Math.max(1, Math.round((randInt(3,7) + Math.round(sk.followup/2)) * Math.max(0.25, 1 - lead.fuCount*0.15)));
    lead.interest = clamp(lead.interest + fuGain, 0, 100);
    lead.trust = clamp(lead.trust+2,0,100);
    lead.patience += 1;
    lead.lastMsg = "Follow-up dibalas, minat naik.";
    log("Follow-up " + lead.name + ": minat " + lead.interest + "%, trust " + lead.trust + "%.", "good");
    gainXP(3);
  }
  else if (action==="meet"){
    if (!spendEnergy(8, 30)) return render();
    mark();
    lead.location = S.location;
    if (lead.stage===0 && Math.random()*100 < 60 + sk.komunikasi*4) lead.stage = 1;
    lead.interest = clamp(lead.interest + randInt(4,8), 0, 100);
    lead.trust = clamp(lead.trust+5,0,100);
    lead.patience += 1;
    lead.lastMsg = "Datang ketemu langsung di " + (LOCATIONS.find(x=>x.id===S.location)||{}).name + ".";
    log(lead.name + " datang ketemu langsung. Minat " + lead.interest + "%.", "good");
    gainXP(5);
  }
  else if (action==="testdrive"){
    if (!spendEnergy(15, 60)) return render();
    mark();
    if (lead.stage < 1) return stop(15, lead.name + " belum terkontak. Chat atau gali kebutuhan dulu.");
    const chance = 30 + sk.produk*4 + lead.interest*0.2 + lead.trust*0.1;
    if (Math.random()*100 < chance){
      lead.testDriveDone = true;
      if (lead.stage < 5) lead.stage = Math.max(lead.stage, 4);
      lead.patience += 1; lead.location = "sirkuit"; setPosTo("sirkuit"); bump("td");
      let gain = randInt(10,16);
      if (t.id==="hunter") gain = Math.round(gain/3);
      lead.interest = clamp(lead.interest + gain, 0, 100);
      lead.trust = clamp(lead.trust+4,0,100);
      lead.lastMsg = "Test drive selesai, kesan berkendara positif.";
      log("Test drive " + lead.name + " beres! Minat naik ke " + lead.interest + "%.", "good");
    } else { lead.patience -= 1; log(lead.name + " menunda test drive. Jadwal ulang ya."); }
    gainXP(10);
  }
  else if (action==="offer"){
    if (!spendEnergy(8, 20)) return render();
    mark();
    if (lead.stage < 1) return stop(8, lead.name + " belum terkontak. Chat dulu sebelum kirim penawaran.");
    const offer = bestOfferFor(lead);
    if (offer.affordable){
      lead.interest = clamp(lead.interest+8,0,100);
      lead.trust = clamp(lead.trust+5,0,100);
      lead.lastMsg = "Penawaran " + offer.model + " masuk budget.";
      log("Penawaran ke " + lead.name + ": " + offer.model + ", cicilan " + fmtRp(offer.installment) + "/bulan x" + offer.tenor + ". " + offer.reason, "good");
      tutorialAdvance("offer");
    } else {
      lead.interest = clamp(lead.interest-4,0,100);
      lead.trust = clamp(lead.trust-3,0,100);
      lead.lastMsg = "Penawaran belum masuk budget: " + offer.reason;
      log("Penawaran ke " + lead.name + " belum cocok: " + offer.reason + " Coba model lebih murah, tenor lebih panjang, atau diskon.", "bad");
    }
    gainXP(8);
  }
  else if (action==="simulasi"){
    if (!spendEnergy(8, 20)) return render();
    mark();
    lead.creditChecked = true;
    const chance = t.credit + sk.followup*2 + (lead.offer && lead.offer.affordable ? 8 : -8);
    lead.creditOk = Math.random()*100 < chance;
    if (lead.creditOk){ lead.interest = clamp(lead.interest+5,0,100); lead.trust = clamp(lead.trust+4,0,100);
      log("Cek kredit " + lead.name + ": leasing kasih lampu hijau awal.", "good"); }
    else { lead.interest = clamp(lead.interest-6,0,100); lead.trust = clamp(lead.trust-3,0,100);
      log("Cek kredit " + lead.name + ": data kredit bermasalah. Perlu DP lebih besar / penjamin.", "bad"); }
    gainXP(5);
  }
  else if (action==="appraisal"){
    if (!spendEnergy(15, 45)) return render();
    mark();
    lead.appraisalDone = true;
    const gain = t.id==="tukartambah" ? randInt(10,16) : randInt(3,6);
    lead.interest = clamp(lead.interest + gain, 0, 100);
    lead.trust = clamp(lead.trust+4,0,100);
    log("Appraisal mobil lama " + lead.name + " selesai. Minat " + lead.interest + "%.", "good");
    gainXP(5);
  }
  else if (action==="nego"){
    if (!spendEnergy(12, 30)) return render();
    mark();
    if (lead.stage < 2) return stop(12, lead.name + " belum qualified. Gali kebutuhan dan budget dulu.");
    lead.negotiated = true;
    const demand = Math.round((t.nego/100) * lead.price * 0.06 * (1 - sk.nego*0.04));
    lead.discount = Math.max(lead.discount, demand);
    const offer = lead.offer ? makeOffer(lead, lead.offer.model, lead.offer.dpPct, lead.offer.tenor, lead.discount) : bestOfferFor(lead);
    lead.interest = clamp(lead.interest + randInt(5,9), 0, 100);
    lead.trust = clamp(lead.trust+3,0,100);
    lead.patience += 1;
    log("Negosiasi " + lead.name + ": diskon " + fmtRp(lead.discount) + ", cicilan jadi " + fmtRp(offer.installment) + "/bulan. " + offer.reason);
    gainXP(8);
  }
  else if (action==="spk"){
    if (!spendEnergy(15, 30)) return render();
    mark();
    if (lead.stage < 3) return stop(15, lead.name + " belum dapat penawaran. Buat penawaran dulu.");
    if (!lead.offer) bestOfferFor(lead);
    if (!lead.offer.affordable) return stop(15, lead.name + " belum bisa booking: " + lead.offer.reason);
    if (stockFor(lead.offer.model) < lead.units) return stop(15, "Stok " + lead.offer.model + " habis. Cek distribusi di Pelabuhan atau tawarkan model lain.");
    if (lead.interest < 65) return stop(15, lead.name + " belum cukup yakin buat booking (minat " + lead.interest + "%). Panaskan dulu.");
    let chance = (lead.interest-35)*0.9 + lead.trust*0.25 - t.nego*0.2 + sk.nego*3 + sk.komunikasi*1.5;
    if (t.id==="tukartambah" && !lead.appraisalDone) chance -= 20;
    if (lead.creditOk === false) chance -= 10;
    if (Math.random()*100 < chance){
      S.stock[lead.offer.model] = stockFor(lead.offer.model) - lead.units;
      lead.stockReserved = true;
      lead.stage = (lead.paymentPref === "cash" || lead.creditOk === true) ? 7 : 6;
      bump("spk");
      log("Booking/SPK! " + lead.name + " pesan " + lead.offer.model + (lead.units>1 ? " x" + lead.units : "") + ". Unit belum dihitung terjual sampai delivery.", "good");
      gainXP(25);
      tutorialAdvance("booking");
    } else { lead.patience -= 2; lead.trust = clamp(lead.trust-2,0,100); log(lead.name + " masih mikir-mikir soal booking. Jangan menyerah."); }
  }
  else if (action==="finance"){
    if (!spendEnergy(10, 30)) return render();
    mark();
    if (lead.stage !== 6) return stop(10, lead.name + " tidak sedang finance pending.");
    lead.financeAttempts = (lead.financeAttempts||0) + 1;
    let chance = t.credit + sk.followup*2 + lead.financeAttempts*8 + (S.dailyFlags.leasingConsult ? 15 : 0);
    if (lead.offer && lead.offer.dpAmount >= lead.maxDp*0.9) chance += 5;
    if (Math.random()*100 < chance){
      lead.creditChecked = true; lead.creditOk = true; lead.stage = 7;
      lead.trust = clamp(lead.trust+5,0,100);
      log("Kredit " + lead.name + " approved. Unit siap delivery.", "good");
      gainXP(15);
    } else if (lead.financeAttempts >= 3 && Math.random() < 0.3){
      lead.status = "cancelled";
      if (lead.stockReserved){ S.stock[lead.offer.model] = stockFor(lead.offer.model) + lead.units; lead.stockReserved = false; }
      S.rep = clamp(S.rep-2,0,100);
      log("Booking " + lead.name + " batal karena kredit ditolak berulang. Stok dilepas lagi.", "bad");
    } else {
      lead.creditChecked = true; lead.creditOk = false;
      log("Kredit " + lead.name + " belum approved. Coba naikkan DP atau leasing alternatif.", "bad");
      gainXP(5);
    }
  }
  else if (action==="dpnaik"){
    if (!spendEnergy(5, 15)) return render();
    mark();
    if (lead.stage !== 6 || !lead.offer) return stop(5, lead.name + " tidak sedang finance pending.");
    const offer = makeOffer(lead, lead.offer.model, Math.min(50, lead.offer.dpPct+10), lead.offer.tenor, lead.discount);
    lead.stage = 6;
    if (offer.affordable){ lead.interest = clamp(lead.interest+3,0,100); log("DP " + lead.name + " dinaikkan. Cicilan jadi " + fmtRp(offer.installment) + "/bulan, peluang approval naik.", "good"); }
    else { lead.trust = clamp(lead.trust-4,0,100); log("DP naik tapi " + offer.reason + " Customer mulai keberatan.", "bad"); }
    gainXP(5);
  }
  else if (action==="do"){
    if (!spendEnergy(15, 60)) return render();
    mark();
    if (lead.stage !== 7) return stop(15, lead.name + " belum Ready DO. Selesaikan booking dan finance dulu.");
    let chance = 70 + sk.followup*2 + (S.doBoost||0) + (S.doBoostDay === S.month*100 + S.day ? 10 : 0) + lead.trust*0.1;
    if (!lead.stockReserved && stockFor(lead.model) < lead.units) chance -= 30;
    if (Math.random()*100 < chance){
      if (!lead.stockReserved) S.stock[lead.model] = stockFor(lead.model) - lead.units;
      lead.status = "done"; lead.delivered = true; bump("do");
      S.units += lead.units; S.totalUnitsCareer += lead.units;
      const discFactor = clamp(1 - (lead.discount / Math.max(lead.price,1)) * 2.5, 0.4, 1);
      const comm = lead.units * rank().commission * brand().commission * discFactor;
      S.commissionEarned += comm;
      S.commissionPaidMonth = (S.commissionPaidMonth||0) + comm;
      addMoney(comm, "Komisi delivery " + lead.model);
      S.rep = clamp(S.rep + 2, 0, 100);
      log("Delivery! " + lead.model + " terkirim ke " + lead.name + ". Komisi masuk " + fmtRp(comm) + ".", "good");
      gainXP(60);
      tutorialAdvance("delivery");
    } else if (Math.random() < 0.15){
      lead.status = "cancelled";
      if (lead.stockReserved){ S.stock[lead.model] = stockFor(lead.model) + lead.units; lead.stockReserved = false; }
      S.rep = clamp(S.rep-2,0,100);
      log("Delivery " + lead.name + " batal: unit/kredit bermasalah. Stok dilepas lagi.", "bad");
    } else { lead.patience -= 2; log("Delivery " + lead.name + " tertunda: stok/leasing belum beres. Coba lagi besok."); }
  }
  saveGame(); render();
}

/* ---------- Hari & Event ---------- */
const EVENTS = [
  { run(){ S.rep = clamp(S.rep+3,0,100); log("Konten review unitmu viral kecil-kecilan. Reputasi naik.", "good"); } },
  { run(){ const l = pick(activeLeads()); if (l){ l.interest = clamp(l.interest+12,0,100); log("Promo pabrikan keluar! Minat " + l.name + " naik.", "good"); } } },
  { run(){ S.energy = clamp(S.energy-15,0,100); log("Briefing atasan molor 2 jam. Energi terkuras."); } },
  { run(){ const l = pick(activeLeads()); if (l){ l.patience -= 2; log("Unit warna pilihan " + l.name + " lagi indent. Dia mulai gelisah.", "bad"); } } },
  { run(){ addLeads(1,"Referensi Teman"); log("Customer lama merekomendasikan temannya. Lead baru masuk!", "good"); } },
  { run(){ S.rep = clamp(S.rep-3,0,100); log("Ada komplain di Google Review soal respons lambat. Reputasi turun.", "bad"); } }
];

function endDay(){
  if (S.fired) return;
  const living = Math.min(S.money, CONFIG.livingCostPerDay);
  if (living > 0){
    addMoney(-living, "Biaya hidup harian");
    S.livingPaidMonth = (S.livingPaidMonth||0) + living;
  }
  if (living < CONFIG.livingCostPerDay) log("Biaya hidup hari ini belum terbayar penuh. Walk-in dan pameran pasar tetap gratis buat bangkit.");
  for (const lead of activeLeads()){
    if (lead.location === "sirkuit") lead.location = "dealer";
    lead.daysOld++; lead.patience--;
    if (!S.actedToday.includes(lead.id)) lead.interest = clamp(lead.interest-3,0,100);
    const t = buyerType(lead);
    if (lead.patience <= 0){
      if (Math.random()*100 < t.ghost + 25){
        lead.status = Math.random() < 0.45 ? "dormant" : "lost";
        if (lead.stockReserved){ S.stock[lead.model] = stockFor(lead.model) + lead.units; lead.stockReserved = false; }
        log(lead.name + " (" + t.name + ") " + (lead.status === "dormant" ? "jadi dormant, bisa dihidupkan lagi dari database." : "ghosting. Lead hilang."), "bad");
      } else lead.patience = 2;
    }
  }
  if (rank().team > 0){
    const daily = Math.random() < 0.55 ? randInt(0, Math.max(1, Math.round(rank().team*0.25))) : 0;
    if (daily>0){ S.teamUnitsSoFar += daily; log("Tim kamu DO " + daily + " unit hari ini. Total tim bulan ini: " + S.teamUnitsSoFar + "."); }
  }
  if (S.day % 7 === 0){
    const model = pick(brand().models);
    S.stock[model.name] = stockFor(model.name) + 1;
    log("Distribusi mingguan: stok " + model.name + " bertambah 1 unit.", "good");
  }
  if (Math.random() < 0.25) pick(EVENTS).run();
  S.actedToday = [];
  S.dailyStats = { fu:0, td:0, spk:0, do:0, prospect:0, chat:0 };
  S.claimedMissions = [];
  S.dailyFlags = {};
  S.day++;
  S.energy = S.maxEnergy || CONFIG.maxEnergy;
  S.minute = CONFIG.dayStartMinute;
  setPosTo("rumah");
  if (S.day > 30){ endMonth(); }
  else log("— Hari " + S.day + ", Bulan " + S.month + " —");
  saveGame(); render();
}

/* ---------- Akhir Bulan: gaji, target, SP, promosi, pecat ---------- */
function endMonth(){
  const r = rank();
  if (r.team > 0){
    const expected = r.team * 3.2 * Math.sqrt(brand().traffic) * (1 + S.teamBoost*0.05);
    const teamFinal = Math.max(S.teamUnitsSoFar, Math.round(expected * rand(0.75,1.15)));
    S.teamUnitsSoFar = teamFinal;
  }
  const units = totalUnits();
  const target = monthTarget();
  const hit = units >= target;
  const override = S.teamUnitsSoFar * r.override * brand().commission;
  const bonus = hit ? r.salary * 0.2 : 0;
  const income = r.salary + override + bonus;
  const expenses = CONFIG.monthlyBills;
  addMoney(income, "Gaji, override, dan bonus akhir bulan");
  addMoney(-expenses, "Tagihan bulanan");

  const report = { month:S.month, units, target, hit, salary:r.salary, commission:S.commissionEarned,
    commissionPaid:S.commissionPaidMonth||0, livingPaid:S.livingPaidMonth||0,
    override, bonus, expenses, income, rank:r.name, brand:brand().name, teamUnits:S.teamUnitsSoFar };
  S.history.unshift(report);

  let verdict = "";
  let firedNow = false, promotedNow = false;

  if (S.rankIdx === 0){
    S.probationMonths++; S.probationUnits += units;
    if (!hit){ S.sp++; verdict = "Target probation meleset. Kena SP" + S.sp + ". Dua SP selama probation = gagal."; }
    else verdict = "Target probation tercapai. Pertahankan!";
    if (S.sp >= 2) firedNow = true;
    else if (S.probationMonths >= 3){
      if (S.probationUnits >= 9){ S.rankIdx = 1; promotedNow = true; S.sp = 0; verdict = "Probation lulus! Resmi jadi Sales Consultant."; }
      else firedNow = true;
    }
  } else {
    if (hit){
      S.streak++;
      if (S.sp > 0) S.sp--;
      S.rep = clamp(S.rep+3,0,100); gainXP(50);
      verdict = "Target tercapai! Streak " + S.streak + " bulan.";
      const next = PROMO_REQ[S.rankIdx+1];
      if (S.rankIdx < RANKS.length-1 && next && S.streak >= next.streak && S.level >= next.level && S.rep >= next.rep){
        S.rankIdx++; promotedNow = true; S.streak = 0;
        verdict = "PROMOSI! Kamu naik jadi " + rank().name + "!";
      }
    } else {
      S.streak = 0; S.sp++; S.rep = clamp(S.rep-3,0,100);
      verdict = "Target meleset. Kena SP" + S.sp + ". Tiga SP = dipecat.";
      if (S.sp >= 3) firedNow = true;
    }
  }
  report.verdict = verdict;

  S.month++; S.day = 1; S.energy = S.maxEnergy || CONFIG.maxEnergy; S.minute = CONFIG.dayStartMinute;
  S.units = 0; S.teamUnitsSoFar = 0; S.commissionEarned = 0; S.commissionPaidMonth = 0; S.livingPaidMonth = 0; S.teamBoost = 0; S.doBoost = 0;
  for (const l of S.leads) if (l.status==="active") l.patience = Math.max(l.patience, 3);

  if (firedNow){ S.fired = true; }
  saveGame();
  showMonthReport(report, firedNow, promotedNow);
}

/* ---------- Pindah Brand / Cari Kerja ---------- */
function applyToBrand(brandId, voluntary){
  const b = BRANDS.find(x=>x.id===brandId);
  if (!b) return;
  if (S.rep < b.reqRep){ log(b.name + " butuh reputasi minimal " + b.reqRep + ". Reputasimu " + S.rep + ".", "bad"); render(); return; }
  const chance = clamp(55 + S.rep*0.3 + S.level*2 - b.reqRep*0.4, 15, 95);
  if (Math.random()*100 < chance){
    S.brandId = brandId; S.fired = false; S.sp = 0; S.streak = 0;
    S.rankIdx = S.level >= 6 ? 1 : 0;
    S.probationMonths = 0; S.probationUnits = 0;
    S.month = 1; S.day = 1; S.energy = S.maxEnergy || CONFIG.maxEnergy; S.minute = CONFIG.dayStartMinute;
    S.units = 0; S.teamUnitsSoFar = 0; S.commissionEarned = 0; S.commissionPaidMonth = 0; S.livingPaidMonth = 0; S.teamBoost = 0;
    initStock();
    let carried = 0;
    for (const l of S.leads){
      const nearest = b.models.reduce((best,m)=> Math.abs(m.price-l.price) < Math.abs(best.price-l.price) ? m : best, b.models[0]);
      l.model = nearest.name; l.price = nearest.price;
      if (l.status==="active"){
        if (l.stage >= 5){ l.stage = 3; l.stockReserved = false; }
        l.offer = null;
        l.interest = clamp(l.interest-8,0,100); l.patience = Math.max(l.patience,4);
        l.lastMsg = "Brand baru: " + b.name + ". Perlu ditawari ulang."; carried++;
      }
    }
    setPosTo("rumah"); S.selectedLeadId = null;
    if (!voluntary) S.rep = clamp(S.rep-5,0,100);
    log("Diterima di " + b.name + " sebagai " + rank().name + ". Database lead kebawa: " + carried + " lead aktif bisa ditawari brand baru, termasuk tukar tambah. Target: " + monthTarget() + " unit/bulan.", "good");
    hideModal();
  } else {
    log("Lamaran ke " + b.name + " ditolak. Coba brand lain.", "bad");
    showJobMarket(voluntary);
    return;
  }
  saveGame(); render();
}

function spendSkillPoint(skill){
  if (S.skillPoints <= 0) return;
  if (S.skills[skill] >= 10) return;
  S.skills[skill]++; S.skillPoints--;
  log("Skill " + skill + " naik ke " + S.skills[skill] + ".", "good");
  saveGame(); render();
}

/* ---------- Save / Load ---------- */
function saveGame(){
  if (typeof localStorage === "undefined" || !S) return;
  try {
    const payload = JSON.stringify({ version:2, S, leadSeq, savedAt:Date.now() });
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev) localStorage.setItem(SAVE_BACKUP_KEY, prev);
    localStorage.setItem(SAVE_KEY, payload);
  } catch(e){}
}
function migrateState(data){
  const isOld = !data.version || data.version < 2;
  S = data.S || data;
  leadSeq = data.leadSeq || 100;
  const OLD_LOC = { showroom:"dealer", testdrive:"sirkuit", kantor:"coworking" };
  const OLD_STAGE = { 0:0, 1:1, 2:4, 3:3, 4:5 };
  S.location = OLD_LOC[S.location] || S.location || "rumah";
  S.selectedLeadId = S.selectedLeadId || null;
  S.view = ["beranda","map","aktivitas","customer","inventori","karier","event"].includes(S.view) ? S.view : "beranda";
  S.maxEnergy = S.maxEnergy || CONFIG.maxEnergy;
  S.minute = S.minute || CONFIG.dayStartMinute;
  S.doBoost = S.doBoost || 0; S.doBoostDay = S.doBoostDay || 0; S.dailyFlags = S.dailyFlags || {};
  S.ledger = S.ledger || [];
  S.exhibitionDay = S.exhibitionDay || {};
  S.exhibitionHistory = S.exhibitionHistory || [];
  S.livingPaidMonth = S.livingPaidMonth || 0;
  S.commissionPaidMonth = S.commissionPaidMonth || 0;
  if (!S.tutorial) S.tutorial = (S.level > 1 || (S.leads||[]).length > 0) ? { step:6, skipped:true, done:true } : { step:0, skipped:false, done:false };
  const pin0 = LOCATIONS.find(x=>x.id===S.location);
  S.mapX = (typeof S.mapX === "number") ? S.mapX : (pin0 ? pin0.x : 62);
  S.mapY = (typeof S.mapY === "number") ? S.mapY : (pin0 ? pin0.y : 78);
  S.dailyStats = S.dailyStats || { fu:0, td:0, spk:0, do:0, prospect:0, chat:0 };
  S.claimedMissions = S.claimedMissions || []; S.promoDay = S.promoDay || 0;
  if (!S.stock) initStock();
  for (const l of (S.leads||[])){
    l.location = OLD_LOC[l.location] || l.location || SOURCE_LOCATION[l.source] || "phone";
    l.fuCount = l.fuCount || 0;
    l.lastMsg = l.lastMsg || "";
    if (isOld){
      l.stage = OLD_STAGE[l.stage] != null ? OLD_STAGE[l.stage] : l.stage;
      if (l.status === "done") l.stage = 7;
      else if (l.stage === 5) l.stage = l.creditOk === true ? 7 : 6;
    }
    const profile = PERSONA_PROFILE[l.typeId] || PERSONA_PROFILE.serius;
    l.trust = l.trust == null ? profile.trust : l.trust;
    l.urgency = l.urgency == null ? profile.urgency : l.urgency;
    l.paymentPref = l.paymentPref || profile.payment;
    l.vehicleNeed = l.vehicleNeed || profile.vehicleNeed;
    l.needText = l.needText || profile.need;
    l.maxInstallment = l.maxInstallment || Math.round(rand(profile.installment[0], profile.installment[1]) * 10) / 10;
    l.maxDp = l.maxDp || Math.round(rand(profile.dp[0], profile.dp[1]));
    l.revealed = l.revealed || { need:l.stage>=2, budget:l.stage>=3, payment:l.stage>=2 };
    l.financeAttempts = l.financeAttempts || 0;
    l.testDriveDone = l.testDriveDone || l.stage >= 4;
    l.stockReserved = l.stockReserved || (l.status === "active" && l.stage >= 5);
    if (l.stockReserved) S.stock[l.model] = Math.max(0, stockFor(l.model) - (l.units||1));
    if (l.status === "active" && l.stage >= 3 && !l.offer){
      const keepStage = l.stage;
      bestOfferFor(l);
      l.stage = keepStage;
    }
  }
  return true;
}
function loadGame(){
  if (typeof localStorage === "undefined") return false;
  for (const key of [SAVE_KEY, SAVE_BACKUP_KEY, OLD_SAVE_KEY]){
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      return migrateState(JSON.parse(raw));
    } catch(e){}
  }
  return false;
}
function resetGame(){
  if (typeof localStorage !== "undefined"){
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(SAVE_BACKUP_KEY);
    localStorage.removeItem(OLD_SAVE_KEY);
  }
  S = null;
}

/* ---------- Gerak di Map ---------- */
function setPosTo(locId){
  const l = LOCATIONS.find(x=>x.id===locId);
  if (!l) return;
  S.mapX = l.x; S.mapY = l.y; S.location = locId;
}
function updateLocationFromPos(){
  const near = LOCATIONS.find(l=>Math.hypot(l.x-S.mapX, l.y-S.mapY) <= 7);
  S.location = near ? near.id : "jalan";
}
function moveTo(x, y){
  if (!S || S.fired) return;
  x = clamp(x, 2, 98); y = clamp(y, 4, 96);
  const dist = Math.hypot(x-S.mapX, y-S.mapY);
  const cost = Math.min(5, Math.round(dist/18));
  const minutes = dist > 0 ? clamp(Math.round(dist*0.35), 5, 30) : 0;
  if (!spendEnergy(cost, minutes)) return render();
  S.mapX = x; S.mapY = y;
  updateLocationFromPos();
  saveGame(); render();
}

function moveStep(dx, dy){ moveTo(S.mapX+dx, S.mapY+dy); }
function mapClick(event){
  const rect = event.currentTarget.getBoundingClientRect();
  moveTo((event.clientX-rect.left)/rect.width*100, (event.clientY-rect.top)/rect.height*100);
}
function dayKey(){ return S.month*100 + S.day; }
function doLocationAction(id){
  if (!S || S.fired) return;
  const lead = S.leads.find(l=>l.id===S.selectedLeadId && l.status==="active");
  if (id==="tidur"){ endDay(); return; }
  if (id==="leasing"){
    if (!lead){ log("Pilih lead dulu di HP atau klik customer, baru konsultasi leasing."); render(); return; }
    if (!spendEnergy(10, 30)) return render();
    S.dailyFlags.leasingConsult = true;
    lead.creditChecked = true;
    lead.creditOk = Math.random()*100 < buyerType(lead).credit + 25 + S.skills.followup*2;
    if (lead.creditOk){ lead.interest = clamp(lead.interest+5,0,100); log("Konsultasi leasing " + lead.name + ": peluang approval bagus!", "good"); }
    else log("Konsultasi leasing " + lead.name + ": masih perlu DP lebih besar / penjamin.", "bad");
    gainXP(3);
  }
  else if (id==="training"){
    if ((S.dailyFlags.train||0) >= 2){ log("Training hari ini sudah cukup. Besok lagi."); render(); return; }
    if (!spendEnergy(20, 60)) return render();
    if (!spendMoney(0.3, "Training skill")){ refundSpend(20); log("Tabungan tidak cukup buat training.", "bad"); render(); return; }
    S.dailyFlags.train = (S.dailyFlags.train||0)+1;
    gainXP(40); log("Training selesai: +40 XP.", "good");
  }
  else if (id==="observasi"){
    if (!spendEnergy(10, 30)) return render();
    if (Math.random() < 0.5){ S.rep = clamp(S.rep+1,0,100); log("Observasi pasar: kamu paham tren pembeli. Reputasi naik.", "good"); }
    if (Math.random() < 0.3){ addLeads(1,"Pasar"); log("Ngobrol di pasar, dapat 1 lead baru!", "good"); }
    gainXP(3);
  }
  else if (id==="istirahat"){
    if (S.dailyFlags.taman){ log("Sudah istirahat di taman hari ini."); render(); return; }
    S.dailyFlags.taman = true; S.energy = clamp(S.energy+15, 0, S.maxEnergy||100);
    log("Istirahat di taman: energi +15.", "good");
  }
  else if (id==="makan"){
    if (!spendMoney(0.1, "Makan")){ log("Tabungan tidak cukup buat makan.", "bad"); render(); return; }
    S.energy = clamp(S.energy+30, 0, S.maxEnergy||100);
    log("Makan enak: energi +30.", "good");
  }
  else if (id==="gym"){
    if ((S.maxEnergy||100) >= 150){ log("Stamina sudah maksimal."); render(); return; }
    if (!spendEnergy(20, 60)) return render();
    S.maxEnergy = (S.maxEnergy||100) + 5;
    log("Latihan gym: energi maksimal naik jadi " + S.maxEnergy + ".", "good"); gainXP(5);
  }
  else if (id==="bengkel"){
    if (!spendEnergy(10, 30)) return render();
    if (!spendMoney(0.2, "Aksesoris & persiapan unit")){ refundSpend(10); log("Tabungan tidak cukup buat aksesoris.", "bad"); render(); return; }
    S.doBoost = 10;
    log("Unit disiapkan + aksesoris: peluang DO naik bulan ini.", "good");
  }
  else if (id==="distribusi"){
    if (!spendEnergy(10, 30)) return render();
    S.doBoostDay = dayKey();
    const model = pick(brand().models);
    S.stock[model.name] = stockFor(model.name) + 1;
    log("Distribusi unit lancar: stok " + model.name + " +1, peluang delivery naik hari ini.", "good");
  }
  else if (id==="camping"){
    if (S.dailyFlags.camping){ log("Sudah healing hari ini."); render(); return; }
    if (!spendMoney(0.2, "Camping / healing")){ log("Tabungan tidak cukup buat camping.", "bad"); render(); return; }
    S.dailyFlags.camping = true;
    S.energy = S.maxEnergy||100; S.rep = clamp(S.rep+2,0,100);
    log("Healing di camping ground: energi penuh, reputasi naik.", "good");
  }
  else if (id==="apartemen"){
    if (!spendMoney(5, "Upgrade hunian")){ log("Upgrade hunian butuh Rp 5 jt. Tabungan belum cukup.", "bad"); render(); return; }
    S.rep = clamp(S.rep+5,0,100);
    log("Hunian di-upgrade. Reputasi naik +5.", "good");
  }
  else if (id==="menara"){
    if (S.level < 10){ log("Menara View terkunci. Butuh Level 10 (kamu Level " + S.level + ").", "bad"); render(); return; }
    if (S.dailyFlags.menara){ log("Sudah naik menara hari ini."); render(); return; }
    S.dailyFlags.menara = true; S.rep = clamp(S.rep+3,0,100); gainXP(10);
    log("Pemandangan dari Menara View: reputasi +3, +10 XP.", "good");
  }
  saveGame(); render();
}

/* ---------- Render ---------- */
function el(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }

let phoneLeadId = null;
let phoneFilter = "all";
let phoneView = "tools";
let calcModelIdx = 0, calcDp = 20, calcTenor = 36, calcRate = 6.5;

const SHIRT_COLORS = { serius:"#38bdf8", pembanding:"#f59e0b", keluarga:"#4ade80", sultan:"#facc15",
  fleet:"#94a3b8", tukartambah:"#fb923c", kredit:"#f87171", fans:"#a78bfa", php:"#64748b", hunter:"#2dd4bf" };
const SKIN_TONES = ["#f2c79b","#e0ac7e","#c68863","#a9714b","#8d5a3b"];
const PROMOS = ["Promo Akhir Bulan: DP ringan mulai 15%","Bonus aksesoris & kaca film","Gratis servis berkala 3 tahun","Trade-in bonus spesial bulan ini","Cicilan ringan tenor sampai 5 tahun"];

function personSVG(shirt, skin, tie, size){
  const w = size || 54, h = Math.round(w*1.55);
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 54 84" aria-hidden="true">' +
    '<rect x="17" y="58" width="8" height="22" rx="3" fill="#1f2937"/><rect x="29" y="58" width="8" height="22" rx="3" fill="#1f2937"/>' +
    '<rect x="12" y="30" width="30" height="32" rx="8" fill="' + shirt + '"/>' +
    (tie ? '<path d="M27 32 L24 38 L27 52 L30 38 Z" fill="#dc2626"/>' : "") +
    '<circle cx="27" cy="17" r="11" fill="' + skin + '"/>' +
    '<path d="M16 15 a11 11 0 0 1 22 0 z" fill="#111827"/>' +
    '<circle cx="23" cy="18" r="1.4" fill="#111827"/><circle cx="31" cy="18" r="1.4" fill="#111827"/>' +
    '<path d="M23 22 q4 3 8 0" stroke="#111827" stroke-width="1.4" fill="none"/></svg>';
}
function salesmanSVG(size){ return personSVG("#f8fafc", "#e0ac7e", true, size); }
function customerSVG(lead, size){
  return personSVG(SHIRT_COLORS[lead.typeId] || "#38bdf8", SKIN_TONES[lead.id % SKIN_TONES.length], false, size);
}

function customerLine(lead){
  const t = buyerType(lead);
  if (lead.stage === 7) return "Unitnya sudah siap ya? Kapan bisa delivery?";
  if (lead.stage === 6) return "Kredit saya lagi diproses ya? Kabari kalau ada yang kurang.";
  if (lead.stage === 5) return "Booking sudah masuk. Lanjut proses berikutnya ya.";
  if (t.id === "pembanding" && lead.stage >= 3) return "Di dealer sebelah saya dikasih lebih murah lho. Bisa samain?";
  if (t.id === "sultan") return "Saya maunya cepat dan trim tertinggi. Cash, nggak pakai ribet.";
  if (t.id === "kredit") return "Cicilannya bisa dibuat ringan nggak? DP saya terbatas.";
  if (t.id === "tukartambah") return "Mobil lama saya dihargai berapa kalau tukar tambah?";
  if (t.id === "fleet") return "Kami butuh beberapa unit buat operasional kantor.";
  if (t.id === "php") return "Nanti saya kabari lagi ya...";
  if (t.id === "hunter" && lead.stage >= 4) return "Boleh coba test drive sekali lagi?";
  if (lead.stage === 0) return "Halo, saya tertarik " + lead.model + ". Masih ada unitnya?";
  if (lead.stage === 1) return "Boleh info harga, promo, dan simulasi cicilannya?";
  if (lead.stage === 2) return "Kebutuhan saya sudah jelas. Tolong buatkan penawaran yang masuk budget.";
  if (lead.stage === 3) return lead.offer && lead.offer.affordable ? "Penawarannya masuk akal. Lanjut bahas booking yuk." : "Angkanya masih berat buat saya. Ada opsi lain?";
  if (lead.stage === 4) return "Test drive-nya enak juga. Lanjut bahas harga yuk.";
  return "Kalau angkanya cocok, saya serius ambil unit ini.";
}

function setView(v){ S.view = v; saveGame(); render(); }
function goLocation(id){
  const l = LOCATIONS.find(x=>x.id===id);
  if (!l) return;
  S.view = "map";
  moveTo(l.x, l.y);
  const here = activeLeads().find(x=>x.location===id);
  if (here) S.selectedLeadId = here.id;
  render();
}
function selectLead(id){ S.selectedLeadId = id; saveGame(); render(); }
function phoneOpen(id){ phoneLeadId = id; phoneView = "chat"; S.selectedLeadId = id; render(); }
function phoneBack(){ phoneLeadId = null; render(); }
function setPhoneFilter(f){ phoneFilter = f; phoneLeadId = null; render(); }
function setPhoneView(v){
  const prev = phoneView;
  phoneView = v;
  phoneLeadId = null;
  if (typeof history !== "undefined" && v !== "tools" && prev === "tools") history.pushState({ phone:v }, "");
  render();
}
function setCalc(field, value){
  if (field==="model") calcModelIdx = parseInt(value,10)||0;
  if (field==="dp") calcDp = parseInt(value,10)||20;
  if (field==="tenor") calcTenor = parseInt(value,10)||36;
  if (field==="rate") calcRate = parseFloat(value)||6.5;
  render();
}

function kirimSimulasi(){
  const lead = S.leads.find(l=>l.id===(phoneLeadId||S.selectedLeadId) && l.status==="active");
  const model = brand().models[calcModelIdx] || brand().models[0];
  const c = hitungCicilan(model.price, calcDp, calcTenor, calcRate/100);
  if (!lead){ log("Simulasi " + model.name + ": DP " + fmtRp(c.dp) + ", cicilan " + fmtRp(c.cicilan) + "/bulan x" + calcTenor + ". Pilih lead di Chat Customer buat kirim simulasinya."); render(); return; }
  if (lead.stage < 1){ log(lead.name + " belum terkontak. Chat dulu sebelum kirim simulasi.", "bad"); render(); return; }
  const offer = makeOffer(lead, model.name, calcDp, calcTenor, lead.discount || 0);
  if (offer.affordable){
    lead.interest = clamp(lead.interest+5,0,100);
    lead.trust = clamp(lead.trust+3,0,100);
    lead.lastMsg = "Simulasi terkirim dan masuk budget.";
    log("Simulasi terkirim ke " + lead.name + ": " + model.name + " DP " + fmtRp(offer.dpAmount) + ", cicilan " + fmtRp(offer.installment) + "/bulan x" + calcTenor + ".", "good");
    tutorialAdvance("offer");
  } else {
    lead.lastMsg = "Simulasi belum masuk budget: " + offer.reason;
    log("Simulasi ke " + lead.name + " belum cocok: " + offer.reason, "bad");
  }
  saveGame(); render();
}

function leadButtons(lead, direct){
  const t = buyerType(lead);
  let h = "";
  const b = (action,label) => '<button class="btn small" onclick="leadAction(' + lead.id + ',\'' + action + '\')">' + label + "</button>";
  const needsDiscovery = !lead.revealed.need || !lead.revealed.budget || !lead.revealed.payment;
  if (direct){
    h += lead.stage===0 ? b("chat","🗣️ Ngobrol") : b("followup","🗣️ Ngobrol Lagi");
    if (needsDiscovery) h += b("discover","🔎 Gali Kebutuhan");
    if (lead.stage>=1 && lead.stage<5) h += b("offer","🧾 Buat Penawaran");
    if (lead.stage>=1 && lead.stage<5) h += b("testdrive","🚗 Test Drive");
    if (t.id==="tukartambah" && !lead.appraisalDone) h += b("appraisal","🔄 Appraisal TT");
    if (lead.stage>=2 && lead.stage<5) h += b("nego","🤝 Negosiasi");
    if (lead.stage>=3 && lead.stage<5) h += b("spk","✍️ Booking/SPK");
    if (lead.stage===6) h += b("finance","🏦 Ajukan Kredit") + b("dpnaik","⬆️ Naikkan DP");
    if (lead.stage===7) h += b("do","🔑 Delivery");
  } else {
    if (lead.stage===0) h += b("chat","💬 Chat WA");
    if (needsDiscovery) h += b("discover","🔎 Gali Kebutuhan");
    h += b("followup","🔁 Follow-up");
    if (lead.stage>=1 && lead.stage<5) h += b("offer","🧾 Penawaran");
    if (!lead.creditChecked) h += b("simulasi","🏦 Cek Kredit");
    if (lead.location !== S.location) h += b("meet","📍 Ajak Ketemu");
    if (t.id==="tukartambah" && !lead.appraisalDone) h += b("appraisal","🔄 Appraisal TT");
    if (lead.stage>=3 && lead.stage<5) h += b("spk","✍️ Booking/SPK");
    if (lead.stage===6) h += b("finance","🏦 Ajukan Kredit") + b("dpnaik","⬆️ Naikkan DP");
    if (lead.stage===7) h += b("do","🔑 Delivery");
  }
  return h;
}

function renderBottomNav(){
  const items = [
    ["beranda","🏠","Beranda"],["map","🗺️","Map"],["customer","👥","Customer"],
    ["inventori","🚗","Inventori"],["karier","🏆","Karier"],["event","🎁","Event"]
  ];
  const newCount = activeLeads().filter(l=>l.stage===0).length;
  el("bottomNav").innerHTML = items.map(([v,icon,label]) =>
    '<button class="nav-item' + (S.view===v ? " active" : "") + '" onclick="setView(\'' + v + '\')">' + icon + "<span>" + label +
    (v==="customer" && newCount ? ' <span class="nav-badge">' + newCount + "</span>" : "") + "</span></button>"
  ).join("") + '<button class="nav-run" onclick="endDay()">📅 Jalankan Hari Ini ▶</button>';
}

let prevMapX = null, prevMapY = null;
let mapZoom = 1;
function setMapZoom(delta){ mapZoom = clamp(Math.round((mapZoom + delta)*10)/10, 1, 1.8); render(); }

function locationActionsHTML(locId){
  const b = (fn,label) => '<button class="btn small" onclick="' + fn + '">' + label + "</button>";
  const lead = S.leads.find(l=>l.id===S.selectedLeadId && l.status==="active");
  switch(locId){
    case "rumah": return b("doLocationAction('tidur')","😴 Tidur (Akhiri Hari)") + b("setView('beranda')","🏠 Beranda");
    case "dealer": return b("doProspect('showroom')","🏢 Jaga Showroom (Walk-in)") + b("setView('inventori')","🚗 Katalog & Stok");
    case "mall": return b("joinExhibition('mall')","🎪 Booth Pameran Mall (Level 12)");
    case "deptstore": return b("joinExhibition('deptstore')","🏬 Booth Department Store (Level 8)");
    case "arena": return b("setView('event')","🎪 Kalender Pameran Besar");
    case "sirkuit": return '<span class="muted small">Klik customer lalu pilih Test Drive buat coba unit di sini.</span>';
    case "leasing": return b("doLocationAction('leasing')","🏦 Konsultasi Leasing" + (lead ? " (" + esc(lead.name) + ")" : ""));
    case "bank": return b("setView('karier')","📊 Laporan & Tabungan") + b("joinExhibition('bankexpo')","🏛️ Bank Expo (Level 20)");
    case "iklan": return b("doProspect('iklan')","📣 Pasang Iklan") + b("doProspect('sosmed')","📱 Posting Konten");
    case "coworking": return b("doProspect('fleet')","🏭 Door-to-Door Fleet") + b("doProspect('coaching')","👥 Coaching Tim");
    case "cafe": return lead ? b("leadAction(" + lead.id + ",'meet')","☕ Ajak " + esc(lead.name) + " Ketemu") : '<span class="muted small">Pilih lead di HP buat diajak ketemu di café.</span>';
    case "pasar": return b("joinExhibition('pasar')","🧺 Pameran Pasar (Level 1)") + b("doLocationAction('observasi')","🔎 Observasi Pasar");
    case "taman": return b("doLocationAction('istirahat')","🌳 Istirahat (+15 energi)");
    case "resto": return b("doLocationAction('makan')","🍽️ Makan (+30 energi, Rp 100 rb)");
    case "gym": return b("doLocationAction('gym')","🏋️ Latihan Stamina (20 energi)");
    case "bengkel": return b("doLocationAction('bengkel')","🔧 Pasang Aksesoris (Rp 200 rb)");
    case "spbu": return b("joinExhibition('spbu')","⛽ Booth Pom Bensin (Level 3)");
    case "carwash": return b("joinExhibition('carwash')","🫧 Booth Carwash (Level 5)");
    case "pelabuhan": return b("doLocationAction('distribusi')","🚢 Cek Distribusi Unit (10 energi)");
    case "wisata": return b("doProspect('wisata')","📸 Buat Konten Wisata");
    case "universitas": return b("doLocationAction('training')","🎓 Training Skill (+40 XP, Rp 300 rb)");
    case "camping": return b("doLocationAction('camping')","🏕️ Healing (Rp 200 rb)");
    case "apartemen": return b("doLocationAction('apartemen')","🏢 Upgrade Hunian (Rp 5 jt)");
    case "menara": return b("doLocationAction('menara')", S.level>=10 ? "🗼 Naik Menara View" : "🔒 Terkunci (Level 10)");
    default: return '<span class="muted small">Kamu lagi di jalan. Klik pin lokasi atau jalan pakai D-pad / tombol panah.</span>';
  }
}
function tutorialHTML(){
  if (!S.tutorial || S.tutorial.skipped || S.tutorial.done) return "";
  const steps = [
    "Pergi ke Dealer dan layani walk-in pertama",
    "Gali kebutuhan dan budget customer",
    "Buat penawaran yang masuk budget",
    "Dorong sampai Booking/SPK",
    "Selesaikan delivery pertama",
    "Ikuti pameran Pasar"
  ];
  return '<div class="tutorial-card"><b>🎯 Tutorial: ' + steps[S.tutorial.step] + '</b>' +
    '<span class="muted small">Langkah ' + (S.tutorial.step+1) + ' dari 6</span>' +
    '<button class="btn small ghost" onclick="skipTutorial()">Lewati</button></div>';
}
function stageBeranda(){
  const promo = PROMOS[(S.month*31+S.day) % PROMOS.length];
  const claimable = dailyMissions().filter(m => (S.dailyStats[m.key]||0) >= m.goal && !S.claimedMissions.includes(m.id)).length;
  const loc = LOCATIONS.find(l=>l.id===S.location);
  const rail = '<div class="dash-rail">' +
    '<button class="rail-btn" onclick="setView(\'aktivitas\')"><span class="ric">🎁</span>Misi Harian' + (claimable ? '<span class="rail-badge">' + claimable + '</span>' : '') + '</button>' +
    '<button class="rail-btn" onclick="setView(\'karier\')"><span class="ric">🎯</span>Target Sales</button>' +
    '<button class="rail-btn" onclick="setView(\'karier\')"><span class="ric">🏆</span>Peringkat</button>' +
    '<button class="rail-btn" onclick="setView(\'event\')"><span class="ric">⭐</span>Event Promo</button></div>';
  const scene = '<div class="dash-scene"><div class="dash-copy"><div class="dash-title">Sales <span>Simulator</span></div>' +
    '<div class="dash-subtitle">' + esc(brand().name) + ' • ' + (loc ? loc.name : 'Di jalan') + ' • ' + formatClock(S.minute) + '</div>' +
    '<div class="scene-stats"><span class="stat-card deals">🤝 Customer Deals <b>' + customerDeals() + '</b></span>' +
    '<span class="stat-card units">🚗 Unit Terjual <b>' + S.totalUnitsCareer + '</b></span>' +
    '<span class="stat-card target">🎯 Target <b>' + totalUnits() + '/' + monthTarget() + '</b></span></div>' +
    '<div class="promo-banner"><span>🎉 <b>' + promo + '</b><br><span class="small">' + esc(brand().name) + ' • Bulan ' + S.month + '</span></span>' +
    '<button class="btn primary" onclick="sebarkanPromo()">Sebarkan</button></div>' +
    '<div class="lead-actions"><button class="btn primary" onclick="setView(\'map\')">🗺️ Buka Map</button>' +
    '<button class="btn" onclick="setView(\'aktivitas\')">➕ Tambah Prospek</button>' +
    '<button class="btn" onclick="setPhoneView(\'kalender\')">📅 Kalender Pameran</button></div></div></div>';
  return '<div class="dashboard">' + rail + scene + '</div>' + tutorialHTML() +
    '<div class="log-feed">' + S.log.slice(0,5).map(l =>
      '<div class="log-item ' + l.kind + '"><span class="muted">B' + l.month + " H" + l.day + "</span> " + esc(l.msg) + "</div>"
    ).join("") + "</div>";
}
function stageExhibitions(){
  return '<h3>🎪 Kalender Pameran</h3><p class="muted small">Level minimum adalah hard gate. Uang dan reputasi tidak bisa menggantikannya.</p>' +
    EXHIBITIONS.map(tier => {
      const st = exhibitionStatus(tier);
      const loc = LOCATIONS.find(l=>l.id===tier.locationId);
      return '<div class="row-item"><span class="meta"><b>' + tier.name + '</b> <span class="badge">Level ' + tier.minLevel + '</span> ' +
        '<span class="badge">' + exhibitionScheduleLabel(tier) + '</span><br><span class="muted small">' +
        (loc ? loc.name : tier.locationId) + ' • ' + tier.leadMin + '-' + tier.leadMax + ' prospek • biaya ' + fmtRp(tier.cost) + ' • ' + tier.energy + ' energi • kuota ' + (exhibitionQuotaLeft(tier) >= 999 ? 'terbuka' : exhibitionQuotaLeft(tier)) +
        '<br>' + esc(st.reason) + '</span></span>' +
        '<button class="btn small primary" ' + (st.ok ? '' : 'disabled') + ' onclick="joinExhibition(\'' + tier.id + '\')">Ikuti</button></div>';
    }).join("");
}

function stageMap(){
  const loc = LOCATIONS.find(l=>l.id===S.location);
  const here = activeLeads().filter(l=>l.location===S.location);
  const pins = LOCATIONS.map(l =>
    '<button class="map-pin' + (S.location===l.id ? " active" : "") + (l.id==="menara" && S.level<10 ? " locked" : "") + '" style="left:' + l.x + "%;top:" + l.y + '%" onclick="event.stopPropagation();goLocation(\'' + l.id + '\')">' +
    l.icon + " " + l.name + "</button>"
  ).join("");
  const custTokens = here.slice(0,5).map((l,i) =>
    '<button class="map-cust" style="left:' + clamp((loc?loc.x:50) + (i-2)*4.5, 3, 97) + "%;top:" + clamp((loc?loc.y:50) + 6, 6, 96) + '%" onclick="event.stopPropagation();selectLead(' + l.id + ')">' + customerSVG(l, 34) + "</button>"
  ).join("");
  let h = '<div class="rotate-hint">📱 Putar HP ke landscape (16:9) buat pengalaman map terbaik.</div>' + tutorialHTML();
  h += '<div class="map-wrap"><div class="map-inner" style="transform:scale(' + mapZoom + ')" onclick="mapClick(event)">' +
    '<img class="map-bg" src="map-bg.jpg" alt="Map kota">' + pins + custTokens +
    '<div class="map-char" id="mapChar" style="left:' + S.mapX + "%;top:" + S.mapY + '%">' + salesmanSVG(52) + '<br><span class="name-tag">' + esc(S.name) + "</span></div></div>" +
    '<div class="map-hint">📍 ' + (loc ? loc.name : "Di jalan") + " • Klik map / pin buat jalan</div>" +
    '<div class="map-zoom"><button onclick="setMapZoom(0.2)">＋</button><button onclick="setMapZoom(-0.2)">－</button></div>' +
    '<div class="dpad"><button class="up" onclick="event.stopPropagation();moveStep(0,-5)">▲</button>' +
    '<button class="left" onclick="event.stopPropagation();moveStep(-5,0)">◀</button>' +
    '<button class="right" onclick="event.stopPropagation();moveStep(5,0)">▶</button>' +
    '<button class="down" onclick="event.stopPropagation();moveStep(0,5)">▼</button></div></div>';

  h += '<div class="location-panel"><h4>' + (loc ? loc.icon + " " + loc.name + (loc.id==="dealer" ? " — " + esc(brand().name) : "") : "🛣️ Di Jalan") + "</h4>" +
    '<div class="muted small">' + (loc ? loc.desc : "Belum sampai lokasi mana pun.") + "</div>" +
    '<div class="lead-actions">' + locationActionsHTML(S.location) + "</div>" +
    '<div class="scene-stats" style="margin-top:.5rem"><span class="stat-card deals">🤝 Customer Deals <b>' + customerDeals() + '</b></span>' +
    '<span class="stat-card units">🚗 Unit Terjual <b>' + S.totalUnitsCareer + "</b></span>" +
    '<span class="stat-card" style="background:linear-gradient(135deg,#dc2626,#f97316)">🎯 Target <b>' + totalUnits() + "/" + monthTarget() + "</b></span></div></div>";

  const lead = S.leads.find(l=>l.id===S.selectedLeadId && l.status==="active");
  if (!lead){
    h += '<div class="empty" style="margin-top:.6rem">Klik customer di lokasi ini buat ketemu langsung, atau buka HP Sales Tools buat follow-up lead.</div>';
  } else {
    const t = buyerType(lead);
    const isHere = lead.location === S.location;
    h += '<div class="interaction"><b>' + esc(lead.name) + '</b> <span class="badge' + (lead.interest>=70 ? " hot" : "") + '">' + t.name + "</span> " +
      '<span class="badge">' + STAGES[lead.stage] + "</span>" +
      '<div class="muted small">' + esc(lead.model) + " • " + fmtRp(lead.price) + (lead.units>1 ? " x" + lead.units + " unit" : "") +
      " • Minat " + lead.interest + "% • Trust " + lead.trust + "% • Kesabaran " + lead.patience + " hari • " +
      (lead.creditChecked ? (lead.creditOk ? "Kredit OK" : "Kredit bermasalah") : "Kredit belum dicek") +
      (lead.discount>0 ? " • Diskon diminta " + fmtRp(lead.discount) : "") + "</div>" +
      '<div class="mini-progress"><div style="width:' + lead.interest + '%"></div></div>' +
      '<div class="muted small">' + (lead.revealed.need ? "Kebutuhan: " + esc(lead.needText) : "Kebutuhan belum terungkap") + " • " +
      (lead.revealed.budget ? (lead.paymentPref === "cash" ? "Budget cash " + fmtRp(lead.maxDp) : "Budget cicilan " + fmtRp(lead.maxInstallment) + "/bln, DP " + fmtRp(lead.maxDp)) : "Budget belum terungkap") + " • " +
      (lead.revealed.payment ? "Pembayaran: " + lead.paymentPref : "Pembayaran belum terungkap") +
      (lead.offer ? "<br>Penawaran: " + esc(lead.offer.model) + ", cicilan " + fmtRp(lead.offer.installment) + "/bln x" + lead.offer.tenor + " — " + esc(lead.offer.reason) : "") + "</div>" +
      '<div class="speech">“' + esc(customerLine(lead)) + '”</div>' +
      (isHere ? '<div class="lead-actions">' + leadButtons(lead, true) + "</div>"
              : '<div class="muted small">Customer ini lagi tidak di lokasi kamu. Ajak ketemu lewat HP, atau jalan ke lokasinya.</div><div class="lead-actions">' + leadButtons(lead, false) + "</div>") +
      "</div>";
  }
  h += '<div class="log-feed">' + S.log.slice(0,8).map(l =>
    '<div class="log-item ' + l.kind + '"><span class="muted">B' + l.month + " H" + l.day + "</span> " + esc(l.msg) + "</div>"
  ).join("") + "</div>";
  return h;
}

function animateMapChar(){
  const tok = el("mapChar");
  if (!tok) return;
  if (prevMapX === null){ prevMapX = S.mapX; prevMapY = S.mapY; return; }
  tok.style.left = prevMapX + "%"; tok.style.top = prevMapY + "%";
  requestAnimationFrame(()=>{ tok.style.left = S.mapX + "%"; tok.style.top = S.mapY + "%"; });
  prevMapX = S.mapX; prevMapY = S.mapY;
}

function stageKatalog(){
  return "<h3>🚗 Katalog " + esc(brand().name) + "</h3>" + '<div class="card-grid">' + brand().models.map((m,i) => {
    const n = activeLeads().filter(l=>l.model===m.name).length;
    const meta = modelMeta(m.name);
    const c = hitungCicilan(m.price, 20, 36, calcRate/100);
    return '<div class="model-card"><div class="car-emoji">🚙</div><b>' + esc(m.name) + "</b>" +
      '<div class="muted small">' + fmtRp(m.price) + " • " + meta.type + " • " + meta.seats + " seat • stok " + stockFor(m.name) + "</div>" +
      '<div class="muted small">DP 20% cicilan ' + fmtRp(c.cicilan) + "/bln x36</div>" +
      '<div class="small">' + n + " lead berminat</div>" +
      '<button class="btn small" onclick="calcModelIdx=' + i + ';setPhoneView(\'kalkulator\')">🧮 Kalkulator</button> ' +
      '<button class="btn small" onclick="broadcastModel(\'' + m.name.replace(/'/g,"") + '\')">📣 Broadcast (10 energi)</button></div>';
  }).join("") + "</div>";
}

function stageData(){
  const all = S.leads.slice().sort((a,b)=> (a.status===b.status ? b.interest-a.interest : a.status==="active" ? -1 : 1));
  return "<h3>👥 Data Customer (" + activeLeads().length + " aktif, " + S.leads.filter(l=>l.status==="lost").length + " database lama)</h3>" +
    (all.length ? all.map(l =>
      '<div class="row-item"><span class="avatar" style="background:' + (SHIRT_COLORS[l.typeId]||"#38bdf8") + '">' + esc(l.name.charAt(0)) + "</span>" +
      '<span class="meta"><b>' + esc(l.name) + "</b> • " + esc(l.model) + '<br><span class="muted small">' + buyerType(l).name + " • " + (l.status==="active" ? STAGES[l.stage] + " • minat " + l.interest + "% • trust " + l.trust + "%" : l.status==="done" ? "Sudah Delivery ✅" : l.status==="cancelled" ? "Batal ❌" : l.status==="dormant" ? "Dormant 💤" : "Database lama") + " • " + esc(l.source) + "</span></span>" +
      (l.status==="active" ? '<button class="btn small" onclick="phoneOpen(' + l.id + ')">💬 Buka Chat</button>' : "") + "</div>"
    ).join("") : '<div class="empty">Belum ada data customer. Tambah prospek dulu lewat tombol merah di bawah.</div>');
}

function stageJadwal(){
  const list = activeLeads().slice().sort((a,b)=>a.patience-b.patience);
  return "<h3>📅 Jadwal Follow Up</h3>" + (list.length ? list.map(l =>
    '<div class="row-item"><span class="meta"><b>' + esc(l.name) + "</b> • " + STAGES[l.stage] +
    '<br><span class="muted small">Kesabaran sisa ' + l.patience + " hari • minat " + l.interest + "% • " + esc(l.model) + "</span></span>" +
    (l.patience<=2 ? '<span class="badge hot">Urgent</span>' : "") +
    '<button class="btn small" onclick="leadAction(' + l.id + ',\'followup\')">🔁 FU Sekarang</button>' +
    '<button class="btn small" onclick="phoneOpen(' + l.id + ')">💬 Chat</button></div>'
  ).join("") : '<div class="empty">Tidak ada follow-up terjadwal. Cari lead dulu.</div>');
}

function stageLaporan(){
  const tgt = monthTarget();
  return "<h3>📊 Laporan Penjualan</h3>" +
    '<div class="row-item"><span class="meta"><b>Bulan ' + S.month + "</b> • " + totalUnits() + "/" + tgt + " unit" +
    '<br><span class="muted small">Komisi delivery bulan ini (sudah masuk) ' + fmtRp(S.commissionPaidMonth || S.commissionEarned) + " • Biaya hidup " + fmtRp(S.livingPaidMonth||0) + " • Total karier " + S.totalUnitsCareer + " unit • Tabungan " + fmtRp(S.money) + "</span></span></div>" +
    '<div class="progress"><div style="width:' + clamp(totalUnits()/tgt*100,0,100) + '%"></div></div>' +
    "<h3>Riwayat Bulan</h3>" + (S.history.length ? '<div class="history">' + S.history.slice(0,10).map(h =>
      "<div>Bulan " + h.month + " • " + h.brand + " (" + h.rank + "): " + h.units + "/" + h.target + " unit " + (h.hit ? "✅" : "❌") + " • akhir bulan " + fmtRp(h.income - h.expenses) + "</div>"
    ).join("") + "</div>" : '<div class="empty">Belum ada bulan selesai.</div>') +
    '<div class="log-feed">' + S.log.slice(0,12).map(l =>
      '<div class="log-item ' + l.kind + '"><span class="muted">B' + l.month + " H" + l.day + "</span> " + esc(l.msg) + "</div>"
    ).join("") + "</div>";
}

function stageProspek(){
  return "<h3>🚗➕ Tambah Prospek</h3><p class='muted small'>Lead bisa didapat dari walk-in, pameran berlevel, konten, iklan, fleet, atau database lama.</p>" +
    PROSPECT_ACTIONS.map(a =>
      '<button class="btn action-btn" onclick="doProspect(\'' + a.id + '\')">' + a.name +
      " <span class='badge'>" + a.cost + " energi</span><small>" + a.desc + "</small></button>"
    ).join("") + stageExhibitions();
}

function stageMisi(){
  return "<h3>🎁 Misi Harian</h3>" + dailyMissions().map(m => {
    const prog = Math.min(S.dailyStats[m.key]||0, m.goal);
    const done = prog >= m.goal, claimed = S.claimedMissions.includes(m.id);
    return '<div class="mission"><b>' + m.name + "</b> <span class='muted small'>(" + prog + "/" + m.goal + ")</span>" +
      '<div class="mini-progress"><div style="width:' + (prog/m.goal*100) + '%"></div></div>' +
      '<span class="small">Hadiah: ' + m.xp + " XP + " + fmtRp(m.money) + "</span> " +
      (claimed ? '<span class="badge">Sudah diklaim ✅</span>' : '<button class="btn small primary" ' + (done ? "" : "disabled") + ' onclick="claimMission(\'' + m.id + '\')">Klaim</button>') + "</div>";
  }).join("");
}

function stageTarget(){
  const tgt = monthTarget(), units = totalUnits(), sisaHari = 31 - S.day;
  const pace = units >= tgt ? "Target sudah tercapai! 🎉" : "Butuh " + (tgt-units) + " unit lagi dalam " + sisaHari + " hari.";
  const next = PROMO_REQ[S.rankIdx+1];
  return "<h3>🎯 Target Sales</h3>" +
    '<div class="row-item"><span class="meta"><b>' + units + "/" + tgt + " unit</b> bulan ini<br><span class='muted small'>" + pace + "</span></span></div>" +
    '<div class="progress"><div style="width:' + clamp(units/tgt*100,0,100) + '%"></div></div>' +
    '<div class="row-item"><span class="meta">Status SP: <b>' + (S.sp>0 ? "SP" + S.sp : "Bersih") + "</b><br><span class='muted small'>" +
    (S.rankIdx===0 ? "Probation bulan ke-" + (S.probationMonths+1) + " dari 3. Dua SP = gagal probation." : "Tiga SP = dipecat. Streak target: " + S.streak + " bulan.") + "</span></span></div>" +
    (next ? '<div class="row-item"><span class="meta">Syarat naik ke <b>' + RANKS[S.rankIdx+1].name + "</b><br><span class='muted small'>Streak " + next.streak + " bulan (kamu " + S.streak + ") • Level " + next.level + " (kamu " + S.level + ") • Reputasi " + next.rep + " (kamu " + S.rep + ")</span></span></div>" : '<div class="row-item"><span class="meta">Kamu sudah di jabatan tertinggi. 👑</span></div>');
}

function stagePeringkat(){
  const skillNames = { komunikasi:"Komunikasi", produk:"Product Knowledge", nego:"Negosiasi", followup:"Follow-up", digital:"Digital Marketing", jaringan:"Jaringan/Fleet" };
  return "<h3>🏆 Peringkat Karier</h3>" + '<ol class="ladder">' + RANKS.map((r,i) =>
    '<li class="' + (i===S.rankIdx ? "current" : i<S.rankIdx ? "done" : "") + '">' + r.name +
    " <span class='muted'>(target " + Math.max(1, Math.round((r.target+r.teamTarget)*brand().targetMod)) + ", gaji " + fmtRp(r.salary) + ")</span></li>"
  ).join("") + "</ol><h3>Skill</h3>" + Object.keys(skillNames).map(k =>
    '<div class="skill-row"><span>' + skillNames[k] + '</span><span>' + S.skills[k] + "/10" +
    (S.skillPoints>0 && S.skills[k]<10 ? ' <button class="btn small" onclick="spendSkillPoint(\'' + k + '\')">+1</button>' : "") + "</span></div>"
  ).join("") + (S.skillPoints>0 ? '<p class="muted small">Ada ' + S.skillPoints + ' poin skill! Klik +1 buat naikkan skill.</p>' : "");
}

function stagePromo(){
  const promo = PROMOS[(S.month*31+S.day) % PROMOS.length];
  return "<h3>⭐ Event Promo</h3>" +
    '<div class="promo-banner"><span>🎉 <b>' + promo + '</b><br><span class="small">' + esc(brand().name) + " • Bulan " + S.month + '</span></span>' +
    '<button class="btn primary" onclick="sebarkanPromo()">Sebarkan Promo</button></div>' +
    '<p class="muted small">Sebarkan promo (10 energi, sekali sehari) menaikkan minat semua lead aktif. Broadcast per model ada di Katalog Mobil, broadcast umum ada di HP Sales Tools.</p>' +
    '<button class="btn" onclick="doBroadcast()">📣 Broadcast Promo ke Semua Lead (15 energi)</button>' + stageExhibitions();
}

function renderStage(){
  const v = S.view || "beranda";
  el("stageBody").innerHTML =
    v==="beranda" ? stageBeranda() :
    v==="aktivitas" ? stageProspek() + stageMisi() :
    v==="customer" ? stageData() + stageJadwal() :
    v==="inventori" ? stageKatalog() :
    v==="karier" ? stagePeringkat() + stageTarget() + stageLaporan() :
    v==="event" ? stagePromo() :
    stageMap();
  animateMapChar();
}

function renderPhone(){
  el("phoneClock").textContent = formatClock(S.minute) + " • B" + S.month + " H" + S.day;
  const leads = activeLeads();
  const newCount = leads.filter(l=>l.stage===0).length;
  const head = (title) => '<div class="chat-head"><button class="btn small" onclick="setPhoneView(\'tools\')">←</button><b>' + title + '</b></div>';
  if (phoneView === "tools"){
    el("phoneBody").innerHTML =
      '<button class="tool-btn iklan" onclick="setPhoneView(\'iklan\')"><span class="tic">📣</span><span><b>Iklan</b><span>Buat & Kelola Iklan Promo</span></span></button>' +
      '<button class="tool-btn chat" onclick="setPhoneView(\'chat\')">' + (newCount>0 ? '<span class="tool-badge">' + newCount + "</span>" : "") + '<span class="tic">💬</span><span><b>Chat Customer</b><span>Balas & Follow Up Prospek</span></span></button>' +
      '<button class="tool-btn kalk" onclick="setPhoneView(\'kalkulator\')"><span class="tic">🧮</span><span><b>Kalkulator</b><span>Simulasi Kredit, DP, & Cicilan</span></span></button>' +
      '<div class="app-grid">' +
      '<button class="app-btn" onclick="setPhoneView(\'crm\')">🗂️<span>CRM</span></button>' +
      '<button class="app-btn" onclick="setPhoneView(\'katalog\')">🚗<span>Katalog</span></button>' +
      '<button class="app-btn" onclick="setPhoneView(\'kalender\')">📅<span>Kalender</span></button>' +
      '<button class="app-btn" onclick="setPhoneView(\'bank\')">🏦<span>Bank</span></button>' +
      '<button class="app-btn" disabled>📱<span>Sosmed 🔒</span></button>' +
      '<button class="app-btn" disabled>🛍️<span>Store 🔒</span></button></div>' +
      '<div class="bubble sys">' + leads.length + " lead aktif • " + leads.filter(l=>l.stage>=5).length + " booking • " + S.leads.filter(l=>l.status==='lost' || l.status==='dormant').length + " database lama</div>" +
      '<button class="btn" onclick="doBroadcast()">📣 Broadcast Promo (15 energi)</button>';
    return;
  }
  if (phoneView === "iklan"){
    el("phoneBody").innerHTML = head("Iklan & Konten") +
      '<div class="muted small">Budget campaign</div><div class="phone-filters">' +
      [0.05,0.1,0.3,0.5].map(v => '<button class="btn' + (adBudget===v ? " active-loc" : "") + '" onclick="setAdBudget(' + v + ')">' + fmtRp(v) + '</button>').join("") + '</div>' +
      PROSPECT_ACTIONS.filter(a=>["sosmed","iklan"].includes(a.id)).map(a =>
        '<button class="btn action-btn" onclick="doProspect(\'' + a.id + '\')">' + a.name + " <span class='badge'>" + a.cost + " energi</span><small>" + a.desc + "</small></button>"
      ).join("") +
      '<button class="btn action-btn" onclick="doBroadcast()">📣 Broadcast Promo<small>Kirim promo ke semua lead + hidupkan database lama (15 energi)</small></button>';
    return;
  }
  if (phoneView === "kalkulator"){
    const model = brand().models[calcModelIdx] || brand().models[0];
    const c = hitungCicilan(model.price, calcDp, calcTenor, calcRate/100);
    el("phoneBody").innerHTML = head("Kalkulator Kredit") +
      '<div class="calc"><label>Model</label><select onchange="setCalc(\'model\',this.value)">' +
      brand().models.map((m,i)=>'<option value="' + i + '"' + (i===calcModelIdx ? " selected" : "") + ">" + esc(m.name) + " — " + fmtRp(m.price) + "</option>").join("") + "</select>" +
      '<label>DP (%)</label><select onchange="setCalc(\'dp\',this.value)">' + [10,15,20,25,30,40,50].map(d=>'<option value="' + d + '"' + (d===calcDp ? " selected" : "") + ">" + d + "%</option>").join("") + "</select>" +
      '<label>Tenor (bulan)</label><select onchange="setCalc(\'tenor\',this.value)">' + [12,24,36,48,60].map(t=>'<option value="' + t + '"' + (t===calcTenor ? " selected" : "") + ">" + t + " bulan</option>").join("") + "</select>" +
      '<label>Bunga flat tahunan</label><select onchange="setCalc(\'rate\',this.value)">' + [0,3,6.5,9,12].map(r=>'<option value="' + r + '"' + (r===calcRate ? " selected" : "") + ">" + r + "%</option>").join("") + "</select>" +
      '<div class="calc-result">DP: <b>' + fmtRp(c.dp) + "</b><br>Pokok kredit: <b>" + fmtRp(c.pokok) + "</b><br>Bunga total: <b>" + fmtRp(c.bunga) + "</b><br>Cicilan: <b>" + fmtRp(c.cicilan) + "/bulan</b> x" + calcTenor + '<br><span class="muted small">Simulasi game, bukan penawaran kredit nyata.</span></div>' +
      '<button class="btn primary big" onclick="kirimSimulasi()">Kirim Simulasi ke Lead</button></div>';
    return;
  }
  if (phoneView === "crm"){
    const urgent = leads.slice().sort((a,b)=>a.patience-b.patience).slice(0,5);
    el("phoneBody").innerHTML = head("CRM Pipeline") +
      STAGES.map((stage,i) => '<div class="ledger-row"><span>' + stage + '</span><b>' + leads.filter(l=>l.stage===i).length + '</b></div>').join("") +
      '<div class="muted small" style="margin-top:.4rem">Paling urgent</div>' +
      (urgent.length ? urgent.map(l => '<button class="phone-lead" onclick="phoneOpen(' + l.id + ')"><span class="avatar" style="background:' + (SHIRT_COLORS[l.typeId]||"#38bdf8") + '">' + esc(l.name.charAt(0)) + '</span><span class="meta"><b>' + esc(l.name) + ' • ' + STAGES[l.stage] + '</b><span>Sabar ' + l.patience + ' hari • minat ' + l.interest + '%</span></span></button>').join("") : '<div class="empty">Belum ada lead aktif.</div>') +
      '<button class="btn" onclick="doProspect(\'database\')">🗂️ Hidupkan Database Lama</button>';
    return;
  }
  if (phoneView === "katalog"){
    el("phoneBody").innerHTML = head("Katalog " + esc(brand().name)) + brand().models.map((m,i) => {
      const meta = modelMeta(m.name);
      return '<div class="row-item"><span class="meta"><b>' + esc(m.name) + '</b><br><span class="muted small">' + fmtRp(m.price) + ' • ' + meta.type + ' • stok ' + stockFor(m.name) + '</span></span>' +
      '<button class="btn small" onclick="calcModelIdx=' + i + ';setPhoneView(\'kalkulator\')">Hitung</button></div>';
    }).join("");
    return;
  }
  if (phoneView === "kalender"){
    const urgent = leads.filter(l=>l.patience<=2);
    const ready = leads.filter(l=>l.stage===7);
    el("phoneBody").innerHTML = head("Kalender") +
      '<div class="muted small">Pameran</div>' + EXHIBITIONS.map(tier => {
        const st = exhibitionStatus(tier);
        return '<div class="row-item"><span class="meta"><b>' + tier.name + '</b> <span class="badge">Lv ' + tier.minLevel + '</span><br><span class="muted small">' + esc(st.reason) + '</span></span>' +
        '<button class="btn small primary" ' + (st.ok ? '' : 'disabled') + ' onclick="joinExhibition(\'' + tier.id + '\')">Ikuti</button></div>';
      }).join("") +
      '<div class="muted small">Follow-up urgent: ' + urgent.length + ' • Ready delivery: ' + ready.length + '</div>' +
      ready.map(l => '<button class="phone-lead" onclick="phoneOpen(' + l.id + ')"><span class="meta"><b>' + esc(l.name) + '</b><span>Ready DO • ' + esc(l.model) + '</span></span></button>').join("");
    return;
  }
  if (phoneView === "bank"){
    el("phoneBody").innerHTML = head("Bank & Ledger") +
      '<div class="calc-result">Saldo: <b>' + fmtRp(S.money) + '</b><br>Komisi delivery bulan ini: <b>' + fmtRp(S.commissionPaidMonth||0) + '</b><br>Biaya hidup bulan ini: <b>' + fmtRp(S.livingPaidMonth||0) + '</b></div>' +
      (S.ledger && S.ledger.length ? S.ledger.slice(0,14).map(x => '<div class="ledger-row"><span>' + esc(x.reason) + '<br><span class="muted small">B' + x.month + ' H' + x.day + ' ' + formatClock(x.minute) + '</span></span><b>' + (x.amount>=0 ? '+' : '') + fmtRp(x.amount) + '</b></div>').join("") : '<div class="empty">Belum ada transaksi.</div>');
    return;
  }
  const filters = [["all","Semua"],["baru","Baru"],["proses","Proses"],["booking","Booking"]];
  let h = '<div class="chat-head"><button class="btn small" onclick="setPhoneView(\'tools\')">←</button><b>Chat Customer</b><span class="badge">' + leads.length + " aktif</span></div>";
  const open = leads.find(l=>l.id===phoneLeadId);
  if (open){
    const t = buyerType(open);
    h += '<div class="chat-wrap"><div class="chat-head"><button class="btn small" onclick="phoneBack()">←</button><b>' + esc(open.name) + '</b><span class="badge">' + t.name + "</span></div>" +
      '<div class="bubble them">“' + esc(customerLine(open)) + '”</div>' +
      '<div class="bubble sys">' + esc(open.model) + " • " + STAGES[open.stage] + " • Minat " + open.interest + "% • Trust " + open.trust + "%<br>" +
      (open.revealed.need ? "Kebutuhan: " + esc(open.needText) : "Kebutuhan belum terungkap") + "<br>" +
      (open.revealed.budget ? (open.paymentPref === "cash" ? "Budget cash " + fmtRp(open.maxDp) : "Budget cicilan " + fmtRp(open.maxInstallment) + "/bln") : "Budget belum terungkap") +
      (open.offer ? "<br>Penawaran: " + fmtRp(open.offer.installment) + "/bln — " + esc(open.offer.reason) : "") + "<br>" + esc(open.lastMsg || "") + "</div>" +
      '<div class="lead-actions">' + leadButtons(open, false) + "</div></div>";
    el("phoneBody").innerHTML = h;
    return;
  }
  h += '<div class="phone-filters">' + filters.map(f =>
    '<button class="btn' + (phoneFilter===f[0] ? " active-loc" : "") + '" onclick="setPhoneFilter(\'' + f[0] + '\')">' + f[1] + "</button>"
  ).join("") + "</div>";
  let list = leads;
  if (phoneFilter==="baru") list = leads.filter(l=>l.stage===0);
  else if (phoneFilter==="proses") list = leads.filter(l=>l.stage>=1 && l.stage<=4);
  else if (phoneFilter==="booking") list = leads.filter(l=>l.stage>=5);
  list = list.slice().sort((a,b)=> (b.urgency+b.interest) - (a.urgency+a.interest));
  h += list.length ? list.map(l =>
    '<button class="phone-lead" onclick="phoneOpen(' + l.id + ')">' +
    '<span class="avatar" style="background:' + (SHIRT_COLORS[l.typeId] || "#38bdf8") + '">' + esc(l.name.charAt(0)) + "</span>" +
    '<span class="meta"><b>' + esc(l.name) + " • " + STAGES[l.stage] + "</b><span>" + esc(l.model) + " • minat " + l.interest + "% • trust " + l.trust + "%</span><span>" + esc(l.lastMsg || l.source) + "</span></span></button>"
  ).join("") : '<div class="empty">Belum ada lead di filter ini.<br>Tambah prospek lewat Beranda atau Map.</div>';
  el("phoneBody").innerHTML = h;
}

function render(){
  if (typeof document === "undefined" || !S) return;
  el("hudEnergy").textContent = S.energy + "/" + (S.maxEnergy||100);
  el("hudMoney").textContent = fmtRp(S.money);
  el("hudRep").textContent = S.rep;
  el("hudTime").textContent = "B" + S.month + " H" + S.day + "/30 • " + formatClock(S.minute);
  el("playerAvatar").innerHTML = salesmanSVG(44);
  el("stName").textContent = S.name;
  el("stRankBrand").textContent = rank().name + " • " + brand().name + (S.sp>0 ? " • SP" + S.sp : "");
  el("stLevel").textContent = "Lv " + S.level;
  el("xpText").textContent = S.xp + "/" + xpNeed(S.level) + " XP";
  el("xpBar").style.width = clamp(S.xp/xpNeed(S.level)*100,0,100) + "%";
  const tgt = monthTarget();
  el("targetText").textContent = "Target " + totalUnits() + "/" + tgt + " unit";
  el("targetBar").style.width = clamp(totalUnits()/tgt*100,0,100) + "%";
  renderStage();
  renderPhone();
  renderBottomNav();
}

/* ---------- Modal ---------- */
function showModal(html){ if (typeof document === "undefined") return; el("modalCard").innerHTML = html; el("modalOverlay").classList.remove("hidden"); }
function hideModal(){ if (typeof document === "undefined") return; el("modalOverlay").classList.add("hidden"); }

function showMonthReport(r, firedNow, promotedNow){
  if (typeof document === "undefined") return;
  showModal(
    "<h2>Laporan Bulan " + r.month + "</h2>" +
    "<p>" + (r.hit ? "✅" : "❌") + " <b>" + r.units + "/" + r.target + " unit</b> — " + esc(r.verdict) + "</p>" +
    "<table>" +
    "<tr><td>Gaji pokok (" + esc(r.rank) + ")</td><td>" + fmtRp(r.salary) + "</td></tr>" +
    "<tr><td>Komisi delivery (sudah masuk saat delivery)</td><td>" + fmtRp(r.commissionPaid || r.commission) + "</td></tr>" +
    (r.teamUnits>0 ? "<tr><td>Override tim (" + r.teamUnits + " unit)</td><td>" + fmtRp(r.override) + "</td></tr>" : "") +
    (r.bonus>0 ? "<tr><td>Bonus target</td><td>" + fmtRp(r.bonus) + "</td></tr>" : "") +
    "<tr><td>Biaya hidup harian (sudah dibayar)</td><td>-" + fmtRp(r.livingPaid||0) + "</td></tr>" +
    "<tr><td>Tagihan bulanan</td><td>-" + fmtRp(r.expenses) + "</td></tr>" +
    "<tr><td><b>Total akhir bulan masuk tabungan</b></td><td>" + fmtRp(r.income - r.expenses) + "</td></tr></table>" +
    '<button class="btn primary big" onclick="' + (firedNow ? "showJobMarket(false)" : "hideModal()") + '">' +
    (firedNow ? "Cari Brand Baru" : "Lanjut Bulan Berikutnya") + "</button>"
  );
}

function showJobMarket(voluntary){
  if (typeof document === "undefined") return;
  showModal(
    "<h2>" + (voluntary ? "Pindah Brand" : "Kamu Dipecat 😬") + "</h2>" +
    "<p class='muted'>" + (voluntary ? "Pilih brand tujuan. Level, skill, dan tabungan tetap kebawa." :
      "SP menumpuk dan perusahaan melepasmu. Level, skill, dan tabungan tetap kebawa, reputasi turun sedikit. Pilih brand baru buat bangkit.") + "</p>" +
    BRANDS.map(b => {
      const locked = S.rep < b.reqRep;
      return '<button class="btn brand-option" ' + (locked ? "disabled" : "") + ' onclick="applyToBrand(\'' + b.id + '\',' + (voluntary ? "true" : "false") + ')">' +
        "<b>" + b.name + "</b> — komisi x" + b.commission + ", traffic x" + b.traffic +
        "<br><span class='muted small'>" + b.desc + (locked ? " (Butuh reputasi " + b.reqRep + ")" : "") + "</span></button>";
    }).join("") +
    (voluntary ? '<button class="btn ghost big" onclick="hideModal()">Batal, tetap di sini</button>' : "")
  );
}

/* ---------- Init ---------- */
function showGame(){
  el("startScreen").classList.add("hidden");
  el("gameScreen").classList.remove("hidden");
  render();
  if (S.fired) showJobMarket(false);
}
function init(){
  if (typeof document === "undefined") return;
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")){
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  }
  window.addEventListener("popstate", () => {
    if (S && phoneView !== "tools") setPhoneView("tools");
  });
  const sel = el("startBrand");
  sel.innerHTML = BRANDS.map(b =>
    '<option value="' + b.id + '"' + (b.reqRep > 50 ? " disabled" : "") + ">" + b.name + (b.reqRep > 50 ? " (butuh reputasi " + b.reqRep + ")" : "") + "</option>"
  ).join("");
  const updateDesc = () => { const b = BRANDS.find(x=>x.id===sel.value); el("brandDesc").textContent = b ? b.desc : ""; };
  sel.addEventListener("change", updateDesc); updateDesc();

  if (loadGame() && S) el("btnContinue").classList.remove("hidden");

  el("btnStart").addEventListener("click", () => { newGame(el("playerName").value.trim() || "Erik", sel.value); showGame(); });
  el("btnContinue").addEventListener("click", () => { if (loadGame()) showGame(); });
  el("btnSave").addEventListener("click", () => { saveGame(); log("Karier tersimpan.", "good"); render(); });
  el("btnResign").addEventListener("click", () => { if (S && !S.fired) showJobMarket(true); });
  document.addEventListener("keydown", (e)=>{
    if (!S || el("gameScreen").classList.contains("hidden")) return;
    const k = e.key.toLowerCase();
    if (k==="arrowup"||k==="w") moveStep(0,-5);
    else if (k==="arrowdown"||k==="s") moveStep(0,5);
    else if (k==="arrowleft"||k==="a") moveStep(-5,0);
    else if (k==="arrowright"||k==="d") moveStep(5,0);
  });
  el("btnReset").addEventListener("click", () => {
    if (confirm("Reset karier dari nol? Save lama hilang.")){ resetGame(); location.reload(); }
  });
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", init);

if (typeof module !== "undefined" && module.exports){
  module.exports = { CONFIG, BRANDS, RANKS, BUYER_TYPES, STAGES, LOCATIONS, EXHIBITIONS, MISSIONS, dailyMissions, claimMission, hitungCicilan, makeOffer, bestOfferFor,
    exhibitionStatus, joinExhibition, customerDeals, xpNeed, stockFor, sebarkanPromo, broadcastModel, newGame, addLeads, doProspect, doBroadcast, leadAction, endDay, endMonth,
    applyToBrand, spendSkillPoint, monthTarget, totalUnits, activeLeads, setView, setPhoneView, setAdBudget, skipTutorial, phoneOpen, moveTo, moveStep, doLocationAction,
    saveGame, loadGame, resetGame, migrateState, getState: () => S };
}
