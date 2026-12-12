const{chromium}=require('playwright');const assert=require('node:assert/strict');const{execFileSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await b.newPage({serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const cases=await p.evaluate(()=>{
  const issues=[];gameState.partner1='א';gameState.partner2='ב';gameState.soundEnabled=false;gameState.cardStatus={};
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  function fixture(ids,level,posture){gameState.favoriteCardIds=new Set(ids);gameState.active={mode:'favorites',deckId:'favorites',queue:[...ids],pos:0,target:ids.length,completed:0,turnIndex:0,touchLevel:level,physicalState:{posture,orientation:null}};renderCard();showScreen('game-screen');}
  fixture([398,345,364],3,'lying');if(currentCard().id!==345||new Set(gameState.active.queue).size!==3)issues.push('lying continuation');
  fixture([345,329,364],1,'lying');if(intimacyOf(currentCard())!==1)issues.push('level bypass');
  fixture([437,438,364],2,'lying');if(currentCard().id!==438||gameState.active.queue.filter(id=>cardById(id).deck==='massage').length!==2)issues.push('massage continuation');
  fixture([348,364],3,'lying');if(currentCard().id!==348)issues.push('narrow fallback');primaryAction();if(roundPhysicalState().posture!=='standing')issues.push('completed posture');
  fixture([345,364,359,363],3,'seated');primaryAction();if(currentCard().id!==364||roundPhysicalState().posture!=='lying')issues.push('carry into talk');primaryAction();if(roundPhysicalState().posture!=='lying')issues.push('carry after talk');
  const before=JSON.stringify(gameState.active.physicalState);deferCard();if(JSON.stringify(gameState.active.physicalState)!==before)issues.push('skip changed posture');
  persist();return{issues};
 });assert.deepEqual(cases,{issues:[]});await p.reload();assert.equal(await p.evaluate(()=>roundPhysicalState().posture),'lying');assert.equal(await p.evaluate(()=>completedPhysicalStages().lying),true);
 await p.evaluate(()=>{gameState.active={queue:[345,364,359],pos:2,target:3,completed:2};});assert.equal(await p.evaluate(()=>roundPhysicalState().posture),'lying');
 await p.evaluate(()=>{startRound(25,'mixed','all');});assert.equal(await p.evaluate(()=>roundPhysicalState().posture),'seated');
 const old=await b.newPage({serviceWorkers:'block'});await old.route('**/before.html',r=>r.fulfill({contentType:'text/html',body:execFileSync('git',['show','8e08f53:index.html'],{encoding:'utf8'})}));await old.goto('http://localhost:3000/before.html');
 const baseline=await old.evaluate(()=>{
  gameState.partner1='א';gameState.partner2='ב';gameState.soundEnabled=false;gameState.touchEnabled=true;gameState.mood='balanced';
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};let seed=20261213;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const rounds=[];for(let n=0;n<100;n++){gameState.cardStatus={};const queue=buildRound(25).map(c=>c.id);gameState.active={mode:'mixed',deckId:'all',queue:[...queue],pos:0,target:25,completed:0,turnIndex:0};const played=[];while(gameState.active){renderCard();played.push(currentCard().id);completeCard();}rounds.push({queue,played});}return rounds;
 });await old.close();
 const comparison=await p.evaluate(rounds=>{
  gameState.touchEnabled=true;gameState.mood='balanced';flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  function cost(ids){let state={posture:'seated',orientation:null},changes=0,up=0;for(const id of ids){const next=physicalAfter(cardById(id),state);if(next.posture!==state.posture){changes++;if(state.posture==='lying')up++;}state=next;}return{changes,up};}
  const total={before:{changes:0,up:0},after:{changes:0,up:0}},issues=[];
  for(const {queue,played}of rounds){
   gameState.cardStatus={};gameState.active={mode:'mixed',deckId:'all',queue:[...queue],pos:0,target:25,completed:0,turnIndex:0};const now=[];
   while(gameState.active){renderCard();if(gameState.active.pairFlow?.pending){acceptPairTransition();continue;}now.push(currentCard().id);completeCard();}
   if(!now.some(id=>matchesPhysicalGoal(cardById(id),'behind')))issues.push('no behind stage');
   if(!now.some(id=>matchesPhysicalGoal(cardById(id),'lying')))issues.push('no lying stage');
   if(now.length!==25||new Set(now).size!==25||now.filter(id=>cardById(id).deck==='massage').length<2)issues.push('quota');
   for(const [key,ids]of [['before',played],['after',now]]){const c=cost(ids);total[key].changes+=c.changes;total[key].up+=c.up;}
  }return{total,issues};
 },baseline);assert.deepEqual(comparison.issues,[]);assert.ok(comparison.total.after.changes<comparison.total.before.changes);assert.ok(comparison.total.after.up<=comparison.total.before.up);
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: posture continuity, level/massage guards, fallback, talk gaps, skip, reload, legacy inference, new round reset; 100 identical queued rounds:',comparison.total);
})().catch(e=>{console.error(e);process.exit(1)});
