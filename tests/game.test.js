const assert = require("assert");

function seedRandom(seed){
  let x = seed >>> 0;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

const store = new Map();
global.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k,v) => store.set(k,String(v)),
  removeItem: (k) => store.delete(k)
};

seedRandom(20261201);
const g = require("../game.js");

function resetEnergy(s){ s.energy = s.maxEnergy || 100; s.minute = 480; }

// New game starts with the plan's cash, empty pipeline, and tutorial.
let s = g.newGame("Test", "sakura");
assert.strictEqual(s.money, 0.5);
assert.strictEqual(s.leads.length, 0);
assert.strictEqual(s.view, "beranda");
assert.strictEqual(s.tutorial.step, 0);
assert.ok(g.stockFor("Sakura Family MPV") > 0);

// Tutorial loop: walk-in -> discover -> offer -> booking -> delivery.
g.doProspect("showroom");
assert.strictEqual(s.leads.length, 1);
let lead = s.leads[0];
assert.strictEqual(s.tutorial.step, 1);
g.leadAction(lead.id, "discover");
g.leadAction(lead.id, "discover");
assert.strictEqual(lead.stage, 2);
assert.ok(lead.revealed.need && lead.revealed.budget);
g.leadAction(lead.id, "offer");
assert.strictEqual(lead.stage, 3);
assert.ok(lead.offer.affordable);
for (let i=0;i<6 && lead.stage<5;i++){
  resetEnergy(s);
  lead.interest = 95; lead.trust = 90;
  g.leadAction(lead.id, "spk");
}
assert.ok(lead.stage >= 5, "lead should reach booking");
assert.strictEqual(s.units, 0, "booking must not count as sold unit");
assert.ok(g.customerDeals() >= 1);
for (let i=0;i<8 && lead.stage===6;i++){
  resetEnergy(s);
  g.leadAction(lead.id, "finance");
  if (lead.stage===6) g.leadAction(lead.id, "dpnaik");
}
assert.strictEqual(lead.stage, 7, "finance should eventually approve in seeded run");
const moneyBeforeDelivery = s.money;
resetEnergy(s);
g.leadAction(lead.id, "do");
assert.strictEqual(lead.status, "done");
assert.ok(s.units >= 1);
assert.ok(s.money > moneyBeforeDelivery, "commission should be paid at delivery");
const unitsAfterDelivery = s.units;
g.leadAction(lead.id, "do");
assert.strictEqual(s.units, unitsAfterDelivery, "delivery reward must not duplicate");

// Calculator validation.
const calc = g.hitungCicilan(285, 20, 36);
assert.ok(Math.abs(calc.dp - 57) < 0.001);
assert.ok(calc.cicilan > 7 && calc.cicilan < 8);
const invalid = g.hitungCicilan(100, 150, -5, -1);
assert.strictEqual(invalid.cicilan, 0);
assert.ok(Number.isFinite(invalid.total));

// Unaffordable offers cannot book.
s = g.newGame("Offer", "sakura");
g.addLeads(1, "Walk-in Showroom");
lead = s.leads[0];
lead.paymentPref = "kredit";
lead.maxInstallment = 1;
lead.maxDp = 10;
lead.stage = 3;
lead.interest = 95;
lead.trust = 90;
const badOffer = g.makeOffer(lead, "Sakura Family MPV", 10, 12, 0);
assert.strictEqual(badOffer.affordable, false);
g.leadAction(lead.id, "spk");
assert.strictEqual(lead.stage, 3);
assert.strictEqual(s.units, 0);

