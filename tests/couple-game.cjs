const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1024,height:768}}); const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3000');
 await page.evaluate(()=>{ gameState.partner1='דוד';gameState.partner2='שרה';goHome(); });
 assert.equal(await page.evaluate(()=>validateCardMetadata()),true);
 assert.equal(await page.evaluate(()=>ALL_CARDS.length),189);
 // All original IDs and new content remain unique; full sweeps catch narrow layout errors.
 assert.equal(await page.evaluate(()=>new Set(ALL_CARDS.map(c=>c.id)).size),189);
 for(const viewport of [{width:390,height:844},{width:1024,height:768}]){
  await page.setViewportSize(viewport);
  for(let id=329;id<=363;id++){
   await page.evaluate(id=>{gameState.active={queue:[id],pos:0,target:1,completed:0,turnIndex:0,touchLevel:intimacyOf(cardById(id)),touchPreparedId:id};renderCard();showScreen('game-screen');},id);
   assert.equal(await page.locator('#timer').isVisible(),id===360);
   assert.equal(await page.locator('#card-text').isVisible(),true);
  }
  await page.screenshot({path:`/workspace/couple-${viewport.width}.png`,fullPage:true});
 }
 await page.evaluate(()=>{gameState.active=null;goHome();});
 await page.locator('#evening-touch').uncheck();
 await page.locator('#evening-mood').selectOption('talk');
 assert.equal(await page.evaluate(()=>{
  for(let i=0;i<100;i++){if(buildRound(20).some(c=>CARD_META[c.id].isTouchActivity))return false;}return true;
 }),true);
 await page.getByRole('button',{name:'מנחשים · מגלים · עושים',exact:true}).click();
 assert.equal(await page.evaluate(()=>gameState.active.queue.length),2);
 const id=await page.evaluate(()=>currentCard().id);
 await page.locator('#btn-primary').click();
 assert.equal(await page.evaluate(()=>gameState.active.journeyStage||0),0);
 await page.locator('#guess-options button').nth(0).click();
 await page.locator('#guess-btn').click();
 await page.locator('#btn-primary').click();
 assert.equal(await page.evaluate(()=>gameState.active.journeyStage),1);
 await page.locator('#btn-primary').click();
 assert.equal(await page.evaluate(()=>gameState.active.journeyStage),1);
 await page.locator('#journey-choices button').nth(1).click();
 await page.reload();
 await page.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.equal(await page.locator('#journey-choices button').nth(1).getAttribute('aria-pressed'),'true');
 await page.locator('#btn-primary').click();
 assert.equal(await page.locator('#card-text').textContent(),await page.evaluate(id=>JOURNEYS.find(j=>j.id===id).actions[1],id));
 await page.locator('#btn-primary').click();
 await page.waitForTimeout(700);
 assert.equal(await page.evaluate(()=>gameState.active.completed),1);
 await page.evaluate(()=>{finishSession();document.getElementById('summary-extras').open=true;});
 await page.locator('#discovery-input').fill('<img src=x onerror=alert(1)> רגע שלנו');
 await page.getByRole('button',{name:'שמירת הרגע באלבום',exact:true}).click();
 assert.equal(await page.locator('#discoveries img').count(),0);
 await page.reload();
 assert.equal(await page.evaluate(()=>gameState.discoveries.length),1);
 // Existing v3 saves retain names, favorites and statuses with the same IDs.
 assert.equal(await page.evaluate(()=>{const old={partner1:'א',partner2:'ב',favoriteCardIds:[1,250],cardStatus:{1:{state:'done',timesPlayed:2,lastRound:1}},roundNumber:2,active:null};applySaved(old);return gameState.favoriteCardIds.has(LEGACY_TOUCH_REPLACEMENTS.get(250))&&gameState.cardStatus[1].timesPlayed===2&&gameState.touchEnabled;}),true);
 assert.deepEqual(errors,[]);
 await browser.close(); console.log('PASS: 189 cards, 35 replacement layouts, no-touch rounds, linked choices, reload, safe notes and old saves');
})().catch(e=>{console.error(e);process.exit(1);});
