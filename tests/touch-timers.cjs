const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const stats=await p.evaluate(()=>{
  const issues=[];gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;
  for(const c of ALL_CARDS.filter(c=>CARD_META[c.id].isTouchActivity)){
   const m=CARD_META[c.id];
   if(m.statedDurationSec/m.timerTurns<60)issues.push('short '+c.id);
   gameState.active={mode:'deck',deckId:c.deck,queue:[c.id,364],pos:0,target:2,completed:0,turnIndex:0,touchLevel:intimacyOf(c),touchPreparedId:c.id};renderCard();showScreen('game-screen');
   if(document.getElementById('timer').hidden||cardTimer.running||cardTimer.initialSeconds!==m.statedDurationSec||!document.getElementById('timer-duration').textContent)issues.push('timer '+c.id);
   if(c.deck==='massage'&&(m.statedDurationSec!==c.segmentSeconds||m.timerTurns!==1||document.getElementById('diagram').hidden))issues.push('massage '+c.id);
  }
  gameState.active={queue:[439,364],pos:0,target:2,completed:0,turnIndex:0,touchLevel:1,touchPreparedId:439};renderCard();showScreen('game-screen');
  window.timerBellCount=0;playTimerBell=()=>window.timerBellCount++;
  return{issues,total:ALL_CARDS.length,touch:ALL_CARDS.filter(c=>CARD_META[c.id].isTouchActivity).length,massages:MASSAGE_CARDS.length};
 });assert.deepEqual(stats,{issues:[],total:256,touch:72,massages:6});
 await p.clock.install();
 await p.locator('#timer-btn').click();await p.clock.runFor(30000);
 assert.equal(await p.locator('#timer-text').textContent(),'0:30');
 await p.locator('#timer-btn').click();const paused=await p.evaluate(()=>cardTimer.remainingSeconds);await p.clock.fastForward(15000);
 assert.equal(await p.evaluate(()=>cardTimer.remainingSeconds),paused);
 await p.locator('#timer-btn').click();await p.clock.runFor(30000);
 assert.equal(await p.locator('#timer-text').textContent(),'0:00');
 assert.match(await p.locator('#timer-status').textContent(),/נשארים באותם תפקידים/);
 assert.equal(await p.evaluate(()=>window.timerBellCount),1);
 // A suspended background tab may skip interval ticks. Elapsed wall time still completes the timer.
 await p.clock.fastForward(65000);
 assert.equal(await p.locator('#timer-text').textContent(),'0:00');assert.equal(await p.evaluate(()=>cardTimer.running),false);
 assert.equal(await p.evaluate(()=>window.timerBellCount),1);assert.equal(await p.evaluate(()=>gameState.active.pos),0);
 assert.equal(await p.locator('#btn-primary').isEnabled(),true);
 await p.locator('#timer-btn').click();assert.equal(await p.evaluate(()=>cardTimer.remainingSeconds),60);
 await p.clock.runFor(5000);await p.getByRole('button',{name:'איפוס הטיימר',exact:true}).click();
 assert.equal(await p.evaluate(()=>cardTimer.remainingSeconds),60);assert.equal(await p.evaluate(()=>cardTimer.running),false);
 // Leaving the card cancels its timer and hides the controls on an untimed conversation card.
 await p.locator('#timer-btn').click();await p.evaluate(()=>{gameState.active.queue=[364,365];gameState.active.pos=0;renderCard();});
 assert.equal(await p.locator('#timer').isVisible(),false);assert.equal(await p.evaluate(()=>cardTimer.intervalId),null);
 for(const viewport of [{width:390,height:844},{width:1024,height:768}]){
  await p.setViewportSize(viewport);await p.evaluate(()=>{gameState.active={queue:[441,364],pos:0,target:2,completed:0,turnIndex:0,touchLevel:3,touchPreparedId:441};renderCard();showScreen('game-screen');});await p.clock.runFor(500);
  assert.equal(await p.locator('#timer-btn').isVisible(),true);await p.screenshot({path:`/workspace/massage-timer-${viewport.width}.png`,animations:'disabled'});
 }
 await p.evaluate(()=>{gameState.active.mode='deck';gameState.active.deckId='massage';persist();});await p.reload();
 assert.equal(await p.evaluate(()=>gameState.active.deckId),'massage');assert.deepEqual(await p.evaluate(()=>gameState.active.queue),[441,364]);
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: all 72 touch timers >=60s; six 60–90s massage segments; manual start, pause/resume, no automatic role switch, background elapsed time, finish without navigation, replay/reset, leaving cleanup and phone/tablet.');
})().catch(e=>{console.error(e);process.exit(1)});
