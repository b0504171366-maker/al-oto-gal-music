const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const links=await p.evaluate(()=>{
  const ids=[364,365,371,366,368,373,113,114,118,329,330,331,332,333,334,335,336,337,338,75],issues=[];
  for(let n=0;n<100;n++){
   const cards=arrangeClosenessRound(ids.map(cardById));
   if(cards.length!==20||new Set(cards.map(c=>c.id)).size!==20)issues.push('counts');
   cards.forEach((c,i)=>{if(bucketOf(c)==='care'){
    if(bucketOf(cards[i-1])!=='talk'||bucketOf(cards[i+1])!=='touch')issues.push('chain');
    if(connectionIntent(c)!==connectionIntent(cards[i-1]))issues.push('topic');
   }});
  }
  return issues;
 });assert.deepEqual(links,[]);
 await p.evaluate(()=>{
  gameState.partner1='א';gameState.partner2='ב';gameState.roundNumber=1;gameState.cardStatus={};
  gameState.active={mode:'mixed',deckId:'all',queue:[329,334,330,331,332,336,337,364,365],pos:0,target:9,completed:0,turnIndex:0,touchLevel:1,touchPreparedId:329};
  renderCard();showScreen('game-screen');deferCard();
 });await p.waitForTimeout(400);
 assert.equal(await p.evaluate(()=>roundSimilarity(currentCard())==='touch_activity_upper_touch'),false);
 assert.equal(await p.evaluate(()=>isRoundCooling(cardById(334))),true);
 assert.equal(await p.evaluate(()=>gameState.active.completed),0);
 const expiry=await p.evaluate(()=>gameState.active.skippedGroups.touch_activity_upper_touch);
 await p.reload();await p.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.equal(await p.evaluate(()=>gameState.active.skippedGroups.touch_activity_upper_touch),expiry);
 const distance=await p.evaluate(()=>{
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};const groups=[];
  for(let i=0;i<3;i++){renderCard();if(gameState.active.pairFlow?.pending)acceptPairTransition();groups.push(roundSimilarity(currentCard()));gameState.active.followupActive=true;completeCard();}
  return{groups,cooling:isRoundCooling(cardById(334)),step:selectionStep()};
 });assert.equal(distance.groups.includes('touch_activity_upper_touch'),false);assert.equal(distance.cooling,false);assert.equal(distance.step,4);
 // A cooled card already in a tiny queue gets replaced from the pool when possible.
 const queued=await p.evaluate(()=>{
  gameState.cardStatus={};gameState.active={mode:'mixed',deckId:'all',queue:[334,364],pos:0,target:2,completed:0,turnIndex:0,touchLevel:1,selectionStep:1,skippedGroups:{touch_activity_upper_touch:4}};
  renderCard();const first=roundSimilarity(currentCard());gameState.active.followupActive=true;completeCard();renderCard();
  return[first,roundSimilarity(currentCard())];
 });assert.equal(queued.includes('touch_activity_upper_touch'),false);
 // Skipping a combined card must not raise touch intimacy or retire its family.
 const follow=await p.evaluate(()=>{
  gameState.cardStatus={};gameState.active={mode:'deck',deckId:'closeness',queue:[329,330,331],pos:0,target:3,completed:0,turnIndex:0,touchLevel:1,touchPreparedId:329};renderCard();deferCard();
  return{level:touchLevel(),cooling:isRoundCooling(cardById(334)),retired:gameState.cardStatus[329]?.state==='retired'};
 });assert.deepEqual(follow,{level:1,cooling:true,retired:false});
 // Cross-deck appreciation cards share the temporary cooldown, not just one raw group key.
 assert.equal(await p.evaluate(()=>roundSimilarity(cardById(364))===roundSimilarity(cardById(113))),true);
 // Fresh rounds reset cooldown; explicit single-family favorites still have an exit.
 const reset=await p.evaluate(()=>{
  gameState.active=null;startRound(20,'mixed','all');return{step:selectionStep(),groups:gameState.active.skippedGroups};
 });assert.deepEqual(reset,{step:0,groups:{}});
 const scarcity=await p.evaluate(()=>{
  gameState.favoriteCardIds=new Set([329,334]);gameState.active={mode:'favorites',queue:[329,334],pos:0,target:2,completed:0,turnIndex:0,touchLevel:1,touchPreparedId:329};renderCard();showScreen('game-screen');deferCard();
  return{dialog:document.getElementById('choice-modal').classList.contains('open'),current:currentCard().id,completed:gameState.active.completed};
 });assert.deepEqual(scarcity,{dialog:true,current:329,completed:0});
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: linked talk/care/touch blocks and topics; semantic skip cooldown; queued/external replacements; reload; expiry; no escalation; fresh-round reset; narrow favorites exit.');
})().catch(e=>{console.error(e);process.exit(1)});
