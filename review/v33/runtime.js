// Browser excerpts only. These depend on the game UI and are not standalone.

// v33 browser lines 5859–5862
const key='wave-33-together-v1';
const fresh=()=>({night:0,last:{},liked:{},out:{},later:{},queue:[],pos:0});
let state=fresh();
try { state=JSON.parse(localStorage.getItem(key))||state; } catch {}

// v33 browser lines 5916–5918
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));failed=false;}catch{failed=true;}
}

// v33 browser lines 6115–6184
const people=()=>[gameState.partner1,gameState.partner2];
function field(label,items,initial,change){
 const row=el('label','',null,'pref-row');
 const title=document.createElement('span');title.textContent=label;row.append(title);
 const select=document.createElement('select');select.setAttribute('aria-label',label);
 for(const [i,text] of items.entries())select.add(new Option(text,i));
 select.selectedIndex=initial;select.onchange=()=>change(select.selectedIndex);
 row.append(select);
 return select;
}
function settings(){
 page();el('h2','הערב שלנו');
 const draft={size:2,spirit:0,duration:0,...state.prefs?.shared};
 el('p','ההגדרות ישמשו לערב הרציף. שמירת שינוי תתחיל ערב חדש.');
 field('אורך הערב',[10,15,20,25].map(n=>n+' קלפים'),draft.size,v=>draft.size=v);
 field('תוכן רוחני',['ללא','נגיעה קלה','יותר'],draft.spirit,v=>draft.spirit=v);
 delete draft.touch;
 if(state.prefs?.shared.touch)el('p','בעבר נשמר ערב ללא מגע. לאישור המעבר למסלול החדש שמרו את הגדרות הערב בזמן המתאים לשניכם.');
 dimSetting();
 field('זמן מומלץ לעיסוי',['ללא הגבלה','2 דקות','3 דקות','5 דקות'],draft.duration,v=>draft.duration=v);
 btn(state.prefs?'לעדכן העדפות אישיות':'להגדרה אישית · '+people()[0],()=>personal(draft,0),true);
 if(state.prefs&&!state.prefs.unrestricted)btn('שמירת הגדרות הערב בלבד',()=>applyPrefs({...state.prefs,shared:draft}));
 else btn('שמירת הגדרות הערב בלבד',()=>applyPrefs({shared:draft,level:5,unrestricted:true,matches:gestures.flatMap((_,i)=>[0,1].map(giver=>({i,giver})))}));
 el('small','ההתאמות, ההתקדמות והקלפים שאהבתם נשמרים בדפדפן הזה. מי שיש לו גישה למכשיר יכול לראות אותם.');
 if(state.prefs)btn('מחיקת ההתאמות',()=>{if(confirm('למחוק את ההתאמות והערב המותאם?')){delete state.prefs;delete state.story;save();settings()}});
 btn('חזרה בלי לשמור',home);
}
function personal(shared,turn,first){
 page();el('h2',people()[turn]+' · רגע פרטי');
 const answers={level:(state.prefs?.level??defaultLevel)-1,rows:gestures.map(()=>[0,0])};
 field('עד כמה מתאים לי להתקרב?',levels,answers.level,v=>{answers.level=v;refresh()});
 const help=el('p','');
 el('small','מסמנים לכל מחווה בנפרד. ״מסקרן אותי״ מאפשר שיחה בלבד. מחווה שלא סומנה לא תיכלל.');
 const rows=gestures.map(([label],i)=>{
   const row=el('section','',null,'pref-pair');
   const name=document.createElement('strong');name.textContent=label;row.append(name);
   for(const [j,dir] of ['להעניק','לקבל'].entries()){
     const select=field(dir,['לא הערב','מסקרן אותי','מתאים לי','אהוב במיוחד'],0,v=>answers.rows[i][j]=v);
     select.setAttribute('aria-label',label+' · '+dir);
     row.append(select.parentElement);
   }
   return row;
 });
 function refresh(){
   help.textContent=['מילים טובות ורגעים של יחד','שובבות, התרגשות ופרפרים','חיבוקים, מגע ופינוק הדדי','קרבה עמוקה וגילוי מחודש','חיבור מלא של גוף ונפש'][answers.level];
   rows.forEach((r,i)=>r.hidden=gestures[i][1]>answers.level+1);
 }
 refresh();
 btn(turn?'שמירה משותפת':'סיימתי · להסתיר את הבחירות',()=>{
   if(!turn){
     page();el('h2','התור של '+people()[1]);el('p','הבחירות הוסתרו. העבירו את המכשיר.');
     btn('המכשיר אצלי',()=>personal(shared,1,answers),true);btn('ביטול',home);return;
   }
   const level=Math.min(first.level,answers.level)+1,matches=[];
   gestures.forEach(([,min],i)=>{
     if(min>level)return;
     for(const giver of [0,1]){
       const x=first.rows[i][giver],y=answers.rows[i][1-giver];
       if(x&&y)matches.push({i,giver,chat:Math.min(x,y)===1,favorite:x===3&&y===3});
     }
   });
   applyPrefs({level,matches,shared});
 },true);
 btn('ביטול',home);
}
function applyPrefs(prefs){
 state.prefs=prefs;delete state.story;save();page();el('h2','הערב שלכם מוכן');
 el('p',failed?'השמירה חסומה. ההתאמות זמינות עד לרענון.':'ההתאמות נשמרו במכשיר הזה. אפשר לשנות או למחוק אותן בכל עת.');
 btn('מתחילים',personalFlow,true);btn('חזרה להגדרות',settings);
}

