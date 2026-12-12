const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:3000');
 const coverage=await page.evaluate(()=>{
  gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};const problems=[];
  for(const card of ALL_CARDS.filter(c=>!c.journey)){
   const meta=CARD_META[card.id];
   gameState.active={queue:[card.id,306],pos:0,target:2,completed:0,turnIndex:0,touchLevel:intimacyOf(card)||1,touchPreparedId:card.id,guessPhase:'revealed',guessText:'ניחוש'};
   renderCard();showScreen('game-screen');
   if(document.getElementById('card-text').textContent!==combinedCardText(card))problems.push(`text ${card.id}`);
   if(gameState.active.completed!==0)problems.push(`render counted ${card.id}`);
   if(meta.interaction==='guess_reveal')document.getElementById('actual-answer').value='תשובה';
   const a=gameState.active;primaryAction();
   if(a.completed!==1||a.pos!==1)problems.push(`not one click ${card.id}`);
   if(meta.interaction==='guess_reveal' && !gameState.cardStatus[card.id])problems.push('guess lost');
  }
  return{problems,count:ALL_CARDS.filter(c=>!c.journey).length};
 });assert.deepEqual(coverage,{problems:[],count:254});
 const sequence=await page.evaluate(()=>{
  gameState.cardStatus={};gameState.active={mode:'deck',deckId:'closeness',queue:[353,344,336,329,306],pos:0,target:5,completed:0,turnIndex:0,touchLevel:1};
  const levels=[];for(let i=0;i<4;i++){renderCard();if(gameState.active.pairFlow?.pending)primaryAction();levels.push(intimacyOf(currentCard()));primaryAction();}
  return{levels,level:touchLevel(),completed:gameState.active.completed};
 });assert.deepEqual(sequence,{levels:[1,2,3,4],level:4,completed:4});
 // Legacy saves on a former follow-up screen resume as one complete card, without counting twice.
 await page.evaluate(()=>{gameState.active={mode:'deck',deckId:'closeness',queue:[336,306],pos:0,target:2,completed:0,turnIndex:0,touchLevel:2,touchPreparedId:336,followupActive:true};persist();});
 await page.reload();await page.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.equal(await page.locator('#card-text').textContent(),await page.evaluate(()=>combinedCardText(currentCard())));
 assert.equal(await page.evaluate(()=>gameState.active.completed),0);
 await page.locator('#btn-defer').click();await page.waitForTimeout(350);
 assert.equal(await page.evaluate(()=>touchLevel()),2);assert.equal(await page.evaluate(()=>gameState.active.completed),0);
 // Secret guesses remain hidden; the continuation appears on reveal, not another next step.
 await page.evaluate(()=>{gameState.active={queue:[1,306],pos:0,target:2,completed:0,turnIndex:0};renderCard();showScreen('game-screen');});
 assert.equal(await page.locator('#btn-primary').isDisabled(),true);
 assert.equal(await page.locator('#card-text').textContent(),await page.evaluate(()=>currentCard().text));
 await page.locator('#guess-input').fill('ירושלים');await page.locator('#guess-btn').click();await page.locator('#guess-btn').click();
 assert.equal(await page.locator('#card-text').textContent(),await page.evaluate(()=>combinedCardText(currentCard())));
 assert.equal(await page.locator('#btn-primary').isEnabled(),true);
 await page.locator('#btn-primary').click();await page.waitForTimeout(350);assert.equal(await page.evaluate(()=>gameState.active.completed),1);
 // All content remains available on phone and tablet; no separate continuation button.
 for(const viewport of [{width:390,height:844},{width:1024,height:768}]){
  await page.setViewportSize(viewport);
  await page.evaluate(()=>{gameState.active={queue:[344,306],pos:0,target:2,completed:0,turnIndex:0,touchLevel:3,touchPreparedId:344};renderCard();showScreen('game-screen');});
  await page.waitForTimeout(400);await page.screenshot({path:`/workspace/combined-card-${viewport.width}.png`});
  assert.equal(await page.locator('#continuation-panel').isVisible(),false);
  assert.equal(await page.locator('#card-text').textContent(),await page.evaluate(()=>combinedCardText(currentCard())));
 }
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: 254 combined cards; one-click completion; turns and touch progression; legacy resume; skip without advancement; secret reveal; phone/tablet.');
})().catch(e=>{console.error(e);process.exit(1)});
