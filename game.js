"use strict";
/* SPK Hunter — Sales Otomotif Simulator
   Karier sales mobil: Probation -> Sales -> Senior -> SPV -> Manager -> Kepala Cabang -> Regional.
   Gagal target = SP, SP menumpuk = dipecat, lalu cari brand baru. */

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

const STAGES = ["Baru","Terkontak","Test Drive","Negosiasi","SPK"];
const LOCATIONS = [
  { id:"rumah", name:"Rumah", icon:"🏠", x:62, y:78, desc:"Istirahat & manajemen hidup. Setiap pagi berangkat dari sini.", hint:"Tidur buat akhiri hari." },
  { id:"dealer", name:"Dealer", icon:"🚗", x:50, y:43, desc:"Kantor & showroom. Tamu walk-in datang ke sini.", hint:"Jaga showroom buat dapat walk-in." },
  { id:"mall", name:"Mall", icon:"🛍️", x:37, y:26, desc:"Pameran & lifestyle. Booth pameran di sini.", hint:"Buka booth pameran mall." },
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
  { id:"spbu", name:"SPBU", icon:"⛽", x:9, y:75, desc:"Transportasi & mobil pribadi.", hint:"Isi bensin sebelum keliling." },
  { id:"pelabuhan", name:"Pelabuhan", icon:"🚢", x:85, y:40, desc:"Distribusi unit dari pabrik.", hint:"Cek distribusi, DO hari ini lebih lancar." },
  { id:"wisata", name:"Area Wisata", icon:"📸", x:90, y:55, desc:"Konten & networking di spot wisata.", hint:"Buat konten di spot wisata." },
  { id:"universitas", name:"Universitas", icon:"🎓", x:17, y:17, desc:"Training & skill buat sales.", hint:"Training naikkan XP." },
  { id:"camping", name:"Camping Ground", icon:"🏕️", x:8, y:10, desc:"Healing & event alam.", hint:"Healing pulihkan energi & reputasi." },
  { id:"apartemen", name:"Apartemen", icon:"🏢", x:68, y:72, desc:"Pindah & upgrade hunian.", hint:"Upgrade hunian naikkan reputasi." },
  { id:"menara", name:"Menara View", icon:"🗼", x:50, y:6, desc:"Unlock area baru di Level 10.", hint:"Butuh Level 10." }
];
const SOURCE_LOCATION = { "Walk-in Showroom":"dealer", "Pameran Mall":"mall", "Fleet / Kantor":"coworking", "Arena Event":"arena", "Area Wisata":"wisata" };
const FIRST_NAMES = ["Budi","Andi","Rina","Dewi","Agus","Sari","Bambang","Rudi","Fitri","Hendra","Yoga","Dian","Eko","Putri","Joko","Ayu","Rizky","Nina","Fajar","Lestari","Dimas","Wulan","Arif","Intan","Galih","Maya","Teguh","Ratna","Bagus","Sinta"];
const SOURCES = ["Walk-in Showroom","Pameran Mall","Sosmed / TikTok","Database Lama","Referensi Teman","Iklan Online","Fleet / Kantor"];

const SAVE_KEY = "spk-hunter-save-v1";
let S = null; // game state
let leadSeq = 1;

function rand(a,b){ return a + Math.random()*(b-a); }
function randInt(a,b){ return Math.floor(rand(a,b+1)); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function fmtRp(jt){ return "Rp " + jt.toFixed(1).replace(".",",") + " jt"; }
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
    month:1, day:1, energy:100,
    level:1, xp:0, skillPoints:0,
    skills:{ komunikasi:2, produk:2, nego:1, followup:2, digital:1, jaringan:1 },
    money:5, rep:50, sp:0, streak:0, probationMonths:0, probationUnits:0,
    units:0, teamUnitsSoFar:0, commissionEarned:0, teamBoost:0,
    leads:[], log:[], history:[], actedToday:[], fired:false, totalUnitsCareer:0,
    location:"rumah", selectedLeadId:null, view:"map", mapX:62, mapY:78,
    maxEnergy:100, doBoost:0, doBoostDay:0, dailyFlags:{},
    dailyStats:{ fu:0, td:0, spk:0, do:0, prospect:0, chat:0 }, claimedMissions:[], promoDay:0
  };
  log("Hari pertama probation di " + brand().name + ". Berangkat dari rumah, jalan ke Dealer buat mulai cari lead. Target: 3 unit/bulan!", "good");
  saveGame();
  return S;
}

function addLeads(count, source){
  const added = [];
  for (let i=0;i<count;i++){
    let type = pick(BUYER_TYPES.filter(t => t.id!=="fleet" || S.brandId==="nusantara" || source==="Fleet / Kantor"));
    if (S.brandId==="nusantara" && Math.random()<0.35) type = BUYER_TYPES.find(t=>t.id==="fleet");
    if (S.brandId==="stellar" && Math.random()<0.25) type = BUYER_TYPES.find(t=>t.id==="fans");
    const model = pick(brand().models);
    const src = source || pick(SOURCES);
    const lead = {
      id: leadSeq++, name: pick(FIRST_NAMES), typeId: type.id,
      model: model.name, price: model.price,
      stage:0, interest: clamp(type.intent + randInt(-12,8), 5, 90),
      patience: type.patience + randInt(0,2),
      creditChecked:false, creditOk:null, appraisalDone:false, negotiated:false,
      discount:0, units: type.id==="fleet" ? randInt(2,4) : 1,
      source: src, daysOld:0, status:"active", fuCount:0, location: SOURCE_LOCATION[src] || "phone", lastMsg:"Lead baru masuk dari " + src + "."
    };
    S.leads.push(lead); added.push(lead);
  }
  return added;
}
function buyerType(lead){ return BUYER_TYPES.find(t=>t.id===lead.typeId); }
function activeLeads(){ return S.leads.filter(l=>l.status==="active"); }