// v33 browser lines 6348–6355
// Refresh earlier wording without restarting a saved evening.
for(const [id,,kind,line] of waveCards){
 if(id!==111&&id!==151)continue;
 if(state.story?.flow===13)state.story.meta.forEach((c,i)=>{
   if(c.id===id&&c.kind===kind)state.story.lines[i]=line;
 });
 for(const c of state.savedHearts||[])if(c.id===id&&c.kind===kind)c.line=line;
}

// v33 browser lines 6706–6759
function allowSaved(card){
 if(!state.prefs)return true;
 const source=waveCards.find(c=>c[0]===card.id);
 if(!source||state.prefs.shared.touch)return false;
 const need=source[1];
 const needed=gestureCodes(need);
 if(card.hugQuestion)needed.push(0);
 if(card.addedGesture!=null)needed.push(card.addedGesture);
 const ok=g=>needed.every(i=>gestures[i][1]<=state.prefs.level&&state.prefs.matches.some(m=>m.giver===g&&m.i===i&&!m.chat));
 return (!(card.id===15||card.blind)||state.prefs.level===5)&&ok(card.giver)&&(!need.includes('+')||ok(1-card.giver));
}
function favoriteList(){
 return (state.savedHearts||[]).filter(allowSaved);
}
function heartButton(container,info,line){
 const matchesCard=c=>c.id===info.id&&c.editionKey===info.editionKey&&c.addedGesture===info.addedGesture&&!!c.hugQuestion===!!info.hugQuestion&&c.extra?.key===info.extra?.key&&c.extra?.answer===info.extra?.answer;
 if(!info.id)return;
 const heart=nIcon(el('button','',()=>{
   const list=state.savedHearts??=[];
   const index=list.findIndex(matchesCard);
   if(index<0)list.unshift({id:info.id,kind:info.kind,line,slot:info.slot,fixed:info.fixed,giver:info.giver,
     private:info.private,editionKey:info.editionKey,inspiredBy:info.inspiredBy,freeLead:info.freeLead,blind:info.blind,softened:info.softened,addedGesture:info.addedGesture,hugQuestion:info.hugQuestion,sense:info.sense,extra:info.extra,twist:info.twist,turn:info.turn,continuesTurn:info.continuesTurn});
   else list.splice(index,1);
   save();syncHeart();
   if(failed)heart.title='נשמר רק עד לרענון';
 },'btn mini n-heart'),'heart');
 container.append(heart);
 function syncHeart(){
   const on=state.savedHearts?.some(matchesCard)??false;
   heart.setAttribute('aria-pressed',String(on));
   heart.title=on?'הסרה מהקלפים שאהבנו':'שמירת הקלף';
   heart.setAttribute('aria-label',heart.title);
 }
 syncHeart();
}
function favorites(){
 const mark=nightPage('saved');
 mark.textContent='קלפים שאהבנו';
 const list=favoriteList();
 const section=el('section','',null,'n-saved');
 if(!list.length)section.append(el('p','לחיצה על הלב בקלף תשמור אותו כאן במכשיר הזה.'));
 for(const item of list){
   const label=item.private?'מעטפה '+(list.indexOf(item)+1)+' · '+people()[item.extra?.reader??item.giver]:item.kind;
   const row=el('button',label,()=>showSaved(),'btn btn-ghost');
   section.append(row);
   function showSaved(open=false){
     nightPage('saved').textContent='קלפים שאהבנו';
     const card=el('section','',null,'night-card');
     momentContent(card,item,item.line,open,showSaved);
     btn('חזרה לרשימה',favorites,true);
   }
 }
 btn('חזרה לבית',home,true);
}

