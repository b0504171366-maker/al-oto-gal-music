// Wave v33. Browser code with injected Math for replayable tests.
// The card data is externalized and the twists and letters literals are formatted.
const waveCards = require('./cards.json');
module.exports = function createEngine(Math = globalThis.Math) {
const levels=['חיבה','חיזור','קרבה','געגוע ותשוקה','קרבה שלמה'];
const defaultLevel=levels.length;
const gestures=[
 ['חיבוק ממושך',3,'שבו קרוב, פנים אל פנים.','הזמנה לחיבוק ארוך, בקצב שנעים לשניכם.','תנו לחיבוק להימשך גם אחרי המילים.'],
 ['עיסוי כתפיים',3,'שבו זה מאחורי זו.','הניחו ידיים על הכתפיים והתחילו בעיגולים רכים.','הרחיבו בהדרגה את התנועה אל השכמות.'],
 ['עיסוי כפות הידיים',3,'שבו זה מול זו בנוחות.','תנו לכף היד לנוח בתוך שתי הידיים שלכם.','עסו את כף היד לאט, מהמרכז החוצה.'],
 ['עיסוי קרקפת',3,'שבו זה לצד זו בהישענות נוחה.','עסו בעדינות את הקרקפת בכריות האצבעות.','המשיכו לאורך קו השיער בקצב רגוע.'],
 ['עיסוי גב תחתון',3,'בשכיבה נוחה על הצד.','עסו בעדינות משני צדי הגב התחתון.','המשיכו בתנועות רחבות ואיטיות.'],
 ['נשיקה ממושכת',4,'פנים אל פנים, כמו שאתם עכשיו.','הזמינו לנשיקה ארוכה כמו בסוף דייט שמסרבים לסיים.','הישארו קרובים גם אחרי הנשיקה.'],
 ['לחישה אישית',2,'הביטו זה בזו.','לחשו מה עדיין גורם לכם לחייך כשאתם רואים זה את זו.','תנו למילים רגע לשקוע.'],
 ['לגלות דרכים חדשות להתקרב',5,'קחו רגע לעצמכם.','ספרו על דרך חדשה להתקרב שמסקרן אתכם להכיר יחד.','מה ברעיון הזה מסקרן את שניכם?'],
 ['לשתף משאלה פרטית',5,'השאירו לרגע את העולם בחוץ.','ספרו על משאלה פרטית שנעים לכם לשתף הלילה.','קחו את הזמן להקשיב, גם אם זה רק תחילתו של סיפור.'],
 ['עיסוי בחלק העליון של החזה',5],
 ['עיסוי בטן',5]
];

function gestureCodes(need){
 if(need==='chest')return [9];
 if(need==='belly')return [10];
 return Array.from(need.match(/[0-8]/g)||[],Number);
}
// Optional early questions keep the original conversation when a hug is not a match.
const hugInvitations={
 4:["ככה בדיוק","בחיבוק, לשאול ״איך אפשר לדעת שמתחשק לך להישאר ככה עוד קצת?״ אפשר לענות בחיבוק עצמו."],
 24:["בלי מילים","להתקרב לחיבוק ולשאול ״איך נראה החיבוק שלך כשיש לך תוכניות להמשך?״ התשובה יכולה להגיע בלי מילים."],
 44:["רק אצלנו","בתוך החיבוק, לשאול ״מה בחיבוק שלי היית מזהה גם בעיניים עצומות?״"],
 64:["באוזן","באמצע חיבוק ללחוש ״מה מתחשק לך לשמוע ממני עכשיו?״ ולהגיד את זה בדרך שלך."],
 84:["בדיוק כאן","להתקרב לחיבוק ולשאול ״איפה הכי נעים לך שהיד שלי נחה כשאנחנו ככה?״ אפשר פשוט להראות."],
 104:["כשנפגשים","תוך כדי חיבוק לשאול ״מתי היום הכי התחשק לך רגע כזה איתי?״"],
 124:["עוד לפני","להתחבק ולשאול ״איזה מבט שלי כבר אומר לך שבא לי להתקרב?״ להישאר בחיבוק ולנסות אותו."],
 144:["החיבוק שלך","בחיבוק, לשאול ״מה משתנה בחיבוק שלך כשממש התגעגעת אליי?״ אפשר להראות במקום להסביר."]
};
// Optional versions always require their additional gesture for the actual giver.
// The plain wording is still available for narrower matches.
const closeMoments={
 10:[1,"להישען עליי","להציע כתף להישען עליה. ללטף את הכתף של השני לרוחב, לאט, עד שהיא מתרככת תחת היד."],
 17:[0,"למצוא את הקצב","להתחבק ולהישאר ככה. כשרוצים להתקרב עוד, לתת לחיבוק עצמו להגיד את זה."],
 18:[4,"בלי למהר","להניח כף יד על הגב התחתון ולתת לליטוף רחב להפוך לעיסוי איטי. להתקרב לאוזן וללחוש איך מתחשק לך להמשיך."],
 30:[3,"בעיניים עצומות","להעביר אצבעות בשיער לאט, מהמצח לאחור. ברגע שהראש נשען על היד, לתת לו לנוח בה."],
 37:[0,"להישאר קרובים","להציע חיבוק ולתת לשני לבחור כמה קרוב. מי שנשען ראשון מוזמן להתפנק ככה עוד קצת."],
 38:[3,"ממרחק נשימה","להעביר אצבעות בשיער ולעסות לאט את הקרקפת. להתקרב לאוזן וללחוש מה מושך אותך עכשיו."],
 50:[4,"בידיים שלך","להציע לשני להניח את היד שלך בדיוק איפה שנעים לו בגב התחתון. מכאן לתת ליד להמשיך לבד."],
 57:[0,"באמצע החיבוק","בחיבוק צמוד, ללחוש באוזן מה היית רוצה שיקרה ממש עכשיו. להשאיר את הדרך לשני."],
 58:[1,"ידיים ולחישה","לתת לכפות הידיים לנוח על הכתפיים. תוך כדי עיסוי איטי, ללחוש מה מתחשק לך כשהטלפון יהיה בצד."],
 70:[1,"הכתף הקרובה","ללטף את הכתף הקרובה, פעם בכף היד ופעם בקצות האצבעות. ״מה מהם בא לך שוב?״"],
 77:[0,"בלי להתרחק","לפתוח מעט את החיבוק, רק מספיק כדי להיפגש במבט. לתת לשני לקרב אותך בחזרה."],
 78:[10,"מעגלים שקטים","להניח יד חמה על הבטן. לתת לה לנוע במעגל איטי ולהתקרב ללחישה אחת על ההמשך."],
 90:[3,"השקט הזה","לתת לראש לנוח ביד שלך. להעביר אצבעות לאורך קו השיער ולתת לעיניים להיעצם מעצמן."],
 97:[0,"תורך להוביל","להתחיל בחיבוק בדרך האהובה עליך. בלי להיפרד, לתת לשני לשנות אותו לחיבוק שהכי מתחשק לו."],
 98:[4,"מתוך החיבוק","בתוך החיבוק, לעסות את הגב התחתון בכף יד פתוחה. ללחוש ״הלילה בא לי יותר…״ ולהשלים בקצב שלך."],
 110:[4,"חום בכפות הידיים","להניח שתי כפות ידיים על הגב התחתון. לתת לחום להתפשט לפני שמתחילים ללטף."],
 117:[0,"טוב איתך","להתקרב לחיבוק. ברגע שהשני נשען עליך, להדק אותו קצת ולהישאר ככה, בשקט."],
 118:[9,"קרוב ללב","כף יד נחה בחלק העליון של החזה. להרגיש את הנשימה ולתת ליד להתחיל לעסות לאט. את מה שמתחשק עכשיו אפשר ללחוש."],
 130:[3,"בתוך הידיים","לתת לראש להישען בכף היד שלך. ביד הפנויה ללטף לאט את השיער. הפעם מי שנשען רק מתפנק."],
 137:[0,"לאן היד חוזרת","להתחבק ולתת ליד לטייל לאט על הגב. איפה שהשני מתקרב עוד קצת, היד נשארת."],
 138:[1,"הצד השני","לעסות את הכתף הקרובה ולהישאר שם. כשהיד נחה, לתת לשני לבחור מתי להמשיך לצד השני."],
 150:[1,"בקצה האצבעות","להעביר את קצות האצבעות על הכתף ולחזור בכף יד פתוחה. להתעכב בפעם הבאה במקום שהכי נעים."],
 157:[0,"לחישה בחיבוק","להישען זה על זו בחיבוק. כל אחד לוחש מה הכי מושך אותו בשני עכשיו."],
 158:[10,"בקצב שלך","להתחיל בעיסוי איטי של הבטן. לתת לשני להניח יד על היד שלך ולהראות באיזה קצב להמשיך."]
};
// Retain only a small number of recent, aggregate signals. No time measurements.
function rememberWave(store,run){
 if(!run||run.flow!==24||run.recorded)return;
 const yes=new Set(),no=new Set(),used=new Set();
 const usesTap=run.meta.some(c=>c.response==='next'&&!c.private);
 for(const c of run.meta){
   const key=c.inspiredBy||c.slot;
   if(!key)continue;
   if(c.response&&c.editionKey&&(c.softened||c.inspiredBy))used.add(c.editionKey);
   if(c.replayed)yes.add(key);
   else if(c.response==='closed'||(c.response==='swipe'&&usesTap))no.add(key);
 }
 for(const k of yes)no.delete(k);
 if(run.meta.some(c=>c.response||c.replayed)){
   store.waveSignals=[...(store.waveSignals||[]),{yes:[...yes],no:[...no],used:[...used]}].slice(-6);
 }
 run.recorded=true;
}
function waveTaste(store){
 const likes={},passes={};
 for(const c of store.savedHearts||[]){
   const k=c.inspiredBy||c.slot;
   if(k)likes[k]=(likes[k]||0)+2;
 }
 for(const sample of store.waveSignals||[]){
   for(const k of sample.yes)likes[k]=(likes[k]||0)+2;
   for(const k of sample.no)passes[k]=(passes[k]||0)+1;
 }
 const less=k=>passes[k]>=2&&passes[k]>(likes[k]||0);
 const liked=[6,7,9,11,15,4,8,10,12,14,16,17,18,1,2,3,13].filter(k=>likes[k]&&!less(k));
 liked.sort((a,b)=>((likes[b]||0)-(passes[b]||0))-((likes[a]||0)-(passes[a]||0)));
 return {less,liked};
}
function tuneWave(cards,round,store,allows){
 const {less,liked}=waveTaste(store);
 const recent=new Set((store.waveSignals||[]).flatMap(w=>w.used||[]));

 // Only public, independent prompts can give way to a preferred moment.
 const quiet={
  1:['כבר ביחד','להתקרב עד שהמבט נפגש. אפשר לתת לערב להתחיל בחיוך.'],
  2:['על קצה הלשון','להגיד משפט יומיומי אחד בטון ששמור אצלכם לרגעים של קרבה.'],
  3:['נעים ביחד','להישאר לרגע קרובים. אם עולות מילים, לתת להן להגיע מעצמן.'],
  4:['להתקרב','להזמין לחיבוק מוכר ולהישאר בו כל עוד נעים. בלי לחפש מילים.'],
  6:['לאט לאורך הגב','ליטוף איטי על הגב, עם עצירה קטנה במקום שנעים להתעכב בו.'],
  7:['מגע מוכר','לתת לליטוף אחד להימשך. לחזור על החלק שהיה נעים במיוחד.'],
  8:['רק להישען','להישאר בחיבוק שקט, בלי לחפש מילים.'],
  9:['נשארים קרוב','כף יד בתוך כף יד. ללטף באגודל את המקום שבו היד נפתחת.'],
  12:['רק לך','ללחוש באוזן מחמאה אחת, כזאת ששייכת רק לרגע הזה.'],
  13:['בלי לדבר','להתקרב לאט. לתת לשני לסגור את המרחק שנשאר.']
 };
 const alternatives={
   1:['לצדך','לפנות קצת מקום לידך. מי שקיבל את ההזמנה יכול להתקרב מתי שירצה.'],
   2:['הערב פנוי','לומר ״יש לי זמן בשבילך״ בדרך שמבהירה מה בא לך לעשות בו.'],
   3:['לפי המבט','להישאר קרובים מספיק כדי להרגיש שהמבט של השני השתנה, ולענות לו במבט משלך.'],
   4:['להישען עליי','לפתוח את הזרועות ולהשאיר לשני את הרגע שבו הוא נכנס לחיבוק.'],
   6:['עד הכתף','ללטף את הגב לאט עד הכתף. במקום לחזור מיד, להשאיר את כף היד שם.'],
   7:['שתי ידיים','להניח יד על הגב בזמן חיבוק. כשהיד השנייה מצטרפת, להישאר קרוב.'],
   8:['יחד','לחבק קרוב מספיק כדי להרגיש את הנשימה של השני.'],
   9:['בכף היד','להעביר אגודל לאט לאורך כף היד. לחזור על התנועה במקום שבו היד נפתחת.'],
   12:['כמעט בלחש','ללחוש מה התחשק לך להגיד עוד כשנפגשו המבטים הערב.'],
   13:['המבט הזה','לתת לשני את המבט שאומר ״אל תלך לשום מקום״.']
 };
 let softened=0;
 for(const c of cards){
   if(softened>=2||!less(c.slot)||!quiet[c.slot]||c.private||c.thread)continue;
   if(c.slot===4&&!c.hugQuestion)continue;
   if(c.slot===7&&c.id===107)continue;
   const prefix='quiet'+c.slot+'-';
   const i=[0,1].find(i=>!recent.has(prefix+i));
   if(i===undefined)continue;
   c.editionKey=prefix+i;recent.add(c.editionKey);softened++;
   [c.kind,c.line]=(i===0?quiet:alternatives)[c.slot];
   c.hugQuestion=false;c.sense=undefined;c.softened=true;
 }
 // At most one extra familiar gesture, never a second copy of the original card.
 const invitations={
  6:[0,'trace','לאן חזרתי?','ללטף לאורך הגב ואז להניח את היד במקום אחד במסלול. בעיניים עצומות, היד חזרה לתחילת הדרך או לסופה?'],
  7:[0,'memory','מוכר מקרוב','ליטוף אחד בתוך החיבוק, ואחריו עוד אחד. מה נמשך יותר הפעם, הליטוף עצמו או הרגע שבו היד נשארה במקום?'],
  9:[2,'feel','יד מוכרת','מי שמוביל מניח את כף היד המושטת על מקום בגופו. בעיניים עצומות, לנחש במה נגעה היד. אפשר להתעכב שם עוד קצת.'],
  11:[1,null,'הכתף שלי','לעסות את הכתף הקרובה, עד שהראש נשען בנוח. הפעם לתת לכתף השנייה לחכות קצת.'],
  15:[5,'kiss','בדרך לנשיקה','מי שמחכה לנשיקה עוצם עיניים ומנחש מאיזה צד היא תגיע. מי שמנשק יכול להטעות בדרך.'],
  4:[0,null,'כאן טוב','להישען זה על זו בחיבוק. כשרוצים עוד קרבה, לסמן אותה בהידוק קטן.'],
  12:[6,null,'מילה קרובה','ללחוש באוזן מילה אחת שתישאר ביניכם גם אחרי שהערב הזה יסתיים.'],
  2:[null,null,'השעה שלנו','להשלים זה לזו את המשפט ״מה שהכי בא לי ברגע שיהיה לנו זמן לעצמנו…״']
 };
 const family={8:4,17:4,10:11,18:11,14:15,16:15,1:2,3:2,13:2};
 for(const key of liked){
   const source=family[key]||key,option=invitations[source];
   if(!option||less(source))continue;
   const [gesture,sense]=option;
   const candidates=cards.filter((c,i)=>[3,13,12].includes(c.slot)&&i>=3&&i<cards.length-4&&!c.private&&
     c.slot!==key&&c.slot!==source&&c.addedGesture==null&&!c.editionKey&&
     (gesture===null||allows(gesture,c.giver))&&
     ![cards[i-1],cards[i+1]].some(n=>n&&(n.slot===source||n.slot===key||(sense&&n.sense===sense)||source===15&&[14,16].includes(n.slot)||source===11&&n.slot===8)));
   if(!candidates.length&&source===15){
     const kiss=cards.find(c=>c.slot===14&&!c.private);
     if(kiss)candidates.push(kiss);
   }
   if(!candidates.length)continue;
   const c=candidates[round%candidates.length];
   const echoes={
     6:['איפה התחלתי?','בעיניים עצומות, ליטוף אחד שעובר מהגב אל הכתף. היכן הורגשה הנגיעה הראשונה? אחרי הניחוש היד חוזרת לאותה נקודה.'],
     7:['זה אותו ליטוף?','בחיבוק, ללטף פעם אחת בכף היד ובפעם השנייה לשנות רק את הלחץ. בעיניים עצומות, באיזה רגע הרגשת את השינוי?'],
     9:['נגיעה מוכרת','בעיניים עצומות, לקבל ליד הפתוחה שתי נגיעות מאותו מקום בגוף. בשנייה אפשר להתעכב קצת. מה פגש את היד?'],
     11:['רגע על הכתף','לתת לכף היד לנוח על הכתף. כשהכתף מתרככת, להתחיל עיסוי איטי לכיוון הצוואר ובחזרה.'],
     15:['איפה התעכבתי?','מי שעוצם עיניים מקבל שתי נשיקות קצרות. באיזו מהן השפתיים התעכבו קצת יותר? לחזור אליה.'],
     4:['מקום בשבילך','להזמין לחיבוק שנותן לשני להישען בנוח. את הקצב משאירים למי שנשען.'],
     12:['מה שלא אמרתי','ללחוש את הדבר הראשון שעלה לך בראש כשנשארתם לבד הערב.'],
     2:['להמשיך את המשפט','״רציתי להציע לך משהו עוד קודם…״ לתת לשני להציע למשפט סוף משלו.']
   };
   const prefix='again'+source+'-';
   const variation=[round%2,1-round%2].find(n=>!recent.has(prefix+n));
   if(variation===undefined)continue;
   const [title,words]=variation?option.slice(2):echoes[source];
   Object.assign(c,{kind:title,line:words,sense,inspiredBy:key,editionKey:prefix+variation});
   if(gesture!==null){
     c.required=[...new Set([...c.required,gesture])];c.addedGesture=gesture;
     c.fixed=c.fixed||!allows(gesture,1-c.giver);
   }
   break;
 }
}

function eveningCards(profile,round=0,history={},store={}){
 const phase=round%8;
 const twists=[
  [],
  [
    [
      2,
      "מאוחר יותר",
      "להגיד משהו שהיה נעים לשמוע ממך דווקא באמצע יום עמוס. את החלק שאפשר לומר רק בבית לשמור לסוף המשפט."
    ],
    [
      7,
      "היד שנשארה",
      "שתי ידיים נחות על הגב. אחת נשארת, השנייה חוזרת בליטוף. איזו יד זזה? אפשר לגלות כששתי הידיים כבר עוטפות בחיבוק."
    ],
    [
      14,
      "הזמנה בשקט",
      "להתקרב לנשיקה ולהישאר רגע במרחק של נשימה. הסימן להתחיל הוא חיוך קטן של מי שמחכה לה."
    ],
    [
      10,
      "אחרי כל השנים",
      "עכשיו הפינוק בידיים שלך. להתחיל במשהו שעובד אצלכם כבר שנים, ולהוסיף שינוי קטן שעדיין לא ניסיתם יחד. הטלפון יכול לחכות.",
      "lead"
    ]
  ],
  [
    [
      3,
      "כבר הבנתי",
      "באיזה רגע הערב היה לך ברור מה מתחשק לי, עוד לפני שאמרתי מילה?"
    ],
    [
      6,
      "בדרך אליך",
      "ללטף את הגב לאט. בצד אחד כף היד מתעכבת, ובצד השני רק האצבעות. איפה הרגשת את כף היד כולה? לחזור לשם."
    ],
    [
      15,
      "פעמיים אותו מקום",
      "המנשק עוצם עיניים ובוחר עוצמה לכל נשיקה. השני מגיש שלוש פעמים מקום בגוף, פעמיים את אותו מקום בשינוי זווית קטן. אחרי כל נשיקה מנחשים מה הוגש. בסוף מגלים מה חזר.",
      "blind"
    ],
    [
      12,
      "בדיוק את זה",
      "ללחוש מה היה לך הכי נעים לקבל הערב. מי ששומע יכול להפתיע ולהחזיר את אותו רגע בלי לומר מילה."
    ]
  ],
  [
    [
      1,
      "עוד לפני המילים",
      "מה כבר הספקנו להגיד זה לזו הערב במבט, עוד לפני שהתחלנו לשחק?"
    ],
    [
      9,
      "כמעט מוכר",
      "מי שעוצם עיניים מושיט יד. השני מצמיד אליה חלק מגופו לרגע, ושוב מזווית אחרת. האם הניחוש השתנה? אפשר לפקוח עיניים כשהיד עדיין שם."
    ],
    [
      13,
      "באמצע המחשבה",
      "להתקרב ולשאול ״מה בדיוק עבר לך בראש עכשיו?״ אם התשובה מתחילה בחיוך, להישאר קרוב עד שמגיעות המילים."
    ],
    [
      17,
      "לא צריך להסביר",
      "לתת לשני להישען לתוך החיבוק. בכל פעם שהוא מתקרב קצת יותר, לענות באותו הידוק קטן. עד ששניכם מוצאים את המקום שלכם.",
      "embrace"
    ]
  ],
  [
    [
      2,
      "מי התחיל?",
      "מי מאיתנו התחיל את הפלרטוט הערב? כל אחד מוזמן להזכיר לשני את הרגע שהסגיר אותו."
    ],
    [
      6,
      "נקודת המפגש",
      "שתי ידיים מתחילות ללטף משני צדי הגב ונפגשות לרגע. איפה בדיוק הן נפגשו? אחרי הניחוש, לתת לשתי הידיים לנוח שם."
    ],
    [
      15,
      "הבחירה מתחלפת",
      "המנשק עוצם עיניים. לפני כל נשיקה, מי שמגיש מקום בגוף בוחר בקול את העוצמה הרצויה, קלה, בינונית או חזקה. המנשק מנחש מה הוגש. אחרי שלוש נשיקות מגלים.",
      "blind"
    ],
    [
      10,
      "הערב הזה שלך",
      "לתת לשני להתפנק בלי לבקש דבר. כבר ברור לך מה נעים לו. הפעם להפתיע בדרך שבה הפינוק מתחיל. הטלפון יכול לחכות.",
      "lead"
    ]
  ],
  [
    [
      3,
      "רק איתך ככה",
      "מה בא לך לעשות איתי דווקא מפני שאנחנו כבר מכירים כל כך טוב?"
    ],
    [
      7,
      "חזרה לדרך",
      "ליטוף על הגב נעצר לרגע. כשהיד חוזרת היא ממשיכה באותו כיוון או חוזרת על עקבותיה? אחרי הניחוש ממשיכים לכיוון שנעים יותר."
    ],
    [
      12,
      "לפי הקול שלך",
      "ללחוש את השם של מי שלצידך ולחכות רגע. את מה שמתחשק לך להגיד עכשיו אפשר לומר עוד יותר מקרוב."
    ],
    [
      14,
      "קרוב לשפתיים",
      "לבקש מהשני לסמן במבט איפה תתחיל הנשיקה. איך היא תיגמר זו כבר ההפתעה שלך."
    ]
  ],
  [
    [
      1,
      "עד שנישאר לבד",
      "איזה משפט תמים לגמרי אפשר להגיד לך גם ליד כולם, ורק שנינו נדע מה הוא מבטיח להערב?"
    ],
    [
      9,
      "נגיעה שנייה",
      "בעיניים עצומות, כף יד פתוחה. השני מצמיד אליה לרגע חלק מגופו ומתרחק. הפעם היד היא שמתקרבת לגלות במה נגעה."
    ],
    [
      15,
      "זיכרון של נשיקה",
      "המנשק עוצם עיניים ובוחר עוצמה בכל פעם. השני מגיש שלושה מקומות בגוף, אחד בכל פעם. אחרי כל נשיקה מנחשים. בסוף חוזרים למקום שהכי אהבתם.",
      "blind"
    ],
    [
      17,
      "להחליף בתוך החיבוק",
      "להתחיל בחיבוק שאהוב עליך במיוחד. בלי להיפרד, להשאיר לשני את ההובלה עד שהחיבוק נעשה בדיוק כמו שהוא אוהב.",
      "embrace"
    ]
  ],
  [
    [
      2,
      "דווקא הערב",
      "מה אני עושה בדרך כלל בלי לשים לב, שמתחשק לך שאעשה עכשיו בכוונה?"
    ],
    [
      6,
      "שוב קרוב",
      "ללטף את הגב בכף היד ולחזור בקצות האצבעות. האם הדרך חזרה עברה באותן נקודות? הפעם לחזור שוב על הדרך שהכי נעמה."
    ],
    [
      10,
      "כמו שרק אצלנו",
      "יש פינוק קטן שרק אצלכם נראה ככה. להעניק אותו בדרך המוכרת, ואז לתת לו סוף מפתיע משלך.",
      "lead"
    ],
    [
      12,
      "בגובה האוזן",
      "להתקרב לאוזן וללחוש ״אם היינו נשארים ככה עוד שעה…״ את סוף המשפט לתת לשני להשלים."
    ]
  ]
];
 const letters={
  "5": [
    "הרגע שלפני",
    "לפני נשיקה, להתקרב עד שכמעט נפגשים ולחכות עוד נשימה. בפעם הבאה לתת לאותה השהיה קצרה להיות ההזמנה עצמה.",
    "עוד נשימה",
    "אם הרגשתם שהנשיקה מתעכבת לרגע, זה היה בכוונה. הפעם קחו את הזמן יחד."
  ],
  "45": [
    "יש עוד המשך",
    "לבחור משפט שאפשר להגיד רק בשקט. ללחוש עכשיו רק את ההתחלה. בהמשך, כשממש קרובים, לחזור אליה ולהשלים את המשפט.",
    "סוף המשפט",
    "אם נשאר משהו מהלחישה ההיא באוויר, אפשר להשלים אותו עכשיו."
  ],
  "65": [
    "שמרתי לך משהו",
    "לשמור להמשך פינוק אהוב בתוך חיבוק. בחיבוק אחד לתת רק רמז במגע, ובאחר עוד טעימה קטנה. את הפינוק כולו לתת ברגע שירגיש נכון.",
    "מה שחיכה לך",
    "אם הרגשת שהידיים חזרו לאותו מקום, זה היה רמז. עכשיו אפשר להישאר שם יחד."
  ],
  "85": [
    "חצי משאלה",
    "יש משהו שהיית רוצה בשביל שניכם הלילה. לספר בחיוך רק את ההתחלה. כשנדמה שהעניין נשכח, להוסיף פרט אחד שיחזיר את הסקרנות.",
    "בשביל שנינו",
    "מה שנשאר מהמשאלה של תחילת הערב מחכה רק לשניכם."
  ],
  "105": [
    "מקום שמור",
    "לבחור מקום אהוב לנשיקה. להתחיל בנשיקה קצרה, לחזור לשם בהפתעה באמצע הערב, ובפעם הבאה לקחת את הזמן.",
    "לא במקרה",
    "אם הנשיקה חזרה לאותו מקום, הוא נבחר במיוחד בשבילך."
  ]
};
 const level=profile?.level??5;
 const allows=(i,g)=>!profile||gestures[i][1]<=level&&profile.matches.some(m=>m.i===i&&!m.chat&&m.giver===g);
 const used=new Set(), cards=[];
 const shared=profile?.shared;
 // Each route keeps the opening, the massage and the closing intact.
 const routes=[
  [
   [1,2,5,6,4,9,11,8,15,20],
   [2,1,9,5,6,4,11,8,15,20],
   [1,2,5,9,4,11,8,7,15,20],
   [2,1,6,5,4,9,11,8,15,20],
   [4,1,5,7,2,11,8,9,15,20],
   [1,9,2,5,6,11,8,4,15,20],
   [2,4,5,6,1,9,11,8,15,20],
   [4,2,9,1,5,11,8,6,15,20]
  ],
  [
   [1,2,5,6,3,4,9,14,11,8,13,15,18,19,20],
   [2,1,9,4,5,6,14,3,11,8,13,15,18,19,20],
   [1,2,5,4,9,3,6,14,13,11,8,15,18,19,20],
   [2,1,6,5,4,9,14,13,15,3,11,8,18,19,20],
   [4,5,2,9,1,6,11,8,3,14,13,15,18,19,20],
   [1,9,4,5,2,6,13,14,11,8,3,15,18,19,20],
   [2,5,1,6,4,9,14,13,11,8,3,15,18,19,20],
   [4,1,5,6,2,11,8,9,14,3,15,13,18,19,20]
  ],
  [
   [1,2,5,6,3,4,9,14,7,13,11,8,12,16,10,15,17,18,19,20],
   [2,1,9,4,5,7,13,14,6,10,16,3,11,8,15,12,17,18,19,20],
   [1,2,6,5,4,9,14,3,7,16,13,11,8,12,15,10,17,18,19,20],
   [4,5,2,9,1,7,3,14,6,13,16,12,11,8,15,10,17,18,19,20],
   [1,4,9,5,2,7,13,11,8,14,3,6,16,10,15,12,18,17,19,20],
   [2,9,5,1,4,6,14,7,12,11,8,3,16,13,10,15,17,18,19,20],
   [4,1,6,2,5,9,13,7,14,10,3,11,8,16,17,12,15,18,19,20],
   [1,5,4,2,7,3,9,14,11,8,6,13,15,10,16,12,17,18,19,20]
  ],
  [
   [1,2,5,6,3,4,9,14,7,13,10,16,12,9,4,11,8,17,15,13,16,12,18,19,20],
   [2,1,9,4,5,7,13,14,6,3,16,10,9,12,11,8,15,4,13,16,17,12,18,19,20],
   [1,2,6,5,4,9,14,3,7,16,13,11,8,10,12,9,4,15,13,16,12,17,18,19,20],
   [2,1,5,4,9,3,7,14,13,6,11,8,16,10,4,9,12,15,13,16,17,12,18,19,20],
   [4,5,1,9,2,7,3,11,8,14,13,6,12,16,10,4,9,17,15,13,16,12,18,19,20],
   [2,9,5,1,4,6,14,7,12,11,8,3,16,13,10,4,9,15,12,16,13,17,18,19,20],
   [4,1,6,2,5,9,13,7,14,10,3,11,8,16,4,12,9,13,16,12,15,17,18,19,20],
   [1,5,4,2,7,3,9,14,11,8,6,13,15,10,16,12,9,4,13,16,12,17,18,19,20]
  ]
 ];
 const routesForSize=routes[shared?.size??2];
 // Rotate the route bank across cycles as well as changing the order within a route.
 const route=(phase+3*Math.floor(round/8))%routesForSize.length;
 const plan=routesForSize[route].slice();
 // A configured opening blessing takes a conversation slot, never a secret or touch.
 for(let i=0;i<(shared?.spirit||0);i++){
   const at=plan.indexOf(i+1);
   if(at>=0)[plan[i],plan[at]]=[plan[at],plan[i]];
 }
 const trace=plan.indexOf(6),feel=plan.indexOf(9);
 if(trace>=0&&feel>=0&&round>0&&Math.random()<.5)[plan[trace],plan[feel]]=[9,6];
 const faith=['ברכו זה את זו בברכה קטנה לקראת השבוע הקרוב.','על איזה רגע בחיים שבניתם יחד הייתם רוצים להודות הערב לקב״ה?'];
 const chat=profile?.matches.find(m=>m.chat&&gestures[m.i][1]<=level);
 const highlights=new Set([61,2,24,[25,85,125,5,65,105,45,145][phase],26,143,7,13,130,109,32,108,34,117,15,136,18,159]);
 const pool=waveCards.map(([id,need,kind,line,twist])=>{
   const slot=(id-1)%20+1;
   const required=gestureCodes(need);
   const ok=g=>required.every(i=>allows(i,g)&&(!need.includes('+')||allows(i,1-g)));
   const lead=(round+(slot>=8&&slot<=13?1:0))%2;
   const giver=ok(lead)?lead:1-lead;
   if(!ok(giver)||id===15&&level<5)return null;
   const favorite=profile?.matches.some(m=>m.favorite&&m.giver===giver&&required.includes(m.i));
   const last=history[id]??-1;
   const priority=last<0?-2:last<Math.floor(round/8)*8? -1+(last%8)*.08:last;
   const score=priority+(highlights.has(id)&&last<0?0:Math.random()*(favorite ? .65 : 1));
   return {id,slot,kind,line,required,action:required[0],giver,fixed:!ok(1-giver),black:slot===20,massage:slot===11,
     sense:({6:'trace',9:'feel',11:'place',15:'kiss',7:'memory'})[slot],
     private:[5,11,16].includes(slot),hugQuestion:slot===8,twist,score};
 }).filter(Boolean).sort((a,b)=>a.score-b.score);
 let ending;
 let nextTurn=round%2;
 for(const [index,slot] of plan.entries()){
   if(index<(shared?.spirit||0)){cards.push({kind:'מכל הלב',line:faith[(round+index)%2],turn:null});continue}
   if(slot===4&&chat&&index===plan.indexOf(4)){
     cards.push({kind:'לשיחה בלבד',line:'מה מסקרן אתכם ברעיון ״'+gestures[chat.i][0]+'״? הערב רק מדברים עליו.',turn:null});continue;
   }
   if(slot===20){
     cards.push(ending?{...ending,turn:null}:{kind:'מכאן רק שנינו',line:'הטלפון בצד. אין עוד קלף, ויש לכם את כל הזמן להישאר יחד.',black:true,turn:null});
     break;
   }
   const previous=cards.at(-1);
   const available=c=>!used.has(c.id)&&(previous?.massage||![8,108,128].includes(c.id));
   let card=pool.find(c=>c.slot===slot&&available(c));
   // Prefer a different area for the unhurried touch near the end. Never
   // promote a card already played over a fresh card to achieve this.
   if(card&&[10,11,18].includes(slot)){
     const areas=cards.filter(c=>c.massage||c.addedGesture!=null).flatMap(c=>c.massage?c.required:[c.addedGesture]);
     const fresh=history[card.id]===undefined;
     const cycle=8*Math.floor(round/8);
     card=pool.find(c=>{
       if(c.slot!==slot||!available(c)||fresh&&history[c.id]!==undefined||history[card.id]<cycle&&history[c.id]>=cycle)return false;
       if(slot===11)return !c.required.some(zone=>areas.includes(zone));
       const zone=closeMoments[c.id][0];
       return !areas.includes(zone)&&allows(zone,c.fixed?c.giver:nextTurn);
     })||card;
   }

   if(!card&&slot>=14){
     // With a narrow match, alternate a gesture and a few words instead
     // of filling every unavailable kiss with another identical embrace.
     const lastAction=previous?.action;
     const close=[19,14,18,17,8,6,4];
     const options=close.flatMap(s=>pool.filter(c=>c.slot===s&&available(c)));
     card=options.find(c=>c.action!==lastAction)||options[0];
   }
   if(!card){
     // Replacements stay within this part of the game, even with narrow preferences.
     const backup=slot>=9&&slot<=13?[10,13]:
       slot===8?[17,18,4,3,2,1]:
       slot>=14?[3,2,1]:[6,7,3,2,1,4];
     for(const alternative of backup){
       card=pool.find(c=>c.slot===alternative&&available(c));
       if(card)break;
     }
   }
   if(!card)throw Error('No compatible card');
   if(card.slot===5){
     const giver=card.fixed?card.giver:round%2;
     cards.push({...card,giver,turn:null,thread:true});
     const last=pool.find(c=>c.id===card.id+15);
     if(last)ending={...last,giver};
   }else{
     const followsMassage=card.slot===8&&previous?.massage;
     const preferred=followsMassage?previous.turn:nextTurn;
     const giver=card.fixed?card.giver:preferred;
     // Use the first invitation only, away from the later embrace. Preserve the scheduled lead.
     if(slot===4&&card.slot===4&&index===plan.indexOf(4)&&plan.indexOf(8)-index>=4&&allows(0,giver)){
       const [kind,line]=hugInvitations[card.id];
       card={...card,kind,line,hugQuestion:true,required:[...card.required,0],fixed:card.fixed||!allows(0,1-giver)};
     }
     const variant=closeMoments[card.id];
     if(variant&&allows(variant[0],giver)){
       const [addedGesture,kind,line]=variant;
       card={...card,kind,line,addedGesture,required:[...new Set([...card.required,addedGesture])],
         fixed:card.fixed||!allows(addedGesture,1-giver)};
     }
     cards.push({...card,giver,turn:giver,continuesTurn:!!followsMassage&&giver===previous.turn});
     nextTurn=1-giver;
   }
   used.add(card.id);
 }
 // Give each partner a surprise when both can lead the recurring gesture.
 const opening=cards.find(c=>c.thread),surprise=cards.find(c=>c.slot===16);
 if(opening&&surprise&&!opening.fixed&&opening.giver===surprise.giver){
   opening.giver=1-opening.giver;
   if(cards.at(-1)?.id===opening.id+15)cards.at(-1).giver=opening.giver;
 }
 // The opening and its reply are one draw. If the envelope is skipped, no reply is shown.
 const finish=cards.at(-1),letter=opening&&letters[opening.id];
 if(letter&&finish?.id===opening.id+15){
   [opening.kind,opening.line,finish.kind,finish.line]=letter;
   opening.editionKey='letter'+opening.id;
 }
 for(const [slot,kind,line,mode] of twists[phase]){
   const c=cards.find(x=>x.slot===slot);
   if(!c||c.private||c.black)continue;
   if(mode==='blind'&&level<5)continue;
   if(mode==='embrace'&&c.addedGesture!==0)continue;
   if(slot===7&&c.id===107)continue;
   if(mode==='lead'&&c.addedGesture==null)continue;
   if(slot===14&&c.id===74)continue;
   c.kind=kind;c.line=line;c.editionKey='detail'+phase+'-'+slot;
   if(mode==='blind')c.blind=true;
   if(mode==='lead')c.freeLead=true;
 }
 tuneWave(cards,round,store,allows);
 // A shared ending takes one glance. Keep both original ids in the deck.
 if(cards.at(-2)?.slot===19&&cards.at(-1).black)cards.at(-2).finale=true;
 return {lines:cards.map(c=>c.line),meta:cards.map(({line,score,...m})=>m)};
}

function drawRound(base){
 const old=base.extra;
 const giver=old?.giver??base.giver;
 const lead=base.fixed?giver:1-giver;
 const palm=base.sense==='feel'||base.id===107;
 const target=palm?'בכף היד':'על הגב';
 const choices=[];
 function add(key,kind,hint,answers,write,reader=lead){
   choices.push({key,kind,hint,answers,write,reader});
 }
 if(base.sense==='place'){
   const zone=({11:'בגב התחתון',31:'בגב התחתון',51:'בגב התחתון',71:'בקרקפת',91:'בקדמת הכתף',111:'בחלק העליון של החזה',131:'בכתף',151:'בבטן'})[base.id];
   add('start','נקודת ההתחלה','שתי נגיעות מקדימות. מאיזו מהן יתחיל העיסוי?',['מהראשונה','מהשנייה'],
     a=>'לגעת בשתי נקודות קרובות '+zone+', אחת אחרי השנייה. לחכות לניחוש ואז להתחיל את העיסוי '+a+'.');
   add('direction','לאן הפעם?','כף היד נחה לרגע. לאן ימשיך העיסוי, למעלה או למטה?',['למעלה','למטה'],
     a=>'להניח יד '+zone+' ולחכות לניחוש. להתחיל את העיסוי בתנועה קטנה '+a+' ולהמשיך באותו אזור.');
   add('circle','המעגל הבא','העיסוי מתחיל במעגל. האם במעגל הבא הכיוון יתהפך?',['אותו כיוון','כיוון הפוך'],
     a=>'לעסות במעגל קטן '+zone+'. לחכות לניחוש ואז להמשיך במעגל נוסף ב'+a+'.');
 }else if(base.sense==='trace'){
   add('bend','פנייה קטנה','ליטוף אחד על הגב. לאיזה צד הוא פנה בדרך?',['ימינה','שמאלה'],
     a=>'ללטף כלפי מעלה במרכז הגב ולפנות '+a+' מנקודת המבט של מי שמקבל את הליטוף. אחרי הניחוש לחזור באותה דרך.');
   add('pause','רגע של שקט','שלושה ליטופים על הגב. באיזה מהם היד נעצרה לרגע?',['בראשון','בשני','בשלישי'],
     a=>'לתת שלושה ליטופים באותו קצב. רק '+a+' לעצור לרגע בלי להרים את היד. אחרי הניחוש לחזור לנקודת העצירה.');
   add('cross','שני שבילים','שני ליטופים על הגב. האם הם הצטלבו?',['מצטלבים','מקבילים'],
     a=>(a==='מצטלבים'?'לצייר באצבע שני קווים אלכסוניים שחוצים זה את זה כמו האות X.':'לצייר באצבע שני קווים אלכסוניים זה לצד זה, בלי שייפגשו.')+' אחרי הניחוש לחזור על שניהם לאט.');
 }else if(base.sense==='memory'||palm){
   add('missing','מה חסר?','שלוש נגיעות '+target+', ואז רק שתיים. איזו נגיעה נעלמה?',['הראשונה','השנייה','השלישית'],
     a=>'לגעת בשלוש נקודות שונות '+target+'. לחזור על הרצף בלי הנגיעה '+a+'. אחרי הניחוש להחזיר אותה בליטוף.');
   add('rhythm','פעימה כפולה','שלוש נקודות '+target+'. איפה הורגשה נגיעה כפולה?',['בראשונה','בשנייה','בשלישית'],
     a=>'לבחור שלוש נקודות '+target+' ולגעת בהן בזו אחר זו. רק '+a+' לגעת פעמיים ברצף. אחרי הניחוש, לחזור אליה.');
   add('shape','בקו אחד','איזו צורה מסתתרת בליטוף '+target+'?',['עיגול','לב','משולש','גל'],
     a=>'לצייר באצבע '+a+' '+target+', לאט ובלי להרים את האצבע. אם צריך רמז, לחזור על הציור בגדול.');
   if(palm) add('hand','מגע מוכר','שתי נגיעות בכף היד הפתוחה. אותו חלק בגוף בשתיהן?',['אותו מקום','שני מקומות שונים'],
     a=>(a==='אותו מקום'?'להצמיד לכף היד את אותו חלק מגופך פעמיים. בפעם השנייה לשנות מעט את הזווית.':'להצמיד לכף היד שני חלקים שונים מגופך, אחד בכל פעם, באותו קצב.')+' אחרי הניחוש מגלים במה נגעה היד.');
   else add('reverse','שוב מהתחלה?','שלוש נגיעות על הגב, פעמיים. האם הסדר השתנה?',['אותו סדר','סדר הפוך'],
     a=>'לגעת בשלוש נקודות על הגב. בפעם השנייה לחזור עליהן ב'+a+'. אחרי הניחוש לחבר את שלושתן בליטוף אחד.');
 }else if(base.id===15){
   // In this game the person offering the three places reads the secret.
   add('bluff','שלוש נשיקות','בכל נשיקה לבחור עוצמה ולנחש מה הוגש. איזה מקום חזר פעמיים?',['הראשונה והשנייה','השנייה והשלישית','הראשונה והשלישית'],
     a=>'לבחור שני מקומות בגופך ולהגיש שלוש פעמים לנשיקה. להגיש את אותו המקום לנשיקות '+a+'. לשמור את התשובה עד הניחוש השלישי.',1-lead);
   add('linger','מה השתנה?','שלוש נשיקות בעוצמה לבחירתך. האם המקום האחרון מוכר?',['חזרה לראשון','חזרה לשני','מקום חדש'],
     a=>'להגיש שני מקומות שונים בגופך לנשיקה. בפעם השלישית '+({'חזרה לראשון':'לחזור לראשון','חזרה לשני':'לחזור לשני','מקום חדש':'להפתיע במקום חדש'})[a]+'. רק עכשיו לגלות את התשובה.',1-lead);
 }else if(base.sense==='kiss'){
   add('almost','כמעט','פעמיים מתקרבים, ורק פעם אחת מתנשקים. מתי זה יקרה?',['בפעם הראשונה','בפעם השנייה'],
     a=>'להתקרב פעמיים. רק '+a+' להשלים את הנשיקה. בפעם האחרת להישאר לרגע קרוב, כמעט עד השפתיים.');
   add('smile','חיוך נסתר','בשלוש נשיקות קצרות מסתתר חיוך אחד. באיזו מהן?',['בראשונה','בשנייה','בשלישית'],
     a=>'לתת שלוש נשיקות קצרות. לחייך רק '+a+'. אם החיוך היה חמקמק מדי, להחזיר אותו בנשיקה ארוכה.');
   add('echo','לאותו מקום?','שתי נשיקות, ואז עוד אחת. לאיזה מקום חזרה השלישית?',['לראשון','לשני'],
     a=>'לתת שתי נשיקות בשני מקומות שונים. בשלישית לחזור '+a+'. אחרי הניחוש, לתת עוד אחת בדיוק שם.');
 }
 const pick=items=>items[Math.floor(Math.random()*items.length)];
 const initial={26:'pause',27:'missing',107:'shape',147:'reverse',75:'almost',115:'smile',109:'hand'}[base.id];
 const game=pick(choices.filter(c=>c.key!==(old?.key||initial)));
 const answer=pick(game.answers);
 return {key:game.key,kind:game.kind,hint:game.hint,answer,line:game.write(answer),reader:game.reader,giver:lead,number:(old?.number||1)+1};
}

return {waveCards,levels,defaultLevel,gestures,gestureCodes,eveningCards,rememberWave,waveTaste,tuneWave,drawRound};
};
