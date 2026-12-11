const{chromium}=require('playwright');const assert=require('node:assert/strict');const{execFileSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const old=await b.newPage({serviceWorkers:'block'});
 await old.route('**/baseline.html',route=>route.fulfill({contentType:'text/html',body:execFileSync('git',['show','3c9cf48:index.html'],{encoding:'utf8'})}));
 await old.goto('http://localhost:3000/baseline.html');
 const baseline=await old.evaluate(()=>ALL_CARDS.map(c=>({card:c,meta:CARD_META[c.id],followup:CARD_FOLLOWUPS[c.id],bucket:bucketOf(c)})));await old.close();
 await p.goto('http://localhost:3000');
 const result=await p.evaluate(baseline=>{
  const issues=[];let revised=0,preserved=0;
  if(ALL_CARDS.length!==256||new Set(ALL_CARDS.map(c=>c.id)).size!==256||!validateCardMetadata())issues.push('catalog');
  for(const prev of baseline){
   // These 31 touch cards were subsequently replaced by a user-approved revision.
   if((prev.card.id>=376 && prev.card.id<=406)||prev.card.id===348||['care','play'].includes(prev.bucket))continue;
   const c=cardById(prev.card.id);
   const currentMeta={...CARD_META[c.id]},previousMeta={...prev.meta};
   if(prev.bucket==='touch'){delete currentMeta.statedDurationSec;delete currentMeta.timerTurns;delete previousMeta.statedDurationSec;delete previousMeta.timerTurns;}
   if(!c||JSON.stringify(currentMeta)!==JSON.stringify(previousMeta)||bucketOf(c)!==prev.bucket){issues.push('identity/metadata '+prev.card.id);continue;}
   if(prev.bucket!=='talk'){
    if(JSON.stringify(c)!==JSON.stringify(prev.card)||CARD_FOLLOWUPS[c.id]!==prev.followup)issues.push('out of scope '+c.id);
    preserved++;continue;
   }
   revised++;
   if(c.text===prev.card.text)issues.push('unchanged '+c.id);
   if(c.journey){
    if(c.journey.question===prev.card.journey.question||c.journey.title===prev.card.journey.title)issues.push('journey text '+c.id);
    if(JSON.stringify(c.journey.options)!==JSON.stringify(prev.card.journey.options))issues.push('saved choice compatibility '+c.id);
    if(c.journey.actions.some((s,i)=>s===prev.card.journey.actions[i]))issues.push('journey continuation '+c.id);
   }else if(CARD_FOLLOWUPS[c.id]===prev.followup||!CARD_FOLLOWUPS[c.id])issues.push('continuation '+c.id);
  }
  // Existing saves use the revised wording through unchanged IDs, retaining private guesses and notes.
  applySaved({partner1:'א',partner2:'ב',favoriteCardIds:[16,329,407],roundNumber:3,discoveries:[{text:'רגע אישי',date:'2026-12-01'}],
   active:{mode:'deck',deckId:'guess',queue:[16,306],pos:0,target:2,completed:0,turnIndex:0,guessPhase:'hidden',guessText:'מחשבה פרטית'}});
  renderCard();showScreen('game-screen');
  if(gameState.active.guessText!=='מחשבה פרטית'||gameState.active.guessPhase!=='hidden'||!gameState.favoriteCardIds.has(329)||gameState.discoveries[0].text!=='רגע אישי')issues.push('saved state');
  if(document.getElementById('card-text').textContent!==cardById(16).text||!document.getElementById('guess-shown').hidden)issues.push('resume/private guess');
  gameState.active.guessPhase='revealed';renderCard();
  return{issues,revised,preserved,touch:ALL_CARDS.filter(c=>bucketOf(c)==='touch').length};
 },baseline);
 assert.deepEqual(result,{issues:[],revised:118,preserved:34,touch:72});
 await p.waitForTimeout(500);await p.screenshot({path:'/workspace/mature-conversation-390.png'});
 assert.deepEqual(errors,[]);await b.close();console.log('PASS: all 118 conversation cards and continuations revised; 34 original touch cards and conversation metadata unchanged; 256 total; compatible saved choices, private guesses, favorites and notes.');
})().catch(e=>{console.error(e);process.exit(1)});