// v33 browser lines 6900–6944
function sealedEnvelope(card,giver,open,info){
 const seal=el('button','',open,'wave-seal');
 seal.setAttribute('aria-label','גילוי ההפתעה');
 seal.innerHTML=`<svg viewBox="0 0 258 164" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="envWine" x1=".1" y1=".1" x2=".85" y2=".95">
    <stop stop-color="#ab4154"/><stop offset=".48" stop-color="#742239"/><stop offset="1" stop-color="#4b1127"/>
   </linearGradient>
   <linearGradient id="envGold" x1=".15" y1=".2" x2=".8" y2="1">
    <stop stop-color="#fff2ba"/><stop offset=".42" stop-color="#eda765"/><stop offset=".8" stop-color="#fcd292"/><stop offset="1" stop-color="#af682c"/>
   </linearGradient>
  </defs>
  <g transform="rotate(-5 129 82)" stroke="url(#envGold)" stroke-linejoin="round">
   <rect x="32" y="23" width="194" height="118" rx="10" fill="url(#envWine)" stroke-width="1.6"/>
   <rect x="37" y="28" width="184" height="108" rx="6" stroke-opacity=".35"/>
   <path d="M35 138L116 69Q129 59 142 69L223 138" fill="#451427" fill-opacity=".24"/>
   <path d="M33 32L118 94Q129 102 140 94L225 32" fill="#320916" opacity=".55"/>
   <path d="M33 30Q34 23 42 23H216Q224 23 225 30L139 89Q129 96 119 89Z" fill="url(#envWine)"/>
   <path d="M39 29L129 90L219 29" opacity=".4"/>
   <circle cx="129" cy="87" r="21" fill="#350c21" opacity=".45" stroke="none"/>
   <circle cx="129" cy="83" r="20" fill="url(#envGold)"/>
   <circle cx="129" cy="83" r="16.5" stroke="#8e4526"/>
   <path d="M129 93L120 84C114 76 124 71 129 78C134 71 144 76 138 84Z" fill="#762337"/>
  </g>
  <g fill="#ffdb91"><path d="M26 10Q27 24 39 25Q27 26 26 40Q25 26 13 25Q25 24 26 10M237 100Q238 111 248 113Q238 114 237 126Q236 114 226 113Q236 111 237 100"/>
  <circle cx="243" cy="96" r="2"/><circle cx="12" cy="37" r="2"/><circle cx="229" cy="9" r="2"/></g>
 </svg><span>פתיחת המעטפה</span>`;
 card.classList.add('sealed-card');
 if(info?.extra){
   const round=info.extra;
   const label='פתיחה רק ל'+people()[round.reader];
   seal.querySelector('span').textContent=label;
   seal.setAttribute('aria-label',label);
   card.append(seal,el('h2',round.kind),el('p',people()[1-round.reader]+', עיניים עצומות. '+round.hint,null,'seal-note'));
   return;
 }
 if(info?.sense==='place'){
   const label='פתיחה רק ל'+people()[giver];
   seal.querySelector('span').textContent=label;
   seal.setAttribute('aria-label',label);
   card.append(seal,el('h2','איפה יתחיל העיסוי?'),el('p',people()[1-giver]+', עיניים עצומות. אחרי הרמז, ניחוש אחד בקול לפני שהעיסוי מתחיל.',null,'seal-note'));
   return;
 }
 card.append(seal,el('h2',people()[giver]+', רק לך'),el('p',people()[1-giver]+', עיניים עצומות לרגע.',null,'seal-note'));
}

