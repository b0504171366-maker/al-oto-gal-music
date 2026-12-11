const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await b.newPage({serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const result=await p.evaluate(()=>{
  const issues=[];gameState.mood='balanced';gameState.touchEnabled=true;gameState.cardStatus={};gameState.roundNumber=2;
  for(let i=0;i<100;i++){
   const cards=buildRound(20),counts={talk:0,play:0,care:0,touch:0};cards.forEach(c=>counts[bucketOf(c)]++);
   if(JSON.stringify(counts)!==JSON.stringify({talk:6,play:1,care:3,touch:10}))issues.push('mix');
   if(cards.filter(c=>['talk','care'].includes(bucketOf(c))).some(c=>!isConnectionCard(c)))issues.push('not-warm');
   if(!isConnectionCard(cards[0]))issues.push('opening');
  }
  // Even when discovery cards have all been played, the new everyday conversation cards can return.
  ALL_CARDS.filter(c=>bucketOf(c)==='talk').forEach(c=>gameState.cardStatus[c.id]={state:'done',timesPlayed:1,lastRound:1});
  const replay=buildRound(20).filter(c=>bucketOf(c)==='talk');
  if(replay.length!==6||replay.some(c=>!isConnectionCard(c)||CARD_META[c.id].replayPolicy!=='evergreen'))issues.push('verbal-replay');
  for(const c of VERBAL_CONNECTION_CARDS){
   gameState.active={queue:[c.id,306],pos:0,target:2,completed:0,turnIndex:0};renderCard();showScreen('game-screen');
   if(!document.getElementById('guess-box').hidden)issues.push('typing');
   if(document.getElementById('card-text').textContent!==combinedCardText(c))issues.push('inline followup');
  }
  return{issues,total:ALL_CARDS.length,verbal:VERBAL_CONNECTION_CARDS.length,touch:REPLACEMENT_TOUCH_CARDS.length};
 });
 assert.deepEqual(result,{issues:[],total:256,verbal:12,touch:35});assert.deepEqual(errors,[]);await b.close();console.log('PASS: balanced 10/6/3/1; warm talk/care; replayable conversation; no typing; 12 continuations; touch corpus unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
