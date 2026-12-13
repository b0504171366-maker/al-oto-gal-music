const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const coverage=await p.evaluate(()=>{
  gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};const issues=[];let count=0;
  for(const c of ALL_CARDS.filter(c=>CARD_META[c.id].interaction==='guess_reveal'&&!c.journey)){
   gameState.active={queue:[c.id,364],pos:0,target:2,completed:0,turnIndex:0,guessPhase:'thinking',guessText:''};renderCard();showScreen('game-screen');const a=gameState.active;
   if(document.querySelector('#game-screen textarea')||document.querySelector('#game-screen input[type=text]'))issues.push('input '+c.id);
   if(!document.getElementById('guess-hint').textContent.includes('בלב')||document.getElementById('card-text').textContent!==c.text)issues.push('thinking '+c.id);
   primaryAction();if(a.completed!==0||a.pos!==0||a.guessPhase!=='revealed'||a.guessText)issues.push('reveal '+c.id);
   if(document.getElementById('card-text').textContent!==combinedCardText(c))issues.push('followup '+c.id);
   primaryAction();if(a.completed!==1||a.pos!==1)issues.push('completion '+c.id);count++;
  }return{issues,count};
 });assert.deepEqual(coverage,{issues:[],count:36});
 // Both discovery journeys keep every real-answer branch and never ask for a recorded guess.
 for(const id of [306,307])for(let i=0;i<4;i++){
  await p.evaluate(id=>{gameState.active={queue:[id,364],pos:0,target:2,completed:0,turnIndex:0};renderCard();showScreen('game-screen');},id);
  await p.locator('#btn-primary').click();assert.equal(await p.evaluate(()=>gameState.active.journeyStage),1);
  assert.equal(await p.locator('#game-screen textarea').count(),0);
  await p.locator('#journey-choices button').nth(i).click();await p.locator('#btn-primary').click();
  assert.equal(await p.locator('#card-text').textContent(),await p.evaluate(i=>currentCard().journey.actions[i],i));
  await p.locator('#btn-primary').click();assert.equal(await p.evaluate(()=>gameState.active.completed),1);
 }
 // Legacy hidden text remains private across reload; reveal is still explicit and one click.
 await p.evaluate(()=>{gameState.active={mode:'deck',deckId:'guess',queue:[1,364],pos:0,target:2,completed:0,turnIndex:0,guessPhase:'hidden',guessText:'ניחוש ישן פרטי',actualAnswer:'תשובה ישנה'};persist();});
 await p.reload();await p.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.equal(await p.locator('#guess-shown').isVisible(),false);assert.equal(await p.locator('#guess-shown').textContent(),'');
 await p.locator('#btn-primary').click();assert.equal(await p.locator('#guess-shown').textContent(),'ניחוש ישן פרטי');assert.equal(await p.evaluate(()=>gameState.active.actualAnswer),'תשובה ישנה');
 // Fresh mental guesses survive reload without collecting an answer or needing a keyboard.
 await p.evaluate(()=>{gameState.active={queue:[9,364],pos:0,target:2,completed:0,turnIndex:0,guessPhase:'thinking',guessText:''};persist();});await p.reload();await p.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.match(await p.locator('#guess-hint').textContent(),/בלב/);assert.equal(await p.locator('#game-screen textarea').count(),0);
 await p.screenshot({path:'/workspace/mental-guess-390.png',animations:'disabled'});
 await p.locator('#btn-primary').click();assert.equal(await p.evaluate(()=>gameState.active.completed),0);
 await p.setViewportSize({width:1024,height:768});await p.screenshot({path:'/workspace/mental-reveal-1024.png',animations:'disabled'});
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: 36 mental guesses; two journeys x four branches; one-click oral reveal; no guess/answer inputs; private legacy reload; no answer collection; phone/tablet.');
})().catch(e=>{console.error(e);process.exit(1)});