// v33 browser lines 7046–7120
function turnLabel(info,giver){
 const [first,second]=[people()[giver],people()[1-giver]];
 if(info.blind)return [first+' · לנשק ולנחש',second+' · בחירת המקומות'];
 if(info.freeLead)return [first+' · להוביל בדרך שלך',second+' · להתפנק'];
 if(info.inspiredBy&&info.sense)return [first+' · '+(info.sense==='kiss'?'נשיקה':'להפתיע במגע'),second+' · עיניים עצומות וניחוש'];
 if(info.inspiredBy&&info.addedGesture===6)return [first+' · לחישה'];
 if(info.softened)return ['התור של '+first];
 if(info.hugQuestion)return [first+' · חיבוק ושאלה'];
 if(info.addedGesture!=null)return [first+(info.slot===17?' · הזמנה לחיבוק':' · לפנק את '+second)];
 if(info.sense==='trace'||info.sense==='memory')return [first+' · להפתיע במגע',second+' · לעצום עיניים ולנחש'];
 if(info.id===15)return [first+' · לנשק ולנחש',second+' · בחירת המקומות'];
 if(info.slot===9)return [first+' · הפתעה במגע',second+' · עיניים עצומות וניחוש'];
 if([35,55,75,95,115,155].includes(info.id))return [first+' · נשיקה',second+' · עיניים עצומות וניחוש'];
 if(info.id===135)return [first+' · ניחוש ונשיקה',second+' · רמז במבט'];
 if(info.id===36||info.id===76)return [first+' · ההזמנה',second+' · הנשיקה הראשונה'];
 if(info.id===74)return [second+' · תחילת המשפט',first+' · הפתעה בנשיקה'];
 if(info.id===14)return [first+' · תחילת הנשיקה',second+' · ההמשך בהפתעה'];
 if(info.massage)return [first+' · העיסוי',second+' · הפינוק שלך'];
 if(info.continuesTurn)return [first+' · להמשיך לחיבוק'];
 return ['התור של '+first];
}
// Only the envelope is mounted before a private turn is opened. Its contents
// never go through speech synthesis or the live region shared by both players.
function momentContent(card,info,line,open,redraw,flow,after=''){
 if(info.private&&open!==true){
   sealedEnvelope(card,info.giver,()=>redraw(true),info);
   return;
 }
 if(!info.private)card.setAttribute('aria-live','polite');
 if(info.extra)roundArt(card,info.extra);else nightArt(card,info);
 if(info.private){
   concealPrivate=()=>redraw(false);
   card.append(el('b',people()[info.extra?.reader??info.giver]+' · לעיניך בלבד'));
 }
 card.append(el('h2',info.kind));
 let role;
 if(Number.isInteger(info.turn)&&!info.private){
   role=el('div','',null,'wave-turn');
   role.append(...turnLabel(info,info.turn).map(label=>el('b',label)));
   card.append(role);
 }else if(info.turn===undefined&&(info.id===109||info.id===15)){
   const kiss=info.id===15;
   card.append(el('b',people()[kiss?info.giver:1-info.giver]+(kiss?' · נשיקות וניחושים':' · עיניים עצומות וניחוש')));
   card.append(el('b',people()[kiss?1-info.giver:info.giver]+(kiss?' · בחירת המקומות':' · בחירת מקום בגוף')));
 }else if(info.turn===undefined&&!info.private&&(info.fixed||flow===7&&info.action!==undefined&&!info.black)){
   card.append(el('b','היוזמה של '+people()[info.giver]));
 }
 card.append(el('p',line,null,'moment'));
 if(after){
   card.classList.add('wave-linked');
   card.append(el('p',after,null,'wave-coda'));
 }
 const tools=el('div','',null,'n-tools');
 if(!info.black||flow<21||info.finale)heartButton(tools,info.finale?{...info,kind:waveCards.find(c=>c[0]===info.id)[2]}:info,line);
 if(info.private){
   tools.append(el('button','הסתרה',()=>redraw(false),'btn mini hide-letter'));
   return;
 }
 let revealed=false;
 voiceButton(tools,()=>[info.kind,...Array.from(card.querySelectorAll('b'),b=>b.textContent),line,
   ...(revealed?[info.twist]:[]),...(after?[after]:[])].join('. '));
 if(!info.twist)return;
 const extra=el('div','',null,'wave-twist');
 const flip=()=>{
   if(revealed||!card.isConnected)return;
   clearTimeout(twistTimer);revealed=true;
   extra.replaceChildren(el('span',info.twist));
   extra.classList.add('flipped');
   if(role)role.replaceChildren(...turnLabel(info,1-info.turn).map(label=>el('b',label)));
 };
 extra.append(el('button','עוד רגע…',flip,'twist-spark'));
 card.append(extra);
 twistTimer=setTimeout(flip,7000);
 return ()=>{if(!revealed){flip();return true}return false};
}

