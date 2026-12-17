const assert=require('node:assert/strict');
const rng=Object.create(Math);let seed=20261217;
rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const {eveningCards,gestures,drawRound,rememberWave,waveTaste}=require('./engine.cjs')(rng);
const all=Array.from({length:22},(_,i)=>({i:i>>1,giver:i%2}));
const profile={matches:all,level:5,shared:{size:2}};
for(let cycle=0,history={};cycle<4;cycle++){
 const seen=new Set(),layouts=new Set(),bluffs=new Set(),leads=new Set();
 for(let r=cycle*8;r<cycle*8+8;r++){
   const {meta:m,lines}=eveningCards(profile,r,history);
   assert.equal(m.length,20);
   const idx=slot=>m.findIndex(c=>c.slot===slot);
   assert(idx(7)<idx(11));assert.equal(idx(11)+1,idx(8));
   assert.notEqual(m[idx(5)].giver,m[idx(16)].giver);
   assert.equal(m.filter(c=>c.hugQuestion).length,2);
   assert(m.at(-2).finale&&m.at(-1).black);
   assert(m.slice(-5).filter(c=>[14,15,16,19].includes(c.slot)).length<=2);
   layouts.add(m.flatMap((c,i)=>c.sense?[i]:[]).join(','));
   for(const c of m){
     history[c.id]=r;seen.add(c.id);
     if(c.freeLead)leads.add(c.kind);
     if(c.blind)bluffs.add(c.kind);
   }
 }
 assert.equal(seen.size,160);assert.equal(layouts.size,8);
 assert.equal(bluffs.size,3);assert.equal(leads.size,3);
}
const store={savedHearts:[{slot:6}]};
const first=eveningCards(profile,1,{},store);
assert(first.meta.find(c=>c.inspiredBy===6));
store.savedHearts=[];
for(let r=0;r<9;r++){
 const run={flow:24,...eveningCards(profile,r,{},store)};
 const recent=new Set((store.waveSignals||[]).flatMap(v=>v.used));
 for(const c of run.meta){
   if(c.softened||c.inspiredBy)assert(!recent.has(c.editionKey));
   c.response=c.slot===3?'swipe':'next';
   if(c.slot===6&&r>=1)c.replayed=true;
 }
 if(r===1)assert(!run.meta.find(c=>c.slot===3).softened);
 if(r===2)assert(run.meta.find(c=>c.slot===3).softened);
 rememberWave(store,run);rememberWave(store,run);
 assert.equal(store.waveSignals.length,Math.min(6,r+1));
 if(r>=1)assert(waveTaste(store).liked.includes(6));
}
const swipeOnly={};
rememberWave(swipeOnly,{flow:24,meta:[{slot:3,response:'swipe'},{slot:4,response:'swipe'}]});
assert.equal(swipeOnly.waveSignals[0].no.length,0);
for(let r=0;r<3000;r++){
 const level=1+r%5;
 const matches=all.filter(()=>rng.random()<.55).map(a=>({...a,chat:rng.random()<.15}));
 const prefs={level,matches,shared:{size:r%4,spirit:r%3}};
 const memory={savedHearts:[{slot:1+r%18}],waveSignals:[{no:[3,4,8,9],yes:[6]},{no:[3,4,8,9],yes:[15]}]};
 const {meta}=eveningCards(prefs,r,{},memory);
 for(const c of meta){
   if(c.blind)assert.equal(level,5);
   for(const i of c.required||[]){
     assert(gestures[i][1]<=level);
     assert(matches.some(a=>!a.chat&&a.i===i&&a.giver===c.giver));
   }
   if(c.sense)assert.equal(drawRound(c).giver,c.fixed?c.giver:1-c.giver);
 }
}
console.log('OK: 32 evenings, 8 patterns/cycle, 3 role-led and 3 blind variations, local feedback and 3000 adaptive profiles');