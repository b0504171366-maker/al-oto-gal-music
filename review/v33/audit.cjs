// A repeatable audit of deals, not of user actions or rendered screens.
const assert = require('node:assert/strict');
const create = require('./engine.cjs');
function seeded(seed) {
  const math = Object.create(Math);
  math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return create(math);
}
const unique = xs => new Set(xs).size;
const {gestures,waveCards} = create();
assert.equal(waveCards.length,160);
assert.equal(unique(waveCards.map(c => c[0])),160);
const matches = gestures.flatMap((_,i) => [0,1].map(giver => ({i,giver})));
const full = size => ({level:5,shared:{size},matches});
function deal(engine,profile,round,history) {
  const {lines,meta} = engine.eveningCards(profile,round,history,{});
  const ids = meta.map(c=>c.id).filter(Boolean);
  const slots = meta.map(c=>c.slot);
  assert.equal(lines.length,meta.length);
  assert.equal(meta.length,[10,15,20,25][profile?.shared.size??2]);
  assert.equal(unique(ids),ids.length);
  ids.forEach(id => {history[id]=round;});
  return {ids,slots,lines,roles:meta.map(c=>c.turn??null)};
}
const runs = 500;
const nights = Array.from({length:9},()=>[]);
for(let n=1;n<=runs;n++) {
  const engine=seeded(20261217+7919*n), history={};
  nights.forEach((bucket,r) => bucket.push(deal(engine,null,r,history)));
}
function distribution(bucket) {
  const count = field => unique(bucket.map(row=>JSON.stringify(row[field])));
  const fixed = field => bucket[0][field].filter((v,i)=>bucket.every(row=>row[field][i]===v)).length;
  return {orders:count('slots'),idSequences:count('ids'),fixedIdPositions:fixed('ids'),fixedLinePositions:fixed('lines')};
}
const summary = {runs, defaultNights:nights.map(distribution),
  sameSlotOrder4and9:nights[3].filter((row,i)=>row.slots.join()===nights[8][i].slots.join()).length,
  byLength:[]};
for(const size of [0,1,2,3]) {
  const engine=seeded(20261217), history={}, rows=[];
  for(let r=0;r<32;r++) rows.push(deal(engine,full(size),r,history));
  const first=rows.slice(0,8);
  const ids=first.flatMap(x=>x.ids);
  summary.byLength.push({length:rows[0].slots.length,first8draws:ids.length,
    first8distinctIds:unique(ids),first8distinctLines:unique(first.flatMap(x=>x.lines)),
    ordersOver32:unique(rows.map(x=>x.slots.join()))});
}
console.log(JSON.stringify(summary,null,2));
if(process.argv.includes('--examples')) {
  for(const n of [1,4,5,9]) console.log(n, nights[n-1][0]);
}