// v33 browser lines 7142–7362
function playMoment(run,base,next){
 const connected=run.flow>=21;
 const following=run.meta[run.index+1];
 const thread=connected&&run.meta.find(m=>m.thread);
 const finale=connected&&base.finale;
 const ended=connected&&(base.black||finale);
 const received=ended&&thread?.opened&&run.meta.at(-1).id===thread.id+15;
 const farewell='מכאן הטלפון יכול להישאר בצד.';
 const personal=received&&[40,60,140].includes(run.meta.at(-1).id);
 const closing=received?(personal?people()[1-thread.giver]+', ':'')+run.lines.at(-1):'';
 if(ended)base={...base,black:true,turn:null,kind:received?run.meta.at(-1).kind:'מכאן רק שנינו'};

 const extra=base.extra;
 const previous=run.meta[run.index-1];
 if(base.slot===8&&previous?.massage&&previous.extra){
   const giver=base.fixed?base.giver:previous.extra.giver;
   base={...base,giver,turn:giver,continuesTurn:giver===previous.extra.giver};
 }
 const info=extra?{...base,private:true,kind:extra.kind,giver:extra.giver,turn:extra.giver}:base;
 function dealAgain(){
   if(run.flow===24)run.meta[run.index].replayed=true;
   base.extra=drawRound(base);
   save();
   playMoment(run,base,next);
 }
 const position=run.index;
 const heat=position/(run.lines.length-1);
 function finish(){rememberWave(state,run);run.index=run.lines.length;save();home()}
 function back(){
   if(position===0){home();return}
   run.index=position-(connected&&run.meta[position-2]?.span===2?2:1);
   save();personalFlow();
 }
 function gestures(forward,previous,tapCard=forward){
   let start=null;
   box.onpointerdown=e=>{
     start=e.isPrimary&&!e.target.closest('button')?[e.clientX,e.clientY,e.pointerId]:null;
   };
   box.onpointerup=e=>{
     if(!start||start[2]!==e.pointerId)return;
     const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
     if(Math.abs(dx)<10&&Math.abs(dy)<10&&box.dataset.night==='play'&&e.target.closest('.night-card')&&!window.getSelection()?.toString()){
       tapCard();return;
     }
     if(Math.abs(dx)<55||Math.abs(dx)<1.6*Math.abs(dy))return;
     if(dx<0)forward(true);else previous();
   };
   box.onkeydown=e=>{
     if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();
       if(e.key==='ArrowLeft')forward();else previous();
     }
   };
 }
 function dark(){
   page();box.replaceChildren();box.dataset.night='dark';
   const moon=el('button','☾',display,'moon');
   moon.setAttribute('aria-label','חזרה לקלף');
   el('button','חזרה לקלף',display,'btn mini');
   el('button','המשך',next,'btn mini');
   gestures(next,display);
 }
 function display(open=false){
   if(run.flow===24&&open===true&&!run.meta[position].opened){
     run.meta[position].opened=true;save();
   }else if(base.thread&&open===true&&!base.opened){base.opened=true;save()}
   // Only join a hug to a revealed massage when the same person can continue.
   const embrace=connected&&open===true&&base.massage&&following?.slot===8&&
     (!following.fixed||following.giver===info.giver);
   const pair=embrace||finale;
   if(connected&&base.massage)base.span=embrace?2:1;
   const mark=nightPage(info.black?'end':'play',heat);
   mark.textContent=(pair?'\u2066'+(position+1)+'–'+(position+2)+'\u2069':position+1)+' מתוך '+run.lines.length+(extra?' · סיבוב '+extra.number:'');
   const track=el('div','',null,'night-track');
   const bar=document.createElement('div');
   bar.style.width=100*(position+(pair?2:1))/run.lines.length+'%';track.append(bar);
   if(run.flow>=15&&run.flow<21&&!info.black){
     const earlier=run.meta.slice(Math.max(0,position-3),position);
     if(run.flow<18&&earlier.some(c=>c.id===25)){
       const rule=run.flow>=17?'מי שרוצה כבר יכול לתת רמז אחד':'בלי ״אני״  ·  נשיקה למי שתופס';
       el('div',rule,null,'wave-rule');
     }
     else if(earlier.length===3&&!info.private){
       const echo={5:'המילה שלכם עדיין בתוקף',65:'מבט אחד מספיק לחיבוק',85:'איזו מחווה שווה לגנוב?',105:'פסק זמן לנשיקה עדיין בתוקף',145:'קריצה אחת מספיקה'}[earlier[0].id];
       if(echo)el('div',echo,null,'wave-rule');
     }
   }
   const card=el('section','',null,'night-card');
   const standaloneHug=run.flow===21&&base.slot===8&&previous?.massage&&previous.span!==2;
   const line=standaloneHug?'להתקרב לחיבוק. מי שנשען ראשון בוחר כמה זמן להישאר.':ended?(finale?run.lines[position]:closing||'קחו איתכם את מה שהיה לכם נעים הערב.'):(extra?.line??run.lines[position]);
   const after=embrace?run.lines[position+1]:ended?[finale?closing:'',farewell].filter(Boolean).join(' '):'';
   const flip=momentContent(card,info,line,open,display,run.flow,after);
   if(run.flow>=20&&['trace','feel','kiss','memory','place'].includes(info.sense)&&(!info.private||open===true)){
     const more=el('button','עוד סיבוב',dealAgain,'btn mini wave-more');
     more.setAttribute('title',info.fixed?'אתגר חדש באותו תור':'אתגר חדש בתפקידים הפוכים');
     box.querySelector('.n-tools').append(more);
   }
   scheduleDim();
   if(info.black){
     btn('סיום המשחק',finish);
     el('button','הקודם',back,'btn mini');
     gestures(finish,back);return;
   }
   const minutes=info.massage&&(!info.private||open===true)&&[0,2,3,5][state.prefs?.shared.duration??0];
   if(minutes){
     const t=el('button','טיימר · '+minutes+' דקות',()=>{
       clearTimeout(dimTimeout);const end=Date.now()+minutes*60000;t.disabled=true;
       timer=setInterval(()=>{
         const left=Math.ceil((end-Date.now())/1000);
         if(left<=0){clearInterval(timer);playTimerBell();t.textContent='אפשר להמשיך בנחת'}
         else t.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
       },500);
     },'btn mini');
   }
   if(!position)el('small',run.flow===24?'נגיעה בקלף להמשך · החלקה שמאלה לדילוג':'נוגעים בקלף או מחליקים שמאלה להמשך ולדילוג',null,'night-hint');
   if(info.private&&open!==true&&!base.opened)btn('המשך בלי לפתוח',next);
   else btn('המשך',next,true);
   const footer=el('footer','',null,'night-foot');
   if(position)footer.append(el('button','הקודם',back,'btn mini'));
   footer.append(el('button','☾  להניח את הטלפון',dark,'btn mini'));
   footer.append(el('button','סיום',finish,'btn mini'));
   gestures(next,back,()=>{
     if(info.private&&open!==true)return;
     if(!flip?.())next();
   });
 }
 display();
}

