const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3000');
 const coverage=await page.evaluate(()=>{
  gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;
  // Only the animation is bypassed; card selection and progression use the production handlers.
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  const problems=[];
  for(const card of ALL_CARDS.filter(c=>!c.journey)){
   const meta=CARD_META[card.id];
   gameState.active={queue:[card.id,306],pos:0,target:2,completed:0,turnIndex:0,
    touchLevel:intimacyOf(card)||1,touchPreparedId:card.id,guessPhase:'revealed',guessText:'ניחוש'};
   renderCard();showScreen('game-screen');
   if(meta.interaction==='guess_reveal') document.getElementById('actual-answer').value='התשובה האמיתית';
   primaryAction();
   if(meta.interaction==='alternating'){
    if(gameState.active.followupActive)problems.push(`early continuation ${card.id}`);
    primaryAction();
   }
   const a=gameState.active;
   if(!a.followupActive||a.completed!==0||a.pos!==0)problems.push(`missing stage ${card.id}`);
   if(document.getElementById('card-text').textContent!==CARD_FOLLOWUPS[card.id])problems.push(`wrong text ${card.id}`);
   if(document.getElementById('timer').hidden!==true)problems.push(`timer ${card.id}`);
   if(meta.interaction==='guess_reveal' && a.actualAnswer!=='התשובה האמיתית')problems.push(`answer lost ${card.id}`);
   primaryAction();
   if(a.completed!==1||a.pos!==1)problems.push(`wrong accounting ${card.id}`);
  }
  return {problems,count:Object.keys(CARD_FOLLOWUPS).length,unique:new Set(Object.values(CARD_FOLLOWUPS)).size};
 });
 assert.deepEqual(coverage,{problems:[],count:305,unique:305});
 const sequence=await page.evaluate(()=>{
  gameState.cardStatus={};gameState.roundNumber=1;
  gameState.active={mode:'deck',deckId:'closeness',queue:[282,296,281,252,306],pos:0,target:5,completed:0,turnIndex:0,touchLevel:1};
  const levels=[],ids=[];
  for(let i=0;i<4;i++){
   renderCard(); const c=currentCard();ids.push(c.id);levels.push(intimacyOf(c));
   primaryAction();if(CARD_META[c.id].interaction==='alternating')primaryAction();
   primaryAction();
  }
  return {levels,ids,level:touchLevel(),completed:gameState.active.completed};
 });
 assert.deepEqual(sequence.levels,[1,2,3,4]);assert.equal(sequence.level,4);assert.equal(sequence.completed,4);
 // Choosing to stay, choosing softer touch and skipping must not escalate the next card.
 for(const action of ['stay','softer','skip']){
  await page.evaluate(()=>{gameState.cardStatus={};gameState.active={mode:'deck',deckId:'closeness',queue:[281,306],pos:0,target:2,completed:0,turnIndex:0,touchLevel:2,touchPreparedId:281};renderCard();showScreen('game-screen');primaryAction();});
  if(action==='stay')await page.getByRole('button',{name:'נשארים כאן',exact:true}).click();
  if(action==='softer'){
   await page.getByRole('button',{name:'מגע רך יותר',exact:true}).click();
   await page.getByRole('button',{name:'מגע רך יותר',exact:true}).click();
  }
  if(action==='skip')await page.locator('#btn-defer').click();else await page.locator('#btn-primary').click();
  assert.equal(await page.evaluate(()=>touchLevel()),action==='softer'?1:2);
 }
 // An ordinary continuation, its answer and the next intimacy level survive a reload.
 await page.evaluate(()=>{gameState.active={mode:'deck',deckId:'guess',queue:[1,306],pos:0,target:2,completed:0,turnIndex:0,guessPhase:'revealed',guessText:'ירושלים'};renderCard();document.getElementById('actual-answer').value='צפת';primaryAction();});
 await page.reload();await page.getByRole('button',{name:'המשיכו מאיפה שעצרתם',exact:true}).click();
 assert.equal(await page.evaluate(()=>gameState.active.followupActive),true);
 assert.equal(await page.locator('#continuation-context').textContent(),'מה שעלה ביניכם: צפת');
 await page.getByRole('button',{name:'חוזרים לאותו קלף',exact:true}).click();
 assert.equal(await page.locator('#actual-answer').inputValue(),'צפת');
 // Favorite-only high-intimacy cards require explicit entry rather than auto-escalation.
 await page.evaluate(()=>{gameState.favoriteCardIds=new Set([282]);gameState.active={mode:'favorites',queue:[282],pos:0,target:1,completed:0,turnIndex:0,touchLevel:1};renderCard();});
 assert.match(await page.locator('#card-text').textContent(),/אתם כרגע ברמה 1/);
 await page.locator('#btn-primary').click();assert.equal(await page.evaluate(()=>gameState.active.completed),0);
 assert.equal(await page.evaluate(()=>touchLevel()),1);
 await page.getByRole('button',{name:'מעמיקים יחד',exact:true}).click();
 assert.equal(await page.evaluate(()=>touchLevel()),1); // Preview choice is not committed by skipping.
 // Render representative continuation states on phone and tablet and check actual containment.
 for(const viewport of [{width:390,height:844},{width:1024,height:768}]){
  await page.setViewportSize(viewport);
  await page.evaluate(()=>{gameState.active={queue:[296,306],pos:0,target:2,completed:0,turnIndex:0,touchLevel:3,touchPreparedId:296};renderCard();showScreen('game-screen');primaryAction();});
  await page.waitForTimeout(450);
  await page.screenshot({path:`/workspace/continuation-${viewport.width}.png`});
  assert.equal(await page.locator('#touch-progression').isVisible(),true);
  const clipped=await page.locator('#touch-progression').evaluate(e=>{const r=e.getBoundingClientRect();return r.width>innerWidth||r.left<0;});
  assert.equal(clipped,false);
 }
 assert.deepEqual(errors,[]);await browser.close();
 console.log('PASS: 305 unique continuations; unchanged counters until continuation; actual answers; levels 1→2→3→4; stay/softer/skip; reload; favorites guard; phone/tablet.');
})().catch(e=>{console.error(e);process.exit(1);});
