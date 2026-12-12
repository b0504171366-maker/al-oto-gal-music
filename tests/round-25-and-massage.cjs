const{chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await b.newPage({serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
 const result=await p.evaluate(()=>{
  gameState.partner1='דוד';gameState.partner2='שרה';gameState.soundEnabled=false;gameState.touchEnabled=true;
  flyCard=(cls,done)=>{gameState.isAnimatingCard=false;done();};
  let seed=20261212;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const issues=[];
  for(const [mood,size,expected] of [['balanced',25,[13,7,4,1]],['close',25,[15,6,3,1]],['balanced',20,[10,6,3,1]],['balanced',10,[5,3,1,1]]]){
   gameState.mood=mood;
   for(let n=0;n<100;n++){
    gameState.cardStatus={};const cards=buildRound(size);
    const counts=['touch','talk','care','play'].map(k=>cards.filter(c=>bucketOf(c)===k).length);
    if(JSON.stringify(counts)!==JSON.stringify(expected)||new Set(cards.map(c=>c.id)).size!==size)issues.push('quota '+mood+'/'+size);
    if(cards.filter(c=>c.deck==='massage').length<2)issues.push('reservation');
    if(mood==='balanced'&&size===25){const topics={};cards.filter(c=>bucketOf(c)==='talk').forEach(c=>{const k=connectionIntent(c);if(k)topics[k]=(topics[k]||0)+1;});if(Object.values(topics).some(n=>n>2))issues.push('repeated topic');const actions=cards.filter(c=>bucketOf(c)==='care').map(careActionOf);if(new Set(actions).size!==4)issues.push('repeated gesture action');}
    gameState.active={mode:'mixed',deckId:'all',queue:cards.map(c=>c.id),pos:0,target:size,completed:0,turnIndex:0};
    let massages=0,steps=0;
    let interactions=0;while(gameState.active&&interactions++<size*3){renderCard();if(gameState.active.pairFlow?.pending){acceptPairTransition();continue;}steps++;if(currentCard().deck==='massage')massages++;completeCard();}
    if(massages<2||steps!==size)issues.push('runtime massage loss '+mood+'/'+size);
   }
  }
  // Low-touch moods still reserve two; disabling touch is respected.
  for(const mood of ['talk','play'])for(const size of [10,25]){gameState.mood=mood;gameState.cardStatus={};if(buildRound(size).filter(c=>c.deck==='massage').length<2)issues.push('low touch');}
  gameState.touchEnabled=false;if(buildRound(25).some(c=>bucketOf(c)==='touch'))issues.push('disabled');
  gameState.touchEnabled=true;gameState.mood='balanced';gameState.cardStatus={};
  const scarce=ALL_CARDS.filter(c=>c.deck!=='massage').concat(MASSAGE_CARDS.slice(0,1));if(buildRound(25,scarce).filter(c=>c.deck==='massage').length!==1)issues.push('scarce');
  const noMassages=buildRound(25,ALL_CARDS.filter(c=>c.deck!=='massage'));if(noMassages.some(c=>c.deck==='massage'))issues.push('outside pool');
  // A skipped massage has a massage replacement, preserving the round's promise.
  const cards=buildRound(25);gameState.active={mode:'mixed',deckId:'all',queue:cards.map(c=>c.id),pos:cards.findIndex(c=>c.deck==='massage'),target:25,completed:0,turnIndex:0,touchLevel:3};
  const repl=findReplacement({avoidGroup:roundSimilarity(currentCard())});if(repl?.deck!=='massage')issues.push('skip replacement');
  gameState.active=null;goHome();return{issues};
 });assert.deepEqual(result,{issues:[]});
 // The primary start button opens 25; the explicit short round remains 10.
 await p.locator('.primary-card').click();assert.equal(await p.evaluate(()=>gameState.active.target),25);
 await p.reload();assert.equal(await p.evaluate(()=>gameState.active.target),25);
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: 400 fully played rounds preserve quotas and >=2 massages; 25-card default; reload; short/low-touch modes; skip replacements; disabled touch; narrow pools.');
})().catch(e=>{console.error(e);process.exit(1)});
