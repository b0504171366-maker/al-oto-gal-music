const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const stats=await p.evaluate(()=>{
  const issues=[],counts={};gameState.partner1='א';gameState.partner2='ב';gameState.cardStatus={};gameState.touchEnabled=true;
  for(const [mood,size,expected] of [['balanced',20,10],['close',20,12],['balanced',10,5],['close',10,6]]){
   gameState.mood=mood;const seen=[];
   for(let i=0;i<100;i++){
    const cards=buildRound(size),count=cards.filter(c=>bucketOf(c)==='touch').length;seen.push(count);
    if(cards.length!==size||count!==expected||new Set(cards.map(c=>c.id)).size!==size)issues.push(`${mood}/${size}:quota`);
    if(bucketOf(cards[0])==='touch')issues.push(`${mood}/${size}:opening`);
    if(bucketOf(cards[cards.length-1])!=='touch')issues.push(`${mood}/${size}:ending`);
    if(cards.some((c,j)=>!positionOk(c,j+1)))issues.push(`${mood}/${size}:position`);
    let dry=0;for(const c of cards){dry=bucketOf(c)==='touch'?0:dry+1;if(dry>2)issues.push(`${mood}/${size}:dry-run`);}
   }
   counts[`${mood}/${size}`]=[Math.min(...seen),Math.max(...seen)];
  }
  gameState.touchEnabled=false;for(let i=0;i<100;i++){if(buildRound(20).some(c=>bucketOf(c)==='touch'))issues.push('no-touch');}
  gameState.touchEnabled=true;gameState.mood='balanced';
  const scarce=buildRound(20,ALL_CARDS.filter(c=>!CARD_META[c.id].isTouchActivity).concat(ALL_CARDS.filter(c=>CARD_META[c.id].isTouchActivity).slice(0,3)));
  if(scarce.length!==20||new Set(scarce.map(c=>c.id)).size!==20)issues.push('scarce');
  return{counts,issues};
 });
 assert.deepEqual(stats.issues,[]);console.log('Pacing:',stats.counts);
 const arc=await p.evaluate(()=>{
  gameState.cardStatus={};gameState.mood='balanced';gameState.roundNumber=1;
  gameState.active={mode:'mixed',deckId:'all',queue:buildRound(20).map(c=>c.id),pos:0,target:20,completed:0,turnIndex:0};
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  const levels=[],targets=[],massages=[];
  while(gameState.active){
    renderCard();if(gameState.active.pairFlow?.pending){acceptPairTransition();continue;}const a=gameState.active,c=currentCard();
    if(CARD_META[c.id].isTouchActivity){levels.push(intimacyOf(c));targets.push(touchLevel());massages.push(c.deck==='massage');}
    a.followupActive=true;completeCard();
  }
  return{levels,targets,massages};
 });
 assert.deepEqual(arc.targets,[1,2,2,2,3,3,3,4,4,4]);
 assert.equal(arc.levels.every((level,i)=>arc.massages[i]?level<=arc.targets[i]:level===arc.targets[i]),true);

 // Existing card 9 uses choices for both the private guess and the actual answer.
 await p.evaluate(()=>{gameState.active={queue:[9,306],pos:0,target:2,completed:0,turnIndex:0};persist();renderCard();showScreen('game-screen');});
 assert.equal(await p.locator('#guess-input').isVisible(),false);
 await p.locator('#guess-options').getByRole('button',{name:'טיול קצר',exact:true}).click();
 assert.equal(await p.evaluate(()=>gameState.active.guessPhase),'hidden');
 assert.equal(await p.locator('#guess-options button').count(),0);
 assert.equal(await p.locator('#guess-shown').isVisible(),false);
 await p.reload();await p.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.equal(await p.locator('#guess-shown').isVisible(),false);
 await p.locator('#guess-btn').click();
 assert.equal(await p.locator('#guess-shown').textContent(),'טיול קצר');
 assert.equal(await p.locator('#actual-answer').isVisible(),false);
 await p.locator('#actual-answer-options').getByRole('button',{name:'שקט',exact:true}).click();
 assert.equal(await p.evaluate(()=>gameState.active.actualAnswer),'שקט');
 assert.equal(await p.locator('#card-text').textContent(),await p.evaluate(()=>combinedCardText(currentCard())));
 await p.locator('#btn-primary').click();
 assert.equal(await p.evaluate(()=>gameState.active.completed),1);
 // The coffee question never requires typing, including Other.
 await p.evaluate(()=>{gameState.active={queue:[306],pos:0,target:1,completed:0,turnIndex:0};renderCard();showScreen('game-screen');});
 assert.equal(await p.locator('#guess-options button').count(),4);
 await p.locator('#guess-options').getByRole('button',{name:'קפה בחוץ',exact:true}).click();
 await p.locator('#guess-btn').click();await p.locator('#btn-primary').click();
 await p.locator('#journey-choices').getByRole('button',{name:'משהו אחר',exact:true}).click();
 await p.locator('#btn-primary').click();
 assert.equal(await p.evaluate(()=>gameState.active.journeyStage),2);
 assert.equal(await p.locator('#guess-input').isVisible(),false);
 await p.waitForTimeout(450);await p.screenshot({path:'/workspace/choice-flow-phone.png'});
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: 400 quotas/order checks, no-touch/scarcity, choice secrecy/reload, actual answers and coffee flow without typing.');
})().catch(e=>{console.error(e);process.exit(1)});