function personalFlow(){
 if(state.prefs?.shared.touch){settings();return}
 if(state.story?.edition!==4||state.story.index>=state.story.lines.length){
   const round=state.waveRound||0;
   state.waveRound=round+1;state.story={edition:4,flow:24,index:0,...eveningCards(state.prefs,round,state.waveHistory,state)};
   state.waveHistory??={};
   for(const card of state.story.meta)if(card.id)state.waveHistory[card.id]=round;
   save();
 }
 const run=state.story,info=run.meta[run.index];
 function next(swiped){
   if(run.flow===24&&info.id){
     info.response=info.private&&!info.opened?'closed':swiped===true?'swipe':'next';
   }
   run.index+=info.span||1;save();personalFlow();
 }
 if(run.flow>=7){playMoment(run,info,next);return}
 if(info.scene){
   function showScene(){
     page();
     if(info.offerKiss&&run.flow>=6){
       el('h2','שלוש נשיקות');
       el('b',people()[info.giver]+' · נשיקות וניחושים');
       el('b',people()[1-info.giver]+' · בחירת המקומות');
       if(info.intro)el('p',info.intro,null,'kiss-intro');
       el('p',info.scene,null,'moment kiss-game');
     }else{
       el('small',info.offerKiss?'נשיקות וניחושים — '+people()[info.giver]+' · בחירת המקומות — '+people()[1-info.giver]:'הפעם היוזמה של '+people()[info.giver]+' · '+(info.lastScene?'מכאן בקצב שלכם':'בינינו'));
       el('p',info.scene,null,'moment');
     }
     btn('להניח את הטלפון',()=>{
       page();el('p','♡',null,'moment');
       btn('חזרה לרגע הזה',showScene);
       btn(info.lastScene?'לכרטיס השחור':'המשך',next);
       btn('סיום',finish);
     },true);
     btn('המשך או דילוג',next);btn('סיום',finish);
   }
   function finish(){run.index=run.lines.length;save();home()}
   showScene();return;
 }
 function header(){
   page();el('button','הגדרות',settings,'btn mini');
   const visible=run.meta.filter(m=>m.action===undefined||m.scene||!run.flow||state.prefs?.level<5);
   el('small','הלילה שלנו · '+(visible.indexOf(info)+1)+' / '+visible.length);
 }
 function reveal(){
   header();el('h2',info.kind);
   if(info.pose)el('div',info.pose,null,'pose');
   el('p',run.lines[run.index],null,'moment');
   if(run.index===0)el('small','כל רגע בקצב שלכם. לחיצה על המשך גם מדלגת.');
   if(run.index===run.lines.length-1){run.index++;save();return}
   const mins=[0,2,3,5][state.prefs?.shared.duration??1];
   if(info.seconds||(info.kind==='פינוק'&&mins)){
     const t=btn(info.seconds?'מתחילים · '+info.seconds+' שניות':'טיימר · '+mins+' דקות',()=>{
       const end=Date.now()+(info.seconds||mins*60)*1000;t.disabled=true;t.textContent=info.seconds?String(info.seconds):'הזמן שלכם';
       let lastBeat=0;
       timer=setInterval(()=>{
         const left=Math.ceil((end-Date.now())/1000);
         if(info.kind==='שתי גרסאות'&&left>0&&left%10===0&&left!==lastBeat&&left<30){lastBeat=left;playTimerBell()}
         if(left<=0){clearInterval(timer);t.textContent='אפשר להמשיך בנחת';playTimerBell()}
         else t.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
       },500);
     });
   }
   if(info.secret)btn('הסתרת המשימה',()=>{header();el('p','עכשיו הזמן שלכם',null,'moment');btn('המשך',next,true)},true);
   btn('המשך',next,!info.secret);
 }
 if(info.black){header();el('h2','✦ הכרטיס השחור');el('p','ההפתעה האחרונה של הערב מחכה לשניכם.');btn('פותחים יחד',reveal,true);btn('סיום',()=>{run.index=run.lines.length;save();home()});return}
 if(!info.secret){reveal();return}
 header();el('h2','הפתעה');el('p','המשיכו באותה תנוחה. המכשיר עובר אל '+people()[info.giver]+'. רק מי שמעניק את ההפתעה קורא את הקלף.');
 btn('אפשר לגלות לי',reveal,true);btn('דילוג',next);
}
function home(){
 const active=state.story?.edition===4&&state.story.index<state.story.lines.length;
 const mark=nightPage('home',0);
 mark.textContent='לשניכם';
 const card=el('section','',null,'night-card');
 WaveIntro.mount(card);
 card.append(el('h2','על אותו גל'));
 card.append(el('b',people().join('  ·  ')));
 if(state.prefs&&!state.prefs.unrestricted)card.append(el('small',levels[state.prefs.level-1]));
 card.append(el('p','לזוגות נשואים, בזמן שקרבה מתאימה ומותרת לשניכם.'));
 if(active)card.append(el('small','קלף '+(state.story.index+1)+' מתוך '+state.story.lines.length));
 btn(active?'המשך המשחק':'מתחילים לשחק',()=>{WaveIntro.music();personalFlow()},true);
 if(active)btn(state.story.flow===24?'משחק חדש':'משחק חדש ברצף המעודכן',()=>{rememberWave(state,state.story);state.story=null;personalFlow()});
 if(!state.prefs&&state.queue.length)btn('המשך משחק שמור מהגרסה הקודמת',render);
 const foot=el('footer','',null,'night-foot');
 foot.append(el('button','קלפים שאהבנו',favorites,'btn mini'));
 foot.append(el('button','הגדרות',settings,'btn mini'));
}
