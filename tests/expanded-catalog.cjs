const{chromium}=require('playwright');const assert=require('node:assert/strict');const{execFileSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 // Later editorial revisions may change conversation cards; other original cards stay verbatim.
 const base=await b.newPage({serviceWorkers:'block'});
 await base.route('**/baseline.html',route=>route.fulfill({contentType:'text/html',body:execFileSync('git',['show','0c25563:index.html'],{encoding:'utf8'})}));
 await base.goto('http://localhost:3000/baseline.html');
 const original=await base.evaluate(()=>ALL_CARDS.filter(c=>bucketOf(c)!=="talk"&&![348,79,132].includes(c.id)).map(c=>({id:c.id,text:c.text,followup:CARD_FOLLOWUPS[c.id]})));await base.close();
 await p.goto('http://localhost:3000');
 assert.deepEqual(await p.evaluate(ids=>ids.map(id=>{const c=cardById(id);return{id,text:c.text,followup:CARD_FOLLOWUPS[id]};}),original.map(c=>c.id)),original);
 const result=await p.evaluate(()=>{
  const issues=[];gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  if(!validateCardMetadata())issues.push('metadata');
  const counts={talk:0,play:0,care:0,touch:0};EXPANSION_CARDS.forEach(c=>counts[bucketOf(c)]++);
  const normal=s=>s.normalize('NFKC').replace(/[\s\p{P}]/gu,'');
  if(new Set(ALL_CARDS.map(c=>normal(c.text))).size!==256)issues.push('duplicate text');
  if(new Set(EXPANSION_CARDS.map(c=>c.title)).size!==61)issues.push('duplicate title');
  for(const c of EXPANSION_CARDS){
   gameState.active={mode:'deck',deckId:c.deck,queue:[c.id,364],pos:0,target:2,completed:0,turnIndex:0,touchLevel:intimacyOf(c)||1,touchPreparedId:c.id};
   renderCard();showScreen('game-screen');
   if(document.getElementById('card-text').textContent!==combinedCardText(c))issues.push('text '+c.id);
   if(!document.getElementById('guess-box').hidden)issues.push('typing '+c.id);
   const a=gameState.active;primaryAction();if(a.completed!==1||a.pos!==1)issues.push('completion '+c.id);
  }
  gameState.cardStatus={};gameState.touchEnabled=true;gameState.mood='balanced';gameState.roundNumber=1;
  let seed=20261211;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const seen=new Set();
  for(let i=0;i<200;i++){
   const round=buildRound(20),mix={talk:0,play:0,care:0,touch:0};round.forEach(c=>{mix[bucketOf(c)]++;seen.add(c.id);});
   if(JSON.stringify(mix)!==JSON.stringify({talk:6,play:1,care:3,touch:10}))issues.push('round quota');
   if(new Set(round.map(c=>c.id)).size!==20)issues.push('repeat in round');
  }
  if(EXPANSION_CARDS.some(c=>!seen.has(c.id)))issues.push('unreachable expansion');
  const kisses=EXPANSION_CARDS.filter(c=>c.touchActivityGroup==='kiss_choice');
  if(kisses.length!==4||new Set(kisses.map(roundSimilarity)).size!==1)issues.push('kiss family');
  gameState.active={queue:[376,377,393,402,364],pos:0,target:5,completed:0,turnIndex:0,touchLevel:1};
  rememberRoundSkip(cardById(376));if(!kisses.every(c=>isRoundCooling(c)))issues.push('kiss cooldown');
  gameState.active=null;gameState.touchEnabled=false;
  if(buildRound(20).some(c=>bucketOf(c)==='touch'))issues.push('no touch');
  return{issues,total:ALL_CARDS.length,counts,touch:ALL_CARDS.filter(c=>bucketOf(c)==='touch').length};
 });
 assert.deepEqual(result,{issues:[],total:256,counts:{talk:18,play:3,care:9,touch:31},touch:72});
 await p.evaluate(()=>{gameState.touchEnabled=true;gameState.active={mode:'deck',deckId:'closeness',queue:[376,364],pos:0,target:2,completed:0,turnIndex:0,touchLevel:1,touchPreparedId:376};renderCard();showScreen('game-screen');});
 await p.waitForTimeout(500);
 assert.equal(await p.locator('#card-text').isVisible(),true);
 assert.equal(await p.locator('#btn-primary').isVisible(),true);
 await p.screenshot({path:'/workspace/kiss-guess-card-390.png'});
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: 256 unique cards; original non-conversation cards preserved; 61 rendered/completed; 72 touch; 200 rounds with 10/6/3/1; no repeats; all new cards reachable; shared kiss skip cooldown; no-touch mode.');
})().catch(e=>{console.error(e);process.exit(1)});