// Exhibition hard gates and duplicate protection.
s = g.newGame("Expo", "sakura");
s.rep = 100;
s.skills.produk = 10;
s.money = 10;
s.day = 1;
const mall = g.EXHIBITIONS.find(t => t.id === "mall");
s.level = 11;
assert.strictEqual(g.exhibitionStatus(mall).ok, false);
const leadsBeforeGate = s.leads.length;
const moneyBeforeGate = s.money;
assert.strictEqual(g.joinExhibition("mall"), false);
assert.strictEqual(s.leads.length, leadsBeforeGate);
assert.strictEqual(s.money, moneyBeforeGate);
s.level = 12;
assert.strictEqual(g.exhibitionStatus(mall).ok, true);
assert.strictEqual(g.joinExhibition("mall"), true);
assert.ok(s.leads.length >= 8);
const leadsAfterExpo = s.leads.length;
const moneyAfterExpo = s.money;
assert.strictEqual(g.joinExhibition("mall"), false);
assert.strictEqual(s.leads.length, leadsAfterExpo);
assert.strictEqual(s.money, moneyAfterExpo);

// Save/load and old-save migration.
s = g.newGame("SaveTest", "sakura");
g.doProspect("showroom");
g.saveGame();
s.name = "Changed";
assert.strictEqual(g.loadGame(), true);
assert.strictEqual(g.getState().name, "SaveTest");
const oldState = {
  name:"Old", brandId:"sakura", rankIdx:0, month:1, day:5, energy:80,
  level:3, xp:0, skillPoints:0, skills:{komunikasi:2,produk:2,nego:1,followup:2,digital:1,jaringan:1},
  money:4, rep:55, sp:0, streak:0, probationMonths:0, probationUnits:0,
  units:0, teamUnitsSoFar:0, commissionEarned:0, teamBoost:0,
  leads:[{id:1,name:"Lama",typeId:"keluarga",model:"Sakura Family MPV",price:285,stage:4,interest:80,patience:5,creditChecked:true,creditOk:true,appraisalDone:false,negotiated:true,discount:0,units:1,source:"Walk-in Showroom",daysOld:2,status:"active",fuCount:1,location:"showroom",lastMsg:""}],
  log:[], history:[], actedToday:[], fired:false, totalUnitsCareer:0, location:"showroom", selectedLeadId:1, view:"map"
};
assert.strictEqual(g.migrateState({ S: oldState, leadSeq: 2 }), true);
lead = g.getState().leads[0];
assert.strictEqual(lead.stage, 7);
assert.ok(lead.trust > 0);
assert.ok(lead.offer);
assert.strictEqual(g.getState().location, "dealer");

// Brand switching carries the lead database.
seedRandom(42);
s = g.newGame("Brand", "sakura");
g.addLeads(2, "Walk-in Showroom");
s.rep = 100; s.level = 10;
for (let i=0;i<8 && s.brandId!=="stellar";i++) g.applyToBrand("stellar", true);
assert.strictEqual(s.brandId, "stellar");
assert.strictEqual(s.leads.length, 2);
assert.ok(s.leads.every(l => l.status!=="active" || l.offer===null));

// Thirty virtual days with an active bot should not soft-lock.
seedRandom(777);
s = g.newGame("Bot", "sakura");
let guard = 0;
while (s.month === 1 && guard++ < 40){
  resetEnergy(s);
  if (g.activeLeads().length < 3){
    if (s.tutorial.step === 0) g.doProspect("showroom");
    else g.joinExhibition("pasar");
  }
  for (const l of g.activeLeads().slice(0,4)){
    if (s.energy < 20) break;
    if (!l.revealed.need || !l.revealed.budget) { g.leadAction(l.id, "discover"); g.leadAction(l.id, "discover"); }
    if (l.stage < 3) g.leadAction(l.id, "offer");
    if (l.stage === 3) { g.leadAction(l.id, "testdrive"); g.leadAction(l.id, "followup"); g.leadAction(l.id, "spk"); }
    if (l.stage === 6) { g.leadAction(l.id, "finance"); if (l.stage===6) g.leadAction(l.id, "dpnaik"); }
    if (l.stage === 7) g.leadAction(l.id, "do");
  }
  g.endDay();
}
assert.strictEqual(s.month, 2);
assert.ok(s.money >= 0);
assert.ok(s.leads.some(l => l.stage >= 3 || l.status === "done"));

console.log("All Sales Simulator tests passed");
