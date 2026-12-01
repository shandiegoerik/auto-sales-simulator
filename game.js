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
    leads:[], log:[], history:[], actedToday:[], fired:false, totalUnitsCareer:0
  };
  log("Hari pertama probation di " + brand().name + ". Target: 3 unit/bulan. Semangat, " + S.name + "!", "good");
  addLeads(2, "Walk-in Showroom");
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
    const lead = {
      id: leadSeq++, name: pick(FIRST_NAMES), typeId: type.id,
      model: model.name, price: model.price,
      stage:0, interest: clamp(type.intent + randInt(-12,8), 5, 90),
      patience: type.patience + randInt(0,2),
      creditChecked:false, creditOk:null, appraisalDone:false, negotiated:false,
      discount:0, units: type.id==="fleet" ? randInt(2,4) : 1,
      source: source || pick(SOURCES), daysOld:0, status:"active", fuCount:0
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
  { id:"showroom", name:"🏢 Jaga Showroom (Walk-in)", cost:25, desc:"Sambut tamu yang datang langsung.",
    run(){ const n = clamp(Math.round(rand(0.2,1.2) * brand().traffic), 0, 2);
      if (n>0){ addLeads(n,"Walk-in Showroom"); log(n + " tamu walk-in masuk pipeline.", "good"); }
      else log("Showroom sepi hari ini, belum ada walk-in.");
      gainXP(3); } },
  { id:"pameran", name:"🎪 Pameran Mall", cost:40, money:0.2, desc:"Biaya Rp 0,2 jt. Lead banyak, kualitas campur.",
    run(){ if (S.money < 0.2){ log("Tabungan tidak cukup buat pameran.", "bad"); return false; }
      S.money -= 0.2; const n = randInt(2,3); addLeads(n,"Pameran Mall");
      log("Pameran mall: " + n + " lead baru terkumpul.", "good"); gainXP(5); } },
  { id:"database", name:"🗂️ Follow-up Database Lama", cost:20, desc:"Gali lead lama yang belum closing.",
    run(){ const n = Math.random() < 0.35 + S.skills.followup*0.04 ? 1 : 0;
      if (n){ const l = addLeads(1,"Database Lama")[0]; l.interest = clamp(l.interest+15,0,95);
        log("Database lama hidup lagi: " + l.name + " masih berminat.", "good"); }
      else log("Database lama belum ada yang nyangkut.");
      gainXP(3); } },
  { id:"fleet", name:"🏭 Door-to-Door Fleet", cost:30, desc:"Butuh Level 4. Incar pembelian perusahaan.",
    run(){ if (S.level < 4){ log("Fitur fleet terbuka di Level 4.", "bad"); return false; }
      if (Math.random() < 0.5 + S.skills.jaringan*0.05){ const l = addLeads(1,"Fleet / Kantor")[0];
        l.typeId = "fleet"; l.units = randInt(2,4);
        log("Perusahaan " + l.name + " berminat fleet " + l.units + " unit!", "good"); }
      else log("Kunjungan fleet belum membuahkan hasil.");
      gainXP(5); } },
  { id:"coaching", name:"👥 Coaching Tim", cost:25, desc:"Khusus SPV ke atas. Naikkan performa tim bulan ini.",
    run(){ if (rank().team === 0){ log("Kamu belum punya tim. Naik SPV dulu.", "bad"); return false; }
      S.teamBoost += 1; log("Tim makin semangat. Boost performa bulan ini: +" + (S.teamBoost*5) + "%.", "good"); gainXP(4); } }
];

function doProspect(id){
  const act = PROSPECT_ACTIONS.find(a=>a.id===id);
  if (!act || S.fired) return;
  if (!spendEnergy(act.cost)) { render(); return; }
  const ok = act.run();
  if (ok === false) S.energy += act.cost;
  saveGame(); render();
}

