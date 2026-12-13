const{chromium}=require('playwright');const assert=require('node:assert/strict');const{execFileSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const result=await p.evaluate(()=>{
  const issues=[];gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;gameState.mood='balanced';gameState.touchEnabled=true;flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  const durations=MASSAGE_CARDS.map(c=>CARD_META[c.id].statedDurationSec);
  if(ALL_CARDS.filter(c=>CARD_META[c.id].isTouchActivity).some(c=>CARD_META[c.id].statedDurationSec<60||CARD_META[c.id].timerTurns!==1))issues.push('timer');
  let seed=20261215;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let n=0;n<100;n++){
   gameState.cardStatus={};const cards=buildRound(25),runs=[];let run=0;
   for(const c of cards){if(bucketOf(c)==='touch')run++;else if(run){runs.push(run);run=0;}}if(run)runs.push(run);
   if(JSON.stringify(runs)!==JSON.stringify([3,3,3,4]))issues.push('planned scene lengths');
   gameState.active={mode:'mixed',deckId:'all',queue:cards.map(c=>c.id),pos:0,target:25,completed:0,turnIndex:0};let done=0,massages=0,guard=0;const actual={touch:0,talk:0,care:0,play:0};
   while(gameState.active&&guard++<100){renderCard();const a=gameState.active,c=currentCard();if(a.pairFlow?.pending){if(!atTouchSceneBoundary(a))issues.push('mid-scene transition '+JSON.stringify({id:c.id,pos:a.pos,profile:physicalProfile(c),from:a.pairFlow.position,pending:a.pairFlow.pending,playedMassages:a.queue.slice(0,a.pos).filter(id=>cardById(id).deck==='massage')}));acceptPairTransition();continue;}if(bucketOf(c)==='touch'&&a.pos>0&&CARD_META[a.queue[a.pos-1]]?.isTouchActivity&&a.pairFlow?.started&&!pairCompatible(c,a.pairFlow.position))issues.push('implicit mid-scene pose change');actual[bucketOf(c)]++;if(c.deck==='massage')massages++;done++;completeCard();}
   if(done!==25||massages<2||JSON.stringify(actual)!==JSON.stringify({touch:13,talk:7,care:4,play:1}))issues.push('played quotas');
  }
  gameState.cardStatus={};const onlyTouch=ALL_CARDS.filter(c=>CARD_META[c.id].isTouchActivity);const limited=buildRound(12,onlyTouch);gameState.active={mode:'mixed',deckId:'all',queue:limited.map(c=>c.id),pos:0,target:12,completed:0,turnIndex:0};const limitedState=gameState.active;let safety=0;while(gameState.active&&safety++<50){renderCard();if(limitedState.pairFlow?.pending){acceptPairTransition();continue;}completeCard();}if(limitedState.pairFlow.switches<1)issues.push('no role balance in scarce pool');
  return{issues,durations,total:ALL_CARDS.length};
 });assert.deepEqual(result,{issues:[],durations:[90,90,60,90,60,60],total:256});
 // Current copy/timings render without changing roles when the timer ends.
 await p.evaluate(()=>{gameState.active={mode:'deck',deckId:'massage',queue:[437,438],pos:0,target:2,completed:0,turnIndex:0,touchLevel:2,touchPreparedId:437};renderCard();showScreen('game-screen');});
 assert.match(await p.locator('#card-text').textContent(),/קרוב.*בדיוק/);assert.equal(await p.locator('#timer-text').textContent(),'1:30');const giver=await p.evaluate(()=>gameState.active.pairFlow.giver);
 await p.clock.install();await p.locator('#timer-btn').click();await p.clock.fastForward(91000);assert.equal(await p.evaluate(()=>gameState.active.pairFlow.giver),giver);assert.equal(await p.evaluate(()=>gameState.active.completed),0);
 await p.screenshot({path:'/workspace/playful-massage-390.png',animations:'disabled'});
 // The other 252 cards retain their text; this edit adds game mechanics to four massage cards only.
 const old=await b.newPage({serviceWorkers:'block'});await old.route('**/before.html',r=>r.fulfill({contentType:'text/html',body:execFileSync('git',['show','0ec69a8:index.html'],{encoding:'utf8'})}));await old.goto('http://localhost:3000/before.html');
 const baseline=await old.evaluate(()=>ALL_CARDS.filter(c=>![437,438,439,440].includes(c.id)).map(c=>({id:c.id,text:c.text,followup:CARD_FOLLOWUPS[c.id]})));assert.deepEqual(await p.evaluate(()=>ALL_CARDS.filter(c=>![437,438,439,440].includes(c.id)).map(c=>({id:c.id,text:c.text,followup:CARD_FOLLOWUPS[c.id]}))),baseline);await old.close();
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: four playful massages (60–90s); 252 texts preserved; 100 rounds of 3/3/3/4 touch scenes; no mid-scene role/pose prompts; 13/7/4/1 and two massages; timer has no role reversal.');
})().catch(e=>{console.error(e);process.exit(1)});
