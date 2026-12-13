const{chromium}=require('playwright');const assert=require('node:assert/strict');const{execFileSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 await p.evaluate(()=>{gameState.partner1='דוד';gameState.partner2='שרה';gameState.roundNumber=2;gameState.soundEnabled=false;gameState.cardStatus={};gameState.favoriteCardIds=new Set([437,438,439,440,441,442,364]);gameState.active={mode:'favorites',deckId:'favorites',queue:[437,364,438,439,440,441,442],pos:0,target:7,completed:0,turnIndex:0,touchLevel:2,physicalState:{posture:'seated',orientation:'behind'}};flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};renderCard();showScreen('game-screen');});
 assert.match(await p.locator('#pair-flow').textContent(),/דוד מאחור, שרה מלפנים/);assert.equal(await p.evaluate(()=>cardTimer.initialSeconds),90);
 await p.clock.install();await p.locator('#timer-btn').click();await p.clock.fastForward(91000);
 assert.equal(await p.evaluate(()=>gameState.active.pairFlow.giver),0);assert.equal(await p.evaluate(()=>gameState.active.pairFlow.pending),null);assert.match(await p.locator('#timer-status').textContent(),/נשארים באותם תפקידים/);
 const sequence=await p.evaluate(()=>{
  const a=gameState.active,roles=[];let directed=0;
  while(directed<3){const c=currentCard();if(CARD_META[c.id].isTouchActivity){roles.push(a.pairFlow.giver);directed++;}primaryAction();}
  return{roles,completed:a.completed,given:a.pairFlow.given,pending:a.pairFlow.pending,position:a.pairFlow.position};
 });assert.deepEqual(sequence.roles,[0,0,0]);assert.deepEqual(sequence.given,[240,0]);assert.ok(sequence.pending?.switchRoles);assert.equal(sequence.position.orientation,'behind');
 assert.equal(await p.locator('#timer').isVisible(),false);assert.equal(await p.locator('#btn-primary').textContent(),'התמקמנו, מתחילים');
 await p.evaluate(()=>persist());await p.reload();await p.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();assert.equal(await p.evaluate(()=>gameState.active.pairFlow.giver),0);assert.ok(await p.evaluate(()=>gameState.active.pairFlow.pending));
 await p.screenshot({path:'/workspace/pair-transition-390.png',animations:'disabled'});
 const completed=await p.evaluate(()=>gameState.active.completed);await p.locator('#btn-primary').click();
 assert.equal(await p.evaluate(()=>gameState.active.completed),completed);assert.equal(await p.evaluate(()=>gameState.active.pairFlow.giver),1);assert.match(await p.locator('#pair-flow').textContent(),/שרה — נתינה · דוד — קבלה והכוונה/);
 const finish=await p.evaluate(()=>{flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};const a=gameState.active;let guard=0;while(gameState.active&&guard++<30){if(a.pairFlow.pending){acceptPairTransition();continue;}completeCard();}return{given:a.pairFlow.given,received:a.pairFlow.received,switches:a.pairFlow.switches};});
 assert.deepEqual(finish,{given:[240,210],received:[210,240],switches:1});
 // The role engine remains independent of conversational turnIndex; fresh legacy rounds start safely.
 const checks=await p.evaluate(()=>{
  const issues=[];gameState.cardStatus={};gameState.active={mode:'deck',deckId:'massage',queue:[437,438],pos:0,target:2,completed:0,turnIndex:7,touchLevel:2,physicalState:{posture:'seated',orientation:'behind'}};renderCard();
  if(gameState.active.pairFlow.given.some(Boolean))issues.push('invented legacy time');const giver=gameState.active.pairFlow.giver;gameState.active.turnIndex+=1;renderCard();if(gameState.active.pairFlow.giver!==giver)issues.push('turn flipped role');
  const f=gameState.active.pairFlow;f.started=true;f.given=[180,0];f.giver=0;f.blockCards=3;f.blockDirected=3;f.blockSeconds=180;f.completed=3;gameState.active.touchPreparedId=437;renderCard();
  if(!f.pending)issues.push('missing switch');const old=JSON.stringify(f.position);deferCard();if(f.giver!==0||JSON.stringify(f.position)!==old||f.given[0]!==180)issues.push('skip changed roles/time');
  gameState.cardStatus={};gameState.active={mode:'deck',deckId:'gesture',queue:[432,364],pos:0,target:2,completed:0,turnIndex:0,physicalState:{posture:'lying',orientation:'behind'}};const carry=ensurePairFlow();carry.started=true;carry.position={posture:'lying',orientation:'behind'};renderCard();completeCard();if(carry.position.posture!=='seated')issues.push('non-touch pose drift');
  gameState.active={mode:'deck',deckId:'massage',queue:[439,438],pos:0,target:2,completed:0,turnIndex:0,touchLevel:1,touchPreparedId:439,physicalState:{posture:'seated',orientation:'facing'}};const face=ensurePairFlow();Object.assign(face,{started:true,giver:0,position:{posture:'seated',orientation:'facing'},given:[180,0],blockCards:3,blockDirected:3,blockSeconds:180});renderCard();if(!document.getElementById('card-text').textContent.includes('בלי להחליף מקומות'))issues.push('unnecessary seat swap');
  return issues;
 });assert.deepEqual(checks,[]);
 // The 25-card flow keeps the mix and two massages; all automatic role changes require a confirmed transition.
 const rounds=await p.evaluate(()=>{
  const issues=[];let transitions=0;gameState.touchEnabled=true;gameState.mood='balanced';gameState.favoriteCardIds=new Set();
  let seed=20261214;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let n=0;n<100;n++){
   gameState.cardStatus={};startRound(25,'mixed','all');const a=gameState.active;let steps=0,massages=0,guard=0;const counts={touch:0,talk:0,care:0,play:0};
   while(gameState.active&&guard++<100){const c=currentCard();if(a.pairFlow?.pending){const before=a.completed;acceptPairTransition();transitions++;if(a.completed!==before)issues.push('transition counted');continue;}const f=a.pairFlow,giver=f?.giver;if(c.deck==='massage')massages++;counts[bucketOf(c)]++;steps++;completeCard();if(f&&f.giver!==giver)issues.push('automatic reversal');}
   if(steps!==25||massages<2||JSON.stringify(counts)!==JSON.stringify({touch:13,talk:7,care:4,play:1}))issues.push('quota');
   if(a.pairFlow.given.some(x=>!Number.isFinite(x)))issues.push('invalid balance');
  }return{issues,transitions};
 });assert.deepEqual(rounds.issues,[]);assert.ok(rounds.transitions>0);
 for(const viewport of [{width:390,height:844},{width:1024,height:768}]){await p.setViewportSize(viewport);await p.evaluate(()=>{gameState.active={mode:'deck',deckId:'massage',queue:[437,438],pos:0,target:2,completed:0,turnIndex:0,touchLevel:2,physicalState:{posture:'seated',orientation:'behind'}};renderCard();showScreen('game-screen');});await p.screenshot({path:`/workspace/pair-role-${viewport.width}.png`,animations:'disabled'});}
 // Other categories are unchanged by this role-only edit.
 const old=await b.newPage({serviceWorkers:'block'});await old.route('**/before.html',r=>r.fulfill({contentType:'text/html',body:execFileSync('git',['show','8cf7ddd:index.html'],{encoding:'utf8'})}));await old.goto('http://localhost:3000/before.html');const before=await old.evaluate(()=>ALL_CARDS.filter(c=>['care','play'].includes(bucketOf(c))).map(c=>({c,f:CARD_FOLLOWUPS[c.id],m:CARD_META[c.id]})));assert.deepEqual(await p.evaluate(()=>ALL_CARDS.filter(c=>['care','play'].includes(bucketOf(c))).map(c=>({c,f:CARD_FOLLOWUPS[c.id],m:CARD_META[c.id]}))),before);await old.close();
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: three same-role massage segments; no timer reversal; explicit persisted swap; balanced completed segment budgets; turn independence; safe skip/legacy; 100 full rounds; 66 care/humor cards unchanged; mobile/tablet.');
})().catch(e=>{console.error(e);process.exit(1)});