/* ---------- Aksi ke Lead ---------- */
function leadAction(leadId, action){
  const lead = S.leads.find(l=>l.id===leadId);
  if (!lead || lead.status!=="active" || S.fired) return;
  const t = buyerType(lead);
  const sk = S.skills;
  const mark = () => { if (!S.actedToday.includes(lead.id)) S.actedToday.push(lead.id); };

  if (action==="chat"){
    if (!spendEnergy(8)) return render();
    mark();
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
    lead.fuCount = (lead.fuCount||0) + 1;
    const fuGain = Math.max(1, Math.round((randInt(3,7) + Math.round(sk.followup/2)) * Math.max(0.25, 1 - lead.fuCount*0.15)));
    lead.interest = clamp(lead.interest + fuGain, 0, 100);
    log("Follow-up " + lead.name + ": minat " + lead.interest + "%, kesabaran bertambah.", "good");
    gainXP(2);
  }
  else if (action==="testdrive"){
    if (!spendEnergy(15)) return render();
    mark();
    const chance = 30 + sk.produk*4 + lead.interest*0.25;
    if (Math.random()*100 < chance){
      lead.stage = Math.max(lead.stage, 2); lead.patience += 1;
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
      lead.stage = 4;
      log("SPK! " + lead.name + " tanda tangan pemesanan " + lead.model + (lead.units>1 ? " x" + lead.units : "") + ". Tinggal proses DO.", "good");
      gainXP(10);
    } else { lead.patience -= 2; log(lead.name + " masih mikir-mikir soal SPK. Jangan menyerah."); }
  }
  else if (action==="do"){
    if (!spendEnergy(15)) return render();
    mark();
    let chance = 52 + sk.followup*2;
    if (!lead.creditChecked && t.credit < 60) chance -= 20;
    if (lead.creditOk === false) chance -= 35;
    if (t.id==="sultan") chance += 15;
    if (Math.random()*100 < chance){
      lead.status = "done";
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
  S.day++;
  S.energy = 100;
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

  S.month++; S.day = 1; S.energy = 100;
  S.units = 0; S.teamUnitsSoFar = 0; S.commissionEarned = 0; S.teamBoost = 0;
  S.leads = S.leads.filter(l => l.status==="active" && (l.stage>=3 || Math.random()<0.5));
  for (const l of S.leads) l.patience = Math.max(l.patience, 3);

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
    S.leads = [];
    if (!voluntary) S.rep = clamp(S.rep-5,0,100);
    log("Diterima di " + b.name + " sebagai " + rank().name + ". Target baru: " + monthTarget() + " unit/bulan.", "good");
    addLeads(2,"Walk-in Showroom");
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
    return true;
  } catch(e){ return false; }
}
function resetGame(){
  if (typeof localStorage !== "undefined") localStorage.removeItem(SAVE_KEY);
  S = null;
}

/* ---------- Render ---------- */
function el(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }

function render(){
  if (typeof document === "undefined" || !S) return;
  el("stName").textContent = S.name;
  el("stRank").textContent = rank().name;
  el("stBrand").textContent = brand().name;
  el("stTime").textContent = "Bulan " + S.month + " • Hari " + S.day + "/30";
  el("stLevel").textContent = "Lv " + S.level;
  el("stMoney").textContent = fmtRp(S.money);
  el("stRep").textContent = S.rep + "/100";
  el("stSP").textContent = S.sp > 0 ? "SP" + S.sp : "Bersih";
  const tgt = monthTarget();
  el("targetText").textContent = "Target: " + totalUnits() + "/" + tgt + " unit" +
    (rank().team>0 ? " (kamu " + S.units + " + tim " + S.teamUnitsSoFar + ")" : "");
  el("targetBar").style.width = clamp(totalUnits()/tgt*100,0,100) + "%";
  el("energyText").textContent = "Energi " + S.energy + "/100";
  el("energyBar").style.width = S.energy + "%";
  el("xpText").textContent = "XP " + S.xp + "/" + (S.level*100);
  el("xpBar").style.width = clamp(S.xp/(S.level*100)*100,0,100) + "%";

  el("prospectActions").innerHTML = PROSPECT_ACTIONS.map(a =>
    '<button class="btn action-btn" onclick="doProspect(\'' + a.id + '\')">' + a.name +
    " <span class='badge'>" + a.cost + " energi</span><small>" + a.desc + "</small></button>"
  ).join("");

  const skillNames = { komunikasi:"Komunikasi", produk:"Product Knowledge", nego:"Negosiasi", followup:"Follow-up", digital:"Digital Marketing", jaringan:"Jaringan/Fleet" };
  el("skillsBox").innerHTML = Object.keys(skillNames).map(k =>
    '<div class="skill-row"><span>' + skillNames[k] + '</span><span>' + S.skills[k] + "/10" +
    (S.skillPoints>0 && S.skills[k]<10 ? ' <button class="btn small" onclick="spendSkillPoint(\'' + k + '\')">+1</button>' : "") +
    "</span></div>"
  ).join("") + (S.skillPoints>0 ? '<p class="muted small">Ada ' + S.skillPoints + ' poin skill! Klik +1 buat naikkan skill.</p>' : "");

  el("careerLadder").innerHTML = RANKS.map((r,i) =>
    '<li class="' + (i===S.rankIdx ? "current" : i<S.rankIdx ? "done" : "") + '">' + r.name +
    " <span class='muted'>(target " + Math.max(1, Math.round((r.target+r.teamTarget)*brand().targetMod)) + ")</span></li>"
  ).join("");

  const leads = activeLeads();
  el("leadCount").textContent = "(" + leads.length + " aktif)";
  if (!leads.length){
    el("pipeline").innerHTML = '<div class="empty">Pipeline kosong. Lakukan prospecting di panel kiri buat dapat lead.</div>';
  } else {
    el("pipeline").innerHTML = STAGES.map((stageName, si) => {
      const inStage = leads.filter(l=>l.stage===si);
      if (!inStage.length) return "";
      return '<div class="stage-title">' + stageName + " (" + inStage.length + ")</div>" + inStage.map(leadCard).join("");
    }).join("");
  }

  el("logFeed").innerHTML = S.log.slice(0,30).map(l =>
    '<div class="log-item ' + l.kind + '"><span class="muted">B' + l.month + " H" + l.day + "</span> " + esc(l.msg) + "</div>"
  ).join("");
  el("historyBox").innerHTML = S.history.length ? S.history.slice(0,8).map(h =>
    "<div>Bulan " + h.month + " • " + h.brand + ": " + h.units + "/" + h.target + " unit " + (h.hit ? "✅" : "❌") + " • " + fmtRp(h.income) + "</div>"
  ).join("") : '<div>Belum ada bulan selesai.</div>';
}

function leadCard(lead){
  const t = buyerType(lead);
  const hot = lead.interest >= 70;
  let buttons = "";
  const b = (action,label) => '<button class="btn small" onclick="leadAction(' + lead.id + ',\'' + action + '\')">' + label + "</button>";
  if (lead.stage===0) buttons += b("chat","💬 Chat WA");
  buttons += b("followup","🔁 Follow-up");
  if (lead.stage>=1 && lead.stage<3) buttons += b("testdrive","🚗 Test Drive");
  if (!lead.creditChecked) buttons += b("simulasi","🧮 Simulasi Kredit");
  if (t.id==="tukartambah" && !lead.appraisalDone) buttons += b("appraisal","🔄 Appraisal TT");
  if (lead.stage>=2 && lead.stage<4) buttons += b("nego","🤝 Negosiasi");
  if (lead.stage>=2 && lead.stage<4) buttons += b("spk","✍️ Push SPK");
  if (lead.stage===4) buttons += b("do","🔑 Proses DO");
  const creditTxt = lead.creditChecked ? (lead.creditOk ? "Kredit OK" : "Kredit bermasalah") : "Kredit belum dicek";
  return '<div class="lead-card"><div class="lead-head"><b>' + esc(lead.name) + '</b>' +
    '<span class="badge' + (hot ? " hot" : "") + '">' + t.name + "</span></div>" +
    '<div class="lead-meta">' + esc(lead.model) + " • " + fmtRp(lead.price) + (lead.units>1 ? " x" + lead.units + " unit" : "") +
    "<br>Sumber: " + esc(lead.source) + " • " + creditTxt +
    (lead.discount>0 ? " • Diskon diminta " + fmtRp(lead.discount) : "") +
    "<br><i>" + t.blurb + "</i></div>" +
    '<div class="lead-meta">Minat ' + lead.interest + "% • Kesabaran " + lead.patience + " hari</div>" +
    '<div class="mini-progress"><div style="width:' + lead.interest + '%"></div></div>' +
    '<div class="lead-actions">' + buttons + "</div></div>";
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
  el("btnEndDay").addEventListener("click", endDay);
  el("btnSave").addEventListener("click", () => { saveGame(); log("Karier tersimpan.", "good"); render(); });
  el("btnResign").addEventListener("click", () => { if (S && !S.fired) showJobMarket(true); });
  el("btnReset").addEventListener("click", () => {
    if (confirm("Reset karier dari nol? Save lama hilang.")){ resetGame(); location.reload(); }
  });
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", init);

if (typeof module !== "undefined" && module.exports){
  module.exports = { BRANDS, RANKS, BUYER_TYPES, newGame, addLeads, doProspect, leadAction, endDay, endMonth,
    applyToBrand, spendSkillPoint, monthTarget, totalUnits, activeLeads, getState: () => S };
}