function gainXP(n){
  S.xp += n;
  while (S.xp >= S.level*100 && S.level < 30){
    S.xp -= S.level*100; S.level++; S.skillPoints++;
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
  S.money += m.money; gainXP(m.xp);
  log("Misi harian selesai: " + m.name + ". Hadiah " + m.xp + " XP + " + fmtRp(m.money) + ".", "good");
  saveGame(); render();
}
function hitungCicilan(harga, dpPersen, tenorBulan){
  const dp = harga * dpPersen / 100;
  const pokok = harga - dp;
  const total = pokok * (1 + 0.065 * tenorBulan / 12);
  return { dp, pokok, cicilan: total / tenorBulan };
}
function sebarkanPromo(){
  if (!S || S.fired) return;
  const dayKey = S.month*100 + S.day;
  if (S.promoDay === dayKey){ log("Promo hari ini sudah disebarkan. Besok lagi ya."); render(); return; }
  if (!spendEnergy(10)) return render();
  S.promoDay = dayKey;
  for (const l of activeLeads()){ l.interest = clamp(l.interest+4,0,100); l.lastMsg = "Lihat promo " + brand().name + " hari ini."; }
  log("Promo " + brand().name + " disebarkan. Minat semua lead aktif naik.", "good");
  gainXP(3); saveGame(); render();
}
function broadcastModel(modelName){
  if (!S || S.fired) return;
  if (!spendEnergy(10)) return render();
  let n = 0;
  for (const l of activeLeads()) if (l.model===modelName){ l.interest = clamp(l.interest+6,0,100); l.lastMsg = "Dapat info promo " + modelName + "."; n++; }
  log("Broadcast " + modelName + " terkirim ke " + n + " lead.", n ? "good" : "");
  gainXP(2); saveGame(); render();
}
function spendEnergy(cost){
  if (S.energy < cost){ log("Energi habis. Akhiri hari dulu, bro.", "bad"); return false; }
  S.energy -= cost; return true;
}

/* ---------- Prospecting ---------- */
const PROSPECT_ACTIONS = [
  { id:"sosmed", name:"📱 Posting Konten Sosmed", cost:20, desc:"Konten TikTok/IG. Lead dari digital, reputasi bisa naik.",
    run(){ const n = clamp(Math.round(rand(0,1.2) * brand().traffic * (0.6 + S.skills.digital*0.12)), 0, 2);
      if (n>0){ addLeads(n,"Sosmed / TikTok"); log("Kontenmu menghasilkan " + n + " lead baru.", "good"); }
      else log("Konten sepi hari ini. Coba hook yang lebih nendang.");
      if (Math.random()<0.3){ S.rep = clamp(S.rep+1,0,100); } gainXP(4); } },
  { id:"iklan", name:"📣 Pasang Iklan Sosmed", cost:20, money:0.3, desc:"Biaya Rp 0,3 jt. Lead masuk lewat HP, kualitas tergantung skill digital.",
    run(){ if (S.money < 0.3){ log("Tabungan tidak cukup buat iklan.", "bad"); return false; }
      S.money -= 0.3;
      const n = clamp(Math.round(rand(0.6,1.8) * (0.7 + S.skills.digital*0.15) * brand().traffic), 1, 3);
      addLeads(n,"Iklan Sosmed"); log("Iklan jalan: " + n + " lead masuk lewat HP.", "good"); gainXP(4); } },
  { id:"showroom", name:"🏢 Jaga Showroom (Walk-in)", cost:25, desc:"Sambut tamu yang datang langsung.",
    run(){ setPosTo("dealer"); const n = clamp(Math.round(rand(0.2,1.2) * brand().traffic), 0, 2);
      if (n>0){ addLeads(n,"Walk-in Showroom"); log(n + " tamu walk-in masuk pipeline.", "good"); }
      else log("Showroom sepi hari ini, belum ada walk-in.");
      gainXP(3); } },
  { id:"pameran", name:"🎪 Pameran Mall", cost:40, money:0.2, desc:"Biaya Rp 0,2 jt. Lead banyak, kualitas campur.",
    run(){ if (S.money < 0.2){ log("Tabungan tidak cukup buat pameran.", "bad"); return false; }
      S.money -= 0.2; setPosTo("mall"); const n = randInt(2,3); addLeads(n,"Pameran Mall");
      log("Pameran mall: " + n + " lead baru terkumpul.", "good"); gainXP(5); } },
  { id:"database", name:"🗂️ Follow-up Database Lama", cost:20, desc:"Hidupkan lagi lead lama yang sempat hilang/ghosting.",
    run(){ const lost = S.leads.filter(l=>l.status==="lost");
      if (!lost.length){ log("Database masih kosong. Kumpulkan lead dulu lewat walk-in, pameran, atau iklan."); return false; }
      let revived = 0;
      for (const l of lost.slice(0,3)){
        if (Math.random() < 0.4 + S.skills.followup*0.06){
          l.status = "active"; l.stage = Math.max(l.stage,1); l.interest = clamp(l.interest+18,0,95);
          l.patience = 5; l.lastMsg = "Lead lama aktif lagi dari database."; revived++;
        }
      }
      log(revived ? revived + " lead lama hidup lagi dari database." : "Database lama belum ada yang nyangkut.", revived ? "good" : "");
      gainXP(3); } },
  { id:"fleet", name:"🏭 Door-to-Door Fleet", cost:30, desc:"Butuh Level 4. Incar pembelian perusahaan.",
    run(){ if (S.level < 4){ log("Fitur fleet terbuka di Level 4.", "bad"); return false; }
      setPosTo("coworking");
      if (Math.random() < 0.5 + S.skills.jaringan*0.05){ const l = addLeads(1,"Fleet / Kantor")[0];
        l.typeId = "fleet"; l.units = randInt(2,4);
        log("Perusahaan " + l.name + " berminat fleet " + l.units + " unit!", "good"); }
      else log("Kunjungan fleet belum membuahkan hasil.");
      gainXP(5); } },
  { id:"arena", name:"🎪 Pameran Besar Arena Event", cost:50, money:0.5, desc:"Biaya Rp 0,5 jt. Lead banyak dari event otomotif besar.",
    run(){ if (S.money < 0.5){ log("Tabungan tidak cukup buat pameran besar.", "bad"); return false; }
      S.money -= 0.5; setPosTo("arena"); const n = randInt(3,5); addLeads(n,"Arena Event");
      log("Pameran besar: " + n + " lead baru terkumpul!", "good"); gainXP(6); } },
  { id:"wisata", name:"📸 Konten di Area Wisata", cost:20, desc:"Buat konten di spot wisata. Lead + reputasi.",
    run(){ setPosTo("wisata"); const n = clamp(Math.round(rand(0.4,1.4) * (0.7 + S.skills.digital*0.15)), 1, 2);
      addLeads(n,"Area Wisata"); S.rep = clamp(S.rep+1,0,100);
      log("Konten wisata jadi: " + n + " lead masuk, reputasi naik.", "good"); gainXP(4); } },
  { id:"coaching", name:"👥 Coaching Tim", cost:25, desc:"Khusus SPV ke atas. Naikkan performa tim bulan ini.",
    run(){ if (rank().team === 0){ log("Kamu belum punya tim. Naik SPV dulu.", "bad"); return false; }
      S.teamBoost += 1; log("Tim makin semangat. Boost performa bulan ini: +" + (S.teamBoost*5) + "%.", "good"); gainXP(4); } }
];

function doProspect(id){
  const act = PROSPECT_ACTIONS.find(a=>a.id===id);
  if (!act || S.fired) return;
  if (!spendEnergy(act.cost)) { render(); return; }
  const ok = act.run();
  if (ok === false) S.energy += act.cost; else bump("prospect");
  saveGame(); render();
}

function doBroadcast(){
  if (!S || S.fired) return;
  if (!spendEnergy(15)) return render();
  let revived = 0;
  for (const l of activeLeads()){ l.interest = clamp(l.interest+3,0,100); l.lastMsg = "Dapat broadcast promo " + brand().name + "."; }
  for (const l of S.leads.filter(x=>x.status==="lost").slice(0,3)){
    if (revived < 2 && Math.random() < 0.35){
      l.status = "active"; l.stage = Math.max(l.stage,1); l.interest = clamp(l.interest+15,0,95);
      l.patience = 5; l.lastMsg = "Balas broadcast promo brand baru."; revived++;
    }
  }
  log("Broadcast promo terkirim ke semua lead." + (revived ? " " + revived + " lead lama ikut balas!" : ""), "good");
  gainXP(3); saveGame(); render();
}

/* ---------- Aksi ke Lead ---------- */
function leadAction(leadId, action){
  const lead = S.leads.find(l=>l.id===leadId);
  if (!lead || lead.status!=="active" || S.fired) return;
  const t = buyerType(lead);
  const sk = S.skills;
  S.selectedLeadId = lead.id;
  const mark = () => { if (!S.actedToday.includes(lead.id)) S.actedToday.push(lead.id); };

  if (action==="chat"){
    if (!spendEnergy(8)) return render();
    mark(); bump("chat");
    const chance = 50 + sk.komunikasi*4 + (lead.interest-50)*0.15;
    if (Math.random()*100 < chance){
      if (lead.stage===0) lead.stage = 1;
      lead.interest = clamp(lead.interest + randInt(4,9), 0, 100);
      lead.patience += 1;
      log(lead.name + " (" + t.name + ") membalas chat. Minat naik ke " + lead.interest + "%.", "good");
    } else { lead.patience -= 1; log(lead.name + " cuma read doang. Sabar, follow-up lagi besok."); }
    gainXP(2);
  }
  else if (action==="followup"){
    if (!spendEnergy(8)) return render();
    mark();
    bump("fu");
    lead.fuCount = (lead.fuCount||0) + 1;
    const fuGain = Math.max(1, Math.round((randInt(3,7) + Math.round(sk.followup/2)) * Math.max(0.25, 1 - lead.fuCount*0.15)));
    lead.interest = clamp(lead.interest + fuGain, 0, 100);
    log("Follow-up " + lead.name + ": minat " + lead.interest + "%, kesabaran bertambah.", "good");
    gainXP(2);
  }
  else if (action==="meet"){
    if (!spendEnergy(8)) return render();
    mark();
    lead.location = S.location;
    if (lead.stage===0 && Math.random()*100 < 60 + sk.komunikasi*4) lead.stage = 1;
    lead.interest = clamp(lead.interest + randInt(4,8), 0, 100);
    lead.patience += 1;
    lead.lastMsg = "Datang ketemu langsung di " + (LOCATIONS.find(x=>x.id===S.location)||{}).name + ".";
    log(lead.name + " datang ketemu langsung. Minat " + lead.interest + "%.", "good");
    gainXP(3);
  }
  else if (action==="testdrive"){
    if (!spendEnergy(15)) return render();
    mark();
    const chance = 30 + sk.produk*4 + lead.interest*0.25;
    if (Math.random()*100 < chance){
      lead.stage = Math.max(lead.stage, 2); lead.patience += 1; lead.location = "sirkuit"; setPosTo("sirkuit"); bump("td");
      let gain = randInt(10,16);
      if (t.id==="hunter") gain = Math.round(gain/3);
      lead.interest = clamp(lead.interest + gain, 0, 100);
      log("Test drive " + lead.name + " beres! Minat naik ke " + lead.interest + "%.", "good");
    } else { lead.patience -= 1; log(lead.name + " menunda test drive. Jadwal ulang ya."); }
    gainXP(4);
  }
  else if (action==="simulasi"){
    if (!spendEnergy(12)) return render();
    mark();
    lead.creditChecked = true;
    const chance = t.credit + sk.followup*2;
    lead.creditOk = Math.random()*100 < chance;
    if (lead.creditOk){ lead.interest = clamp(lead.interest+7,0,100);
      log("Simulasi kredit " + lead.name + ": leasing kasih lampu hijau awal.", "good"); }
    else { lead.interest = clamp(lead.interest-8,0,100);
      log("Simulasi kredit " + lead.name + ": data kredit bermasalah. Perlu DP lebih besar / penjamin.", "bad"); }
    gainXP(3);
  }
  else if (action==="appraisal"){
    if (!spendEnergy(15)) return render();
    mark();
    lead.appraisalDone = true;
    const gain = t.id==="tukartambah" ? randInt(10,16) : randInt(3,6);
    lead.interest = clamp(lead.interest + gain, 0, 100);
    log("Appraisal mobil lama " + lead.name + " selesai. Minat " + lead.interest + "%.", "good");
    gainXP(3);
  }
  else if (action==="nego"){
    if (!spendEnergy(18)) return render();
    mark();
    lead.stage = Math.max(lead.stage, 3); lead.patience += 1;
    lead.negotiated = true;
    const demand = Math.round((t.nego/100) * lead.price * 0.06 * (1 - sk.nego*0.04));
    lead.discount = Math.max(lead.discount, demand);
    lead.interest = clamp(lead.interest + randInt(5,9), 0, 100);
    log("Negosiasi " + lead.name + ": minta diskon " + fmtRp(lead.discount) + ". Minat " + lead.interest + "%.");
    gainXP(4);
  }
  else if (action==="spk"){
    if (!spendEnergy(20)) return render();
    mark();
    if (lead.interest < 70){ log(lead.name + " belum cukup yakin buat SPK (minat " + lead.interest + "%). Panaskan dulu.", "bad"); S.energy += 20; return render(); }
    let chance = (lead.interest-40)*0.95 - t.nego*0.25 + sk.nego*3 + sk.komunikasi*1.5;
    if (t.id==="tukartambah" && !lead.appraisalDone) chance -= 20;
    if (lead.creditOk === false) chance -= 15;
    if (Math.random()*100 < chance){
      lead.stage = 4; bump("spk");
      log("SPK! " + lead.name + " tanda tangan pemesanan " + lead.model + (lead.units>1 ? " x" + lead.units : "") + ". Tinggal proses DO.", "good");
      gainXP(10);
    } else { lead.patience -= 2; log(lead.name + " masih mikir-mikir soal SPK. Jangan menyerah."); }
  }
  else if (action==="do"){
    if (!spendEnergy(15)) return render();
    mark();
    let chance = 52 + sk.followup*2 + (S.doBoost||0) + (S.doBoostDay === S.month*100 + S.day ? 10 : 0);
    if (!lead.creditChecked && t.credit < 60) chance -= 20;
    if (lead.creditOk === false) chance -= 35;
    if (t.id==="sultan") chance += 15;
    if (Math.random()*100 < chance){
      lead.status = "done"; bump("do");
      S.units += lead.units; S.totalUnitsCareer += lead.units;
      const discFactor = clamp(1 - (lead.discount / Math.max(lead.price,1)) * 2.5, 0.4, 1);
      const comm = lead.units * rank().commission * brand().commission * discFactor;
      S.commissionEarned += comm;
      S.rep = clamp(S.rep + 2, 0, 100);
      log("DO! " + lead.model + " terkirim ke " + lead.name + ". Komisi masuk " + fmtRp(comm) + ".", "good");
      gainXP(25);
    } else if (Math.random() < 0.35){
      lead.status = "lost"; S.rep = clamp(S.rep-2,0,100);
      log("SPK " + lead.name + " batal: leasing menolak / unit indent kelamaan. Nyesek.", "bad");
    } else { lead.patience -= 2; log("DO " + lead.name + " tertunda: stok/leasing belum beres. Coba lagi besok."); }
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
  for (const lead of activeLeads()){
    if (lead.location === "sirkuit") lead.location = "dealer";
    lead.daysOld++; lead.patience--;
    if (!S.actedToday.includes(lead.id)) lead.interest = clamp(lead.interest-3,0,100);
    const t = buyerType(lead);
    if (lead.patience <= 0){
      if (Math.random()*100 < t.ghost + 25){
        lead.status = "lost";
        log(lead.name + " (" + t.name + ") ghosting. Lead hilang.", "bad");
      } else lead.patience = 2;
    }
  }
  if (rank().team > 0){
    const daily = Math.random() < 0.55 ? randInt(0, Math.max(1, Math.round(rank().team*0.25))) : 0;
    if (daily>0){ S.teamUnitsSoFar += daily; log("Tim kamu DO " + daily + " unit hari ini. Total tim bulan ini: " + S.teamUnitsSoFar + "."); }
  }
  if (Math.random() < 0.25) pick(EVENTS).run();
  S.actedToday = [];
  S.dailyStats = { fu:0, td:0, spk:0, do:0, prospect:0, chat:0 };
  S.claimedMissions = [];
  S.dailyFlags = {};
  S.day++;
  S.energy = S.maxEnergy || 100;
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
  const income = r.salary + S.commissionEarned + override + bonus;
  const expenses = 3.0;
  S.money += income - expenses;

  const report = { month:S.month, units, target, hit, salary:r.salary, commission:S.commissionEarned,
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

  S.month++; S.day = 1; S.energy = S.maxEnergy || 100;
  S.units = 0; S.teamUnitsSoFar = 0; S.commissionEarned = 0; S.teamBoost = 0; S.doBoost = 0;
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
    S.month = 1; S.day = 1; S.energy = 100;
    S.units = 0; S.teamUnitsSoFar = 0; S.commissionEarned = 0; S.teamBoost = 0;
    let carried = 0;
    for (const l of S.leads){
      const nearest = b.models.reduce((best,m)=> Math.abs(m.price-l.price) < Math.abs(best.price-l.price) ? m : best, b.models[0]);
      l.model = nearest.name; l.price = nearest.price;
      if (l.status==="active"){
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
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ S, leadSeq })); } catch(e){}
}
function loadGame(){
  if (typeof localStorage === "undefined") return false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    S = data.S; leadSeq = data.leadSeq || 100;
    S.location = S.location || "showroom"; S.selectedLeadId = S.selectedLeadId || null;
    S.view = ["map","aktivitas","customer","inventori","karier","event"].includes(S.view) ? S.view : "map";
    const OLD_LOC = { showroom:"dealer", testdrive:"sirkuit", kantor:"coworking" };
    S.location = OLD_LOC[S.location] || S.location || "rumah";
    S.maxEnergy = S.maxEnergy || 100; S.doBoost = S.doBoost || 0; S.doBoostDay = S.doBoostDay || 0; S.dailyFlags = S.dailyFlags || {};
    const pin0 = LOCATIONS.find(x=>x.id===S.location);
    S.mapX = (typeof S.mapX === "number") ? S.mapX : (pin0 ? pin0.x : 62);
    S.mapY = (typeof S.mapY === "number") ? S.mapY : (pin0 ? pin0.y : 78);
    for (const l of (S.leads||[])) l.location = OLD_LOC[l.location] || l.location;
    S.dailyStats = S.dailyStats || { fu:0, td:0, spk:0, do:0, prospect:0, chat:0 };
    S.claimedMissions = S.claimedMissions || []; S.promoDay = S.promoDay || 0;
    for (const l of (S.leads||[])){ l.location = l.location || SOURCE_LOCATION[l.source] || "phone"; l.fuCount = l.fuCount||0; l.lastMsg = l.lastMsg || ""; }
    return true;
  } catch(e){ return false; }
}
function resetGame(){
  if (typeof localStorage !== "undefined") localStorage.removeItem(SAVE_KEY);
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
  if (cost > 0 && !spendEnergy(cost)) return render();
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
    if (!spendEnergy(10)) return render();
    lead.creditChecked = true;
    lead.creditOk = Math.random()*100 < buyerType(lead).credit + 25 + S.skills.followup*2;
    if (lead.creditOk){ lead.interest = clamp(lead.interest+5,0,100); log("Konsultasi leasing " + lead.name + ": peluang approval bagus!", "good"); }
    else log("Konsultasi leasing " + lead.name + ": masih perlu DP lebih besar / penjamin.", "bad");
    gainXP(3);
  }
  else if (id==="training"){
    if ((S.dailyFlags.train||0) >= 2){ log("Training hari ini sudah cukup. Besok lagi."); render(); return; }
    if (S.money < 0.3){ log("Tabungan tidak cukup buat training.", "bad"); render(); return; }
    if (!spendEnergy(20)) return render();
    S.money -= 0.3; S.dailyFlags.train = (S.dailyFlags.train||0)+1;
    gainXP(30); log("Training selesai: +30 XP.", "good");
  }
  else if (id==="observasi"){
    if (!spendEnergy(10)) return render();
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
    if (S.money < 0.1){ log("Tabungan tidak cukup buat makan.", "bad"); render(); return; }
    S.money -= 0.1; S.energy = clamp(S.energy+30, 0, S.maxEnergy||100);
    log("Makan enak: energi +30.", "good");
  }
  else if (id==="gym"){
    if ((S.maxEnergy||100) >= 150){ log("Stamina sudah maksimal."); render(); return; }
    if (!spendEnergy(20)) return render();
    S.maxEnergy = (S.maxEnergy||100) + 5;
    log("Latihan gym: energi maksimal naik jadi " + S.maxEnergy + ".", "good"); gainXP(5);
  }
  else if (id==="bengkel"){
    if (S.money < 0.2){ log("Tabungan tidak cukup buat aksesoris.", "bad"); render(); return; }
    if (!spendEnergy(10)) return render();
    S.money -= 0.2; S.doBoost = 10;
    log("Unit disiapkan + aksesoris: peluang DO naik bulan ini.", "good");
  }
  else if (id==="distribusi"){
    if (!spendEnergy(10)) return render();
    S.doBoostDay = dayKey();
    log("Distribusi unit lancar: peluang DO naik hari ini.", "good");
  }
  else if (id==="camping"){
    if (S.dailyFlags.camping){ log("Sudah healing hari ini."); render(); return; }
    if (S.money < 0.2){ log("Tabungan tidak cukup buat camping.", "bad"); render(); return; }
    S.money -= 0.2; S.dailyFlags.camping = true;
    S.energy = S.maxEnergy||100; S.rep = clamp(S.rep+2,0,100);
    log("Healing di camping ground: energi penuh, reputasi naik.", "good");
  }
  else if (id==="apartemen"){
    if (S.money < 5){ log("Upgrade hunian butuh Rp 5 jt. Tabungan belum cukup.", "bad"); render(); return; }
    S.money -= 5; S.rep = clamp(S.rep+5,0,100);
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
let calcModelIdx = 0, calcDp = 20, calcTenor = 36;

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
  if (lead.stage === 4) return "SPK sudah tanda tangan. Kapan unitnya bisa dikirim?";
  if (t.id === "pembanding" && lead.stage >= 2) return "Di dealer sebelah saya dikasih lebih murah lho. Bisa samain?";
  if (t.id === "sultan") return "Saya maunya cepat dan trim tertinggi. Cash, nggak pakai ribet.";
  if (t.id === "kredit") return "Cicilannya bisa dibuat ringan nggak? DP saya terbatas.";
  if (t.id === "tukartambah") return "Mobil lama saya dihargai berapa kalau tukar tambah?";
  if (t.id === "fleet") return "Kami butuh beberapa unit buat operasional kantor.";
  if (t.id === "php") return "Nanti saya kabari lagi ya...";
  if (t.id === "hunter" && lead.stage >= 2) return "Boleh coba test drive sekali lagi?";
  if (lead.stage === 0) return "Halo, saya tertarik " + lead.model + ". Masih ada unitnya?";
  if (lead.stage === 1) return "Boleh info harga, promo, dan simulasi cicilannya?";
  if (lead.stage === 2) return "Test drive-nya enak juga. Lanjut bahas harga yuk.";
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
function setPhoneView(v){ phoneView = v; phoneLeadId = null; render(); }
function setCalc(field, value){
  if (field==="model") calcModelIdx = parseInt(value,10)||0;
  if (field==="dp") calcDp = parseInt(value,10)||20;
  if (field==="tenor") calcTenor = parseInt(value,10)||36;
  render();
}
function kirimSimulasi(){
  const lead = S.leads.find(l=>l.id===(phoneLeadId||S.selectedLeadId) && l.status==="active");
  const model = brand().models[calcModelIdx] || brand().models[0];
  const c = hitungCicilan(model.price, calcDp, calcTenor);
  if (!lead){ log("Simulasi " + model.name + ": DP " + fmtRp(c.dp) + ", cicilan " + fmtRp(c.cicilan) + "/bulan x" + calcTenor + ". Pilih lead di Chat Customer buat kirim simulasinya."); render(); return; }
  log("Simulasi terkirim ke " + lead.name + ": " + model.name + " DP " + fmtRp(c.dp) + ", cicilan " + fmtRp(c.cicilan) + "/bulan x" + calcTenor + ".", "good");
  leadAction(lead.id, "simulasi");
}

function leadButtons(lead, direct){
  const t = buyerType(lead);
  let h = "";
  const b = (action,label) => '<button class="btn small" onclick="leadAction(' + lead.id + ',\'' + action + '\')">' + label + "</button>";
  if (direct){
    h += lead.stage===0 ? b("chat","🗣️ Ngobrol") : b("followup","🗣️ Ngobrol Lagi");
    if (lead.stage>=1 && lead.stage<3) h += b("testdrive","🚗 Test Drive");
    if (t.id==="tukartambah" && !lead.appraisalDone) h += b("appraisal","🔄 Appraisal TT");
    if (lead.stage>=2 && lead.stage<4) h += b("nego","🤝 Negosiasi");
    if (lead.stage>=2 && lead.stage<4) h += b("spk","✍️ Push SPK");
    if (lead.stage===4) h += b("do","🔑 Proses DO");
  } else {
    if (lead.stage===0) h += b("chat","💬 Chat WA");
    h += b("followup","🔁 Follow-up");
    if (!lead.creditChecked) h += b("simulasi","🧮 Simulasi Kredit");
    if (lead.location !== S.location) h += b("meet","📍 Ajak Ketemu");
    if (t.id==="tukartambah" && !lead.appraisalDone) h += b("appraisal","🔄 Appraisal TT");
    if (lead.stage>=2 && lead.stage<4) h += b("spk","✍️ Push SPK");
    if (lead.stage===4) h += b("do","🔑 Proses DO");
  }
  return h;
}



function renderBottomNav(){
  const items = [
    ["map","🗺️","Map"],["aktivitas","🎯","Aktivitas"],["customer","👥","Customer"],
    ["inventori","🚗","Inventori"],["karier","🏆","Karier"],["event","🎁","Event"]
  ];
  const newCount = activeLeads().filter(l=>l.stage===0).length;
  el("bottomNav").innerHTML = items.map(([v,icon,label]) =>
    '<button class="nav-item' + (S.view===v ? " active" : "") + '" onclick="setView(\'' + v + '\')">' + icon + "<span>" + label +
    (v==="customer" && newCount ? ' <span class="nav-badge">' + newCount + "</span>" : "") + "</span></button>"
  ).join("") + '<button class="nav-run" onclick="endDay()">📅 Jalankan Hari Ini ▶</button>';
}

let prevMapX = null, prevMapY = null;

function locationActionsHTML(locId){
  const b = (fn,label) => '<button class="btn small" onclick="' + fn + '">' + label + "</button>";
  const lead = S.leads.find(l=>l.id===S.selectedLeadId && l.status==="active");
  switch(locId){
    case "rumah": return b("doLocationAction('tidur')","😴 Tidur (Akhiri Hari)") + b("setView('karier')","📊 Lihat Laporan");
    case "dealer": return b("doProspect('showroom')","🏢 Jaga Showroom (Walk-in)");
    case "mall": return b("doProspect('pameran')","🎪 Buka Booth Pameran");
    case "arena": return b("doProspect('arena')","🎪 Pameran Besar");
    case "sirkuit": return '<span class="muted small">Klik customer lalu pilih Test Drive buat coba unit di sini.</span>';
    case "leasing": return b("doLocationAction('leasing')","🏦 Konsultasi Leasing" + (lead ? " (" + esc(lead.name) + ")" : ""));
    case "bank": return b("setView('karier')","📊 Laporan & Tabungan");
    case "iklan": return b("doProspect('iklan')","📣 Pasang Iklan") + b("doProspect('sosmed')","📱 Posting Konten");
    case "coworking": return b("doProspect('fleet')","🏭 Door-to-Door Fleet") + b("doProspect('coaching')","👥 Coaching Tim");
    case "cafe": return lead ? b("leadAction(" + lead.id + ",'meet')","☕ Ajak " + esc(lead.name) + " Ketemu") : '<span class="muted small">Pilih lead di HP buat diajak ketemu di café.</span>';
    case "pasar": return b("doLocationAction('observasi')","🧺 Observasi Pasar (10 energi)");
    case "taman": return b("doLocationAction('istirahat')","🌳 Istirahat (+15 energi)");
    case "resto": return b("doLocationAction('makan')","🍽️ Makan (+30 energi, Rp 0,1 jt)");
    case "gym": return b("doLocationAction('gym')","🏋️ Latihan Stamina (20 energi)");
    case "bengkel": return b("doLocationAction('bengkel')","🔧 Pasang Aksesoris (Rp 0,2 jt)");
    case "spbu": return '<span class="muted small">Tangki penuh. Siap keliling kota lagi.</span>';
    case "pelabuhan": return b("doLocationAction('distribusi')","🚢 Cek Distribusi Unit (10 energi)");
    case "wisata": return b("doProspect('wisata')","📸 Buat Konten Wisata");
    case "universitas": return b("doLocationAction('training')","🎓 Training Skill (+30 XP, Rp 0,3 jt)");
    case "camping": return b("doLocationAction('camping')","🏕️ Healing (Rp 0,2 jt)");
    case "apartemen": return b("doLocationAction('apartemen')","🏢 Upgrade Hunian (Rp 5 jt)");
    case "menara": return b("doLocationAction('menara')", S.level>=10 ? "🗼 Naik Menara View" : "🔒 Terkunci (Level 10)");
    default: return '<span class="muted small">Kamu lagi di jalan. Klik pin lokasi atau jalan pakai D-pad / tombol panah.</span>';
  }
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
  let h = '<div class="rotate-hint">📱 Putar HP ke landscape (16:9) buat pengalaman map terbaik.</div>';
  h += '<div class="map-wrap" onclick="mapClick(event)">' +
    '<img class="map-bg" src="map-bg.jpg" alt="Map kota">' + pins + custTokens +
    '<div class="map-char" id="mapChar" style="left:' + S.mapX + "%;top:" + S.mapY + '%">' + salesmanSVG(52) + '<br><span class="name-tag">' + esc(S.name) + "</span></div>" +
    '<div class="map-hint">📍 ' + (loc ? loc.name : "Di jalan") + " • Klik map / pin buat jalan</div>" +
    '<div class="dpad"><button class="up" onclick="event.stopPropagation();moveStep(0,-5)">▲</button>' +
    '<button class="left" onclick="event.stopPropagation();moveStep(-5,0)">◀</button>' +
    '<button class="right" onclick="event.stopPropagation();moveStep(5,0)">▶</button>' +
    '<button class="down" onclick="event.stopPropagation();moveStep(0,5)">▼</button></div></div>';

  h += '<div class="location-panel"><h4>' + (loc ? loc.icon + " " + loc.name + (loc.id==="dealer" ? " — " + esc(brand().name) : "") : "🛣️ Di Jalan") + "</h4>" +
    '<div class="muted small">' + (loc ? loc.desc : "Belum sampai lokasi mana pun.") + "</div>" +
    '<div class="lead-actions">' + locationActionsHTML(S.location) + "</div>" +
    '<div class="scene-stats" style="margin-top:.5rem"><span class="stat-card deals">🤝 Customer Deals <b>' + activeLeads().length + '</b></span>' +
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
      " • Minat " + lead.interest + "% • Kesabaran " + lead.patience + " hari • " +
      (lead.creditChecked ? (lead.creditOk ? "Kredit OK" : "Kredit bermasalah") : "Kredit belum dicek") +
      (lead.discount>0 ? " • Diskon diminta " + fmtRp(lead.discount) : "") + "</div>" +
      '<div class="mini-progress"><div style="width:' + lead.interest + '%"></div></div>' +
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
  return "<h3>🚗 Katalog " + esc(brand().name) + "</h3>" + '<div class="card-grid">' + brand().models.map(m => {
    const n = activeLeads().filter(l=>l.model===m.name).length;
    const c = hitungCicilan(m.price, 20, 36);
    return '<div class="model-card"><div class="car-emoji">🚙</div><b>' + esc(m.name) + "</b>" +
      '<div class="muted small">' + fmtRp(m.price) + " • DP 20% cicilan " + fmtRp(c.cicilan) + "/bln x36</div>" +
      '<div class="small">' + n + " lead berminat</div>" +
      '<button class="btn small" onclick="broadcastModel(\'' + m.name.replace(/'/g,"") + '\')">📣 Broadcast Model Ini (10 energi)</button></div>';
  }).join("") + "</div>";
}

function stageData(){
  const all = S.leads.slice().sort((a,b)=> (a.status===b.status ? b.interest-a.interest : a.status==="active" ? -1 : 1));
  return "<h3>👥 Data Customer (" + activeLeads().length + " aktif, " + S.leads.filter(l=>l.status==="lost").length + " database lama)</h3>" +
    (all.length ? all.map(l =>
      '<div class="row-item"><span class="avatar" style="background:' + (SHIRT_COLORS[l.typeId]||"#38bdf8") + '">' + esc(l.name.charAt(0)) + "</span>" +
      '<span class="meta"><b>' + esc(l.name) + "</b> • " + esc(l.model) + '<br><span class="muted small">' + buyerType(l).name + " • " + (l.status==="active" ? STAGES[l.stage] + " • minat " + l.interest + "%" : l.status==="done" ? "Sudah DO ✅" : "Database lama") + " • " + esc(l.source) + "</span></span>" +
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
    '<br><span class="muted small">Komisi bulan ini ' + fmtRp(S.commissionEarned) + " • Total karier " + S.totalUnitsCareer + " unit • Tabungan " + fmtRp(S.money) + "</span></span></div>" +
    '<div class="progress"><div style="width:' + clamp(totalUnits()/tgt*100,0,100) + '%"></div></div>' +
    "<h3>Riwayat Bulan</h3>" + (S.history.length ? '<div class="history">' + S.history.slice(0,10).map(h =>
      "<div>Bulan " + h.month + " • " + h.brand + " (" + h.rank + "): " + h.units + "/" + h.target + " unit " + (h.hit ? "✅" : "❌") + " • masuk " + fmtRp(h.income - h.expenses) + "</div>"
    ).join("") + "</div>" : '<div class="empty">Belum ada bulan selesai.</div>') +
    '<div class="log-feed">' + S.log.slice(0,12).map(l =>
      '<div class="log-item ' + l.kind + '"><span class="muted">B' + l.month + " H" + l.day + "</span> " + esc(l.msg) + "</div>"
    ).join("") + "</div>";
}

function stageProspek(){
  return "<h3>🚗➕ Tambah Prospek</h3><p class='muted small'>Lead cuma bisa didapat dari sini: walk-in, pameran, konten, iklan, fleet, atau database lama.</p>" +
    PROSPECT_ACTIONS.map(a =>
      '<button class="btn action-btn" onclick="doProspect(\'' + a.id + '\')">' + a.name +
      " <span class='badge'>" + a.cost + " energi</span><small>" + a.desc + "</small></button>"
    ).join("");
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
    '<button class="btn" onclick="doBroadcast()">📣 Broadcast Promo ke Semua Lead (15 energi)</button>';
}

function renderStage(){
  const v = S.view || "map";
  el("stageBody").innerHTML =
    v==="aktivitas" ? stageProspek() + stageMisi() :
    v==="customer" ? stageData() + stageJadwal() :
    v==="inventori" ? stageKatalog() :
    v==="karier" ? stagePeringkat() + stageTarget() + stageLaporan() :
    v==="event" ? stagePromo() :
    stageMap();
  animateMapChar();
}

function renderPhone(){
  el("phoneClock").textContent = "B" + S.month + " H" + S.day;
  const leads = activeLeads();
  const newCount = leads.filter(l=>l.stage===0).length;
  if (phoneView === "tools"){
    el("phoneBody").innerHTML =
      '<button class="tool-btn iklan" onclick="setPhoneView(\'iklan\')"><span class="tic">📣</span><span><b>Iklan</b><span>Buat & Kelola Iklan Promo</span></span></button>' +
      '<button class="tool-btn chat" onclick="setPhoneView(\'chat\')">' + (newCount>0 ? '<span class="tool-badge">' + newCount + "</span>" : "") + '<span class="tic">💬</span><span><b>Chat Customer</b><span>Balas & Follow Up Prospek</span></span></button>' +
      '<button class="tool-btn kalk" onclick="setPhoneView(\'kalkulator\')"><span class="tic">🧮</span><span><b>Kalkulator</b><span>Simulasi Kredit, DP, & Cicilan</span></span></button>' +
      '<div class="bubble sys">' + leads.length + " lead aktif • " + leads.filter(l=>l.stage===4).length + " SPK • " + S.leads.filter(l=>l.status==='lost').length + " database lama</div>" +
      '<button class="btn" onclick="doBroadcast()">📣 Broadcast Promo (15 energi)</button>';
    return;
  }
  if (phoneView === "iklan"){
    el("phoneBody").innerHTML =
      '<div class="chat-head"><button class="btn small" onclick="setPhoneView(\'tools\')">←</button><b>Iklan & Konten</b></div>' +
      PROSPECT_ACTIONS.filter(a=>["sosmed","iklan"].includes(a.id)).map(a =>
        '<button class="btn action-btn" onclick="doProspect(\'' + a.id + '\')">' + a.name + " <span class='badge'>" + a.cost + " energi</span><small>" + a.desc + "</small></button>"
      ).join("") +
      '<button class="btn action-btn" onclick="doBroadcast()">📣 Broadcast Promo<small>Kirim promo ke semua lead + hidupkan database lama (15 energi)</small></button>';
    return;
  }
  if (phoneView === "kalkulator"){
    const model = brand().models[calcModelIdx] || brand().models[0];
    const c = hitungCicilan(model.price, calcDp, calcTenor);
    el("phoneBody").innerHTML =
      '<div class="chat-head"><button class="btn small" onclick="setPhoneView(\'tools\')">←</button><b>Kalkulator Kredit</b></div>' +
      '<div class="calc"><label>Model</label><select onchange="setCalc(\'model\',this.value)">' +
      brand().models.map((m,i)=>'<option value="' + i + '"' + (i===calcModelIdx ? " selected" : "") + ">" + esc(m.name) + " — " + fmtRp(m.price) + "</option>").join("") + "</select>" +
      '<label>DP (%)</label><select onchange="setCalc(\'dp\',this.value)">' + [10,15,20,25,30,40,50].map(d=>'<option value="' + d + '"' + (d===calcDp ? " selected" : "") + ">" + d + "%</option>").join("") + "</select>" +
      '<label>Tenor (bulan)</label><select onchange="setCalc(\'tenor\',this.value)">' + [12,24,36,48,60].map(t=>'<option value="' + t + '"' + (t===calcTenor ? " selected" : "") + ">" + t + " bulan</option>").join("") + "</select>" +
      '<div class="calc-result">DP: <b>' + fmtRp(c.dp) + "</b><br>Pokok kredit: <b>" + fmtRp(c.pokok) + "</b><br>Cicilan: <b>" + fmtRp(c.cicilan) + "/bulan</b> x" + calcTenor + "</div>" +
      '<button class="btn primary big" onclick="kirimSimulasi()">Kirim Simulasi ke Lead</button></div>';
    return;
  }
  // chat view
  const filters = [["all","Semua"],["baru","Baru"],["proses","Proses"],["spk","SPK"]];
  let h = '<div class="chat-head"><button class="btn small" onclick="setPhoneView(\'tools\')">←</button><b>Chat Customer</b><span class="badge">' + leads.length + " aktif</span></div>";
  const open = leads.find(l=>l.id===phoneLeadId);
  if (open){
    const t = buyerType(open);
    h += '<div class="chat-wrap"><div class="chat-head"><button class="btn small" onclick="phoneBack()">←</button><b>' + esc(open.name) + '</b><span class="badge">' + t.name + "</span></div>" +
      '<div class="bubble them">“' + esc(customerLine(open)) + '”</div>' +
      '<div class="bubble sys">' + esc(open.model) + " • " + STAGES[open.stage] + " • Minat " + open.interest + "% • " + esc(open.lastMsg || "") + "</div>" +
      '<div class="lead-actions">' + leadButtons(open, false) + "</div></div>";
    el("phoneBody").innerHTML = h;
    return;
  }
  h += '<div class="phone-filters">' + filters.map(f =>
    '<button class="btn' + (phoneFilter===f[0] ? " active-loc" : "") + '" onclick="setPhoneFilter(\'' + f[0] + '\')">' + f[1] + "</button>"
  ).join("") + "</div>";
  let list = leads;
  if (phoneFilter==="baru") list = leads.filter(l=>l.stage===0);
  else if (phoneFilter==="proses") list = leads.filter(l=>l.stage>=1 && l.stage<=3);
  else if (phoneFilter==="spk") list = leads.filter(l=>l.stage===4);
  list = list.slice().sort((a,b)=>b.interest-a.interest);
  h += list.length ? list.map(l =>
    '<button class="phone-lead" onclick="phoneOpen(' + l.id + ')">' +
    '<span class="avatar" style="background:' + (SHIRT_COLORS[l.typeId] || "#38bdf8") + '">' + esc(l.name.charAt(0)) + "</span>" +
    '<span class="meta"><b>' + esc(l.name) + " • " + STAGES[l.stage] + "</b><span>" + esc(l.model) + " • minat " + l.interest + "%</span><span>" + esc(l.lastMsg || l.source) + "</span></span></button>"
  ).join("") : '<div class="empty">Belum ada lead di filter ini.<br>Tambah prospek lewat tombol merah di bawah.</div>';
  el("phoneBody").innerHTML = h;
}

function render(){
  if (typeof document === "undefined" || !S) return;
  el("hudEnergy").textContent = S.energy + "/" + (S.maxEnergy||100);
  el("hudMoney").textContent = fmtRp(S.money);
  el("hudRep").textContent = S.rep;
  el("hudTime").textContent = "B" + S.month + " H" + S.day + "/30";
  el("playerAvatar").innerHTML = salesmanSVG(44);
  el("stName").textContent = S.name;
  el("stRankBrand").textContent = rank().name + " • " + brand().name + (S.sp>0 ? " • SP" + S.sp : "");
  el("stLevel").textContent = "Lv " + S.level;
  el("xpText").textContent = S.xp + "/" + (S.level*100) + " XP";
  el("xpBar").style.width = clamp(S.xp/(S.level*100)*100,0,100) + "%";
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
    "<tr><td>Komisi unit sendiri</td><td>" + fmtRp(r.commission) + "</td></tr>" +
    (r.teamUnits>0 ? "<tr><td>Override tim (" + r.teamUnits + " unit)</td><td>" + fmtRp(r.override) + "</td></tr>" : "") +
    (r.bonus>0 ? "<tr><td>Bonus target</td><td>" + fmtRp(r.bonus) + "</td></tr>" : "") +
    "<tr><td>Biaya hidup</td><td>-" + fmtRp(r.expenses) + "</td></tr>" +
    "<tr><td><b>Total masuk tabungan</b></td><td>" + fmtRp(r.income - r.expenses) + "</td></tr></table>" +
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
  module.exports = { BRANDS, RANKS, BUYER_TYPES, LOCATIONS, MISSIONS, dailyMissions, claimMission, hitungCicilan, sebarkanPromo, broadcastModel, newGame, addLeads, doProspect, doBroadcast, leadAction, endDay, endMonth,
    applyToBrand, spendSkillPoint, monthTarget, totalUnits, activeLeads, setView, setPhoneView, phoneOpen, moveTo, moveStep, doLocationAction, getState: () => S };
}
