const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1024,height:768},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const onsite=await p.evaluate(()=>{
  gameState.partner1='אורי';gameState.partner2='דנה';gameState.cardStatus={};gameState.touchEnabled=true;gameState.mood='balanced';gameState.roundNumber=1;
  for(let i=0;i<100;i++){const cards=buildRound(20);if(cards.filter(c=>bucketOf(c)==='care').some(needsSetup))return false;}
  return true;
 });assert.equal(onsite,true);
 await p.evaluate(()=>{let seed=20261208;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};startRound(20,'mixed','all');});
 let primaryClicks=0,guessActions=0,transitionClicks=0;
 while(await p.locator('#game-screen').evaluate(e=>e.classList.contains('active'))){
  await p.waitForFunction(()=>!gameState.isAnimatingCard);
  if(!await p.evaluate(()=>!!gameState.active))break;
  if(await p.evaluate(()=>!!gameState.active.pairFlow?.pending)){await p.locator('#btn-primary').click();transitionClicks++;continue;}
  if(await p.locator('#guess-options').isVisible()){await p.locator('#guess-options button').first().click();guessActions++;continue;}
  if(await p.locator('#guess-input').isVisible())await p.locator('#guess-input').fill('ניחוש');
  if(await p.locator('#guess-btn').isVisible()){await p.locator('#guess-btn').click();guessActions++;continue;}
  const j=await p.evaluate(()=>currentCard().journey&&gameState.active.journeyStage===1);
  if(j)await p.locator('#journey-choices button').first().click();
  await p.locator('#btn-primary').click();primaryClicks++;if(primaryClicks>35)throw Error('Too many steps');
 }
 assert.equal(primaryClicks,20);
 assert.equal(await p.locator('#summary-extras').getAttribute('open'),null);
 assert.equal(await p.locator('#tally').isVisible(),false);
 assert.equal(await p.locator('#btn-more').isVisible(),false);
 const ending=await p.locator('#summary-screen').innerText();assert.equal(ending.includes('לא סימנתם'),false);assert.equal(ending.includes('זמינים לפעם הבאה'),false);
 await p.waitForTimeout(400);await p.screenshot({path:'/workspace/quiet-ending.png'});
 await p.locator('#summary-extras summary').click();assert.equal(await p.locator('#discovery-input').isVisible(),true);
 await p.locator('#discovery-input').fill('רגע נעים');await p.getByRole('button',{name:'שמירת הרגע באלבום',exact:true}).click();
 assert.equal(await p.evaluate(()=>gameState.discoveries.at(-1).text),'רגע נעים');
 // Ending early is explicit, quiet and keeps already completed history.
 await p.evaluate(()=>{gameState.active={mode:'mixed',deckId:'all',queue:[364,365],pos:0,target:2,completed:0,turnIndex:0};renderCard();showScreen('game-screen');});
 await p.getByRole('button',{name:'סיימנו להיום',exact:true}).click();assert.equal(await p.evaluate(()=>gameState.active),null);
 assert.equal(await p.locator('#summary-screen').isVisible(),true);
 assert.deepEqual(errors,[]);await b.close();console.log(`PASS: onsite gestures; full round ${primaryClicks} primary clicks + ${guessActions} genuine guessing actions; quiet ending; optional album; early finish.`);
})().catch(e=>{console.error(e);process.exit(1)});
