const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await browser.newPage({serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const result=await p.evaluate(()=>{
  const touch=ALL_CARDS.filter(c=>CARD_META[c.id].isTouchActivity);
  const failures=[];
  if(touch.length!==35||touch.some(c=>!c.sourceNumber)||ALL_CARDS.some(c=>LEGACY_TOUCH_IDS.has(c.id)))failures.push('catalog');
  for(const c of touch){
   gameState.active={queue:[c.id,306],pos:0,target:2,completed:0,turnIndex:0,touchLevel:c.intimacyLevel,touchPreparedId:c.id};
   renderCard();showScreen('game-screen');
   if(document.getElementById('card-text').textContent!==c.text)failures.push(`text ${c.id}`);
   primaryAction();
   if(document.getElementById('card-text').textContent!==c.followup)failures.push(`continuation ${c.id}`);
  }
  applySaved({partner1:'א',partner2:'ב',favoriteCardIds:[1,250,282],cardStatus:{1:{state:'done',timesPlayed:2,lastRound:1}},roundNumber:3,
   active:{mode:'mixed',deckId:'all',queue:[1,282,296,2],pos:1,completed:1,target:4,turnIndex:1,touchLevel:2,followupActive:true}});
  if(gameState.partner1!=='א'||gameState.cardStatus[1].timesPlayed!==2||!gameState.favoriteCardIds.has(1))failures.push('non-touch data');
  if([...gameState.favoriteCardIds].some(id=>LEGACY_TOUCH_IDS.has(id)))failures.push('favorites migration');
  if(gameState.active.queue.slice(1).some(id=>LEGACY_TOUCH_IDS.has(id))||gameState.active.completed!==1||gameState.active.followupActive)failures.push('round migration');
  const once=JSON.stringify(gameState.active);migrateTouchCatalog();if(JSON.stringify(gameState.active)!==once)failures.push('idempotence');
  const many=LEGACY_TOUCH_CARDS.map(c=>c.id);
  applySaved({partner1:'א',partner2:'ב',favoriteCardIds:[],active:{mode:'deck',deckId:'massage',queue:many,pos:0,completed:0,target:many.length,turnIndex:0}});
  if(gameState.active.deckId!=='closeness'||gameState.active.queue.length!==35||new Set(gameState.active.queue).size!==35||gameState.active.target!==35)failures.push('large round migration');
  gameState.active=null;gameState.touchEnabled=true;gameState.mood='balanced';gameState.cardStatus={};gameState.roundNumber=1;
  for(let n=0;n<50;n++){
   const cards=buildRound(20);if(cards.filter(c=>CARD_META[c.id].isTouchActivity).length!==14||cards.some(c=>LEGACY_TOUCH_IDS.has(c.id)))failures.push('mixed');
  }
  gameState.touchEnabled=false;if(buildRound(20).some(c=>CARD_META[c.id].isTouchActivity))failures.push('no-touch');
  return{failures,levels:[1,2,3,4].map(level=>touch.filter(c=>c.intimacyLevel===level).length),total:ALL_CARDS.length};
 });
 assert.deepEqual(result,{failures:[],levels:[7,8,9,11],total:177});assert.deepEqual(errors,[]);await browser.close();console.log('PASS: replacement-only catalog, all 35 texts/continuations, levels, saved favorites/round migration, idempotence and unchanged mix.');
})().catch(e=>{console.error(e);process.exit(1)});
