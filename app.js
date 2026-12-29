// Dansk C1 – everything the app does.
// Based on Grace's "Pink blocks" prototype.
// STEP 1: all lessons below are SAMPLE content written by hand.
// In the next steps, the AI (Gemini) will replace them with fresh lessons every day.
// Progress is saved on this device only ("localStorage" = a small memory inside the browser).
{

// ---------- 1. Icons (small drawings used on buttons and tiles) ----------
const I={
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
gram:'<path d="M4 19 9 5l5 14M6 14h6"/><path d="M16 9h4M16 14h4M16 19h4"/>',
pen:'<path d="M15 4l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/>',
talk:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
play:'<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
read:'<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
tick:'<path d="M5 12l5 5L19 7"/>',
reset:'<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>'};
const svg=(k,s=22,w=2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

// ---------- 2. The 6 skills of the day (id, Danish name, English name, minutes, icon, tile colour) ----------
// "soon:1" means the skill is not built yet (striped tile).
const S=[
{id:'ord',da:'Ordforråd',en:'Vocabulary',m:10,i:'book',c:'c4 w'},
{id:'lyt',da:'Lytning',en:'Listening',m:10,i:'head',c:'c1'},
{id:'gram',da:'Grammatik',en:'Grammar',m:10,i:'gram',c:'c2'},
{id:'laes',da:'Læsning',en:'Reading',m:10,i:'read',c:'c2 w'},
{id:'skriv',da:'Skrivning',en:'Writing',m:15,i:'pen',c:'c3'},
{id:'tale',da:'Tale',en:'Speaking',m:15,i:'talk',c:'c1'}];

// ---------- 3. Sample lessons ----------
// Flashcards: [word, word class, English, Danish example, English example]
const V=[
['forudsætning','navneord · en, -er','prerequisite, condition','Gode danskkundskaber er en forudsætning for jobbet.','Good Danish is a prerequisite for the job.'],
['at fremhæve','udsagnsord','to highlight, to stress','Ministeren fremhævede behovet for flere lærere.','The minister stressed the need for more teachers.'],
['omfattende','tillægsord','extensive, comprehensive','Rapporten er mere omfattende end forventet.','The report is more extensive than expected.'],
['uundgåelig','tillægsord','inevitable','En vis forsinkelse var uundgåelig.','Some delay was inevitable.'],
['at tilgodese','udsagnsord','to cater for, to take into account','Planen tilgodeser både børn og ældre.','The plan caters for both children and the elderly.'],
['vedvarende','tillægsord','persistent, lasting','Der er en vedvarende mangel på boliger.','There is a persistent housing shortage.'],
['at efterleve','udsagnsord','to comply with','Alle virksomheder skal efterleve de nye regler.','All companies must comply with the new rules.'],
['tilbøjelig til','tillægsord','inclined to, prone to','Hun er tilbøjelig til at overtænke tingene.','She is prone to overthinking things.']];
// Listening text (read aloud by the phone's Danish voice)
const TXT='Flere danske kommuner overvejer nu at indføre en firedages arbejdsuge for deres ansatte. Tilhængerne fremhæver, at medarbejderne bliver mere motiverede og sjældnere er sygemeldte. Kritikerne mener derimod, at det bliver svært at opretholde servicen for borgerne, især i ældreplejen. I en af kommunerne, som har afprøvet ordningen i to år, har man oplevet færre sygedage, men også et øget pres på enkelte afdelinger. Et endeligt resultat ventes først at foreligge næste år.';
// Listening questions: [Danish question, English question, answers, number of the right answer (from 0)]
const LQ=[
['Hvad overvejer kommunerne?','What are the municipalities considering?',['At hæve lønnen','At indføre en firedages arbejdsuge','At lukke ældreplejen'],1],
['Hvad bekymrer kritikerne sig om?','What worries the critics?',['At de ansatte bliver syge','At ordningen bliver for dyr','At servicen for borgerne bliver ringere'],2],
['Hvornår kommer det endelige resultat?','When will the final result come?',['Næste år','Om to år','Det er allerede kommet'],0]];
// Grammar quiz: [two sentences, number of the correct one, explanation]
// Reading sample (used without the AI): a text with gaps [1]…[12] and a word bank with 3 wrong forms.
const RQ={title:'Et nyt CRM-system',kind:'business',
text:'Sidste år [1] vores marketingteam at skifte til et nyt CRM-system. Det var en [2] beslutning, fordi mange kunder klagede over, at de fik for [3] e-mails. Projektet blev [4] af vores nye projektleder, som [5] en klar plan med faste deadlines. [6] første måned var travl, men efter skiftet kan vi [7] vores kampagner langt mere præcist. Åbningsraten er [8] med 30 procent, og kunderne [9] os nu mere [10] feedback. Vi har også fået et [11] overblik over salget. Næste skridt bliver at [12] kollegerne i salgsafdelingen.',
gaps:[['besluttede','verbum','Past tense (datid) of "at beslutte": something that happened last year.'],['klog','adjektiv','"beslutning" is an en-word, singular and indefinite: no ending.'],['mange','pronomen','"e-mails" can be counted, so "mange" (not "meget").'],['ledet','verbum','Passive with "blive": blev + past participle (ledet).'],['lavede','verbum','Past tense of "at lave", like the rest of the story.'],['Den','pronomen','"måned" is an en-word: den første måned.'],['målrette','verbum','After a modal verb (kan) the verb stays in the infinitive.'],['steget','verbum','"at stige" is a strong verb: steg, er steget.'],['giver','verbum','Present tense: it happens now (nu).'],['positiv','adjektiv','"feedback" is an en-word, so the adjective gets no -t.'],['bedre','adjektiv','Comparative of "god" is irregular: god, bedre, bedst.'],['inddrage','verbum','After "at" the verb is in the infinitive.']].map(g=>({answer:g[0],wordclass:g[1],explanation_en:g[2]})),
bank:['mange','positivt','ledet','bedre','Den','stiget','besluttede','giver','meget','klog','inddrage','målrette','steget','lavede','positiv','Det']};
const GQ=[
[['Hun sagde, at hun ikke havde tid.','Hun sagde, at hun havde ikke tid.'],0,'I en ledsætning står “ikke” før verbet: at hun ikke havde. In a subordinate clause, “ikke” goes before the verb.'],
[['Jeg ved, hvorfor han kommer aldrig til tiden.','Jeg ved, hvorfor han aldrig kommer til tiden.'],1,'“aldrig” er et sætningsadverbium, ligesom “ikke”: det står før verbet i ledsætningen. “aldrig” works exactly like “ikke”.'],
[['Hvis du også har lyst, kan du komme med.','Hvis du har også lyst, kan du komme med.'],0,'“også” følger samme regel: hvis du også har. Same rule for “også” (also).'],
[['Selvom det regner altid, cykler vi.','Selvom det altid regner, cykler vi.'],1,'Efter “selvom” kommer en ledsætning, så “altid” står før verbet. “Selvom” starts a subordinate clause.'],
[['I dag har jeg ikke tid.','I dag jeg har ikke tid.'],0,'Pas på: i en hovedsætning står verbet på plads 2, og “ikke” kommer efter verbet. In a main clause the verb comes second and “ikke” follows it.']];
// Useful phrases for speaking
const PH=['Jeg vil argumentere for, at …','På den ene side … på den anden side …','Det taler for, at …','Man kan indvende, at …','Alt i alt mener jeg, at …'];
// Writing topics (work and daily life). One per day; "Andet emne" shows the next one.
const TOPICS=[
['Bør det være en ret at arbejde hjemmefra?','Should working from home be a right?'],
['Hvordan kan man skabe et godt arbejdsmiljø?','How can you create a good work environment?'],
['Er det svært at blive en del af det danske fællesskab?','Is it hard to become part of the Danish community?'],
['Skal man kunne tale dansk for at arbejde i Danmark?','Should you have to speak Danish to work in Denmark?'],
['Fordele og ulemper ved en firedages arbejdsuge','Pros and cons of a four-day working week'],
['Hvordan påvirker sociale medier vores hverdag?','How do social media affect our daily life?'],
['Bør cyklen have førsteret i byen frem for bilen?','Should bikes come before cars in the city?'],
['Hvad gør en god leder?','What makes a good manager?'],
['Skal kunstig intelligens bruges mere på arbejdspladsen?','Should AI be used more at work?'],
['Den danske work-life balance: myte eller virkelighed?','Danish work-life balance: myth or reality?'],
['Hvordan bør man håndtere stress på jobbet?','How should stress at work be handled?'],
['Er det vigtigt at fejre højtider på arbejdspladsen?','Is it important to celebrate holidays at work?'],
['Bør offentlig transport være gratis?','Should public transport be free?'],
['Hvordan lærer voksne bedst et nyt sprog?','How do adults best learn a new language?']];
const dayNumber=()=>Math.floor(Date.now()/864e5);

// ---------- 4. Saved progress (what you finished today + your saved words) ----------
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
let st={day:today(),done:{},saved:[0,3,5]};
try{const s=JSON.parse(localStorage.getItem('dc1app')||'null');if(s)st=Object.assign(st,s)}catch(e){}
if(st.day!==today()){st.day=today();st.done={}}   // new day: start again with all minutes
// "Mine ord": saved words are kept as {w: word, cls: word class, en: English}
if(!st.hist)st.hist={};   // minutes per day, e.g. {'2026-12-15': 45}
if(!st.tot)st.tot={};     // minutes per skill, e.g. {ord: 120}
if(!st.mine)st.mine=(st.saved||[]).map(j=>V[j]&&{w:V[j][0],cls:V[j][1],en:V[j][2]}).filter(Boolean);
const save=()=>{try{localStorage.setItem('dc1app',JSON.stringify(st))}catch(e){}};
const DAY=S.reduce((a,s)=>a+s.m,0);   // minutes in a full day (all sections)
const mins=()=>S.reduce((a,s)=>a+(st.done[s.id]?s.m:0),0);   // minutes done today
const nextS=()=>S.find(s=>!s.soon&&!st.done[s.id]);          // next skill to do
let ui={};   // temporary state of the screen you are on (current card, answers…)

// ---------- 4b. Connection to the AI backend (step 2) ----------
// The backend link and access code are saved on THIS device only (not in the public code),
// so nobody reading the code on GitHub can use your AI quota.
let cfg={url:'',code:''};
try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem('dc1cfg')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('dc1cfg',JSON.stringify(cfg))}catch(e){}};
// Sends one request to the backend and returns its answer, e.g. {ok:true, text:'…'}.
// No "Content-Type" header on purpose: that keeps it a "simple request" that Apps Script accepts.
async function callAI(action,data){
 if(!cfg.url)return{ok:false,message:'Add your backend link first · Tilføj først dit backend-link'};
 try{
  // Stop waiting after 60 seconds, so a busy Google never leaves you on a loading screen.
  const ctl=window.AbortController?new AbortController():null,tmo=setTimeout(()=>ctl&&ctl.abort(),60000);
  const r=await fetch(cfg.url,{method:'POST',body:JSON.stringify(Object.assign({action:action,code:cfg.code},data||{})),signal:ctl?ctl.signal:undefined});
  clearTimeout(tmo);
  const txt=await r.text();
  try{return JSON.parse(txt)}catch(e){   // the backend sent an error page instead of an answer
   const m=txt.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,160);
   return{ok:false,message:'The backend had a problem (Apps Script error '+r.status+'): '+m}}
 }catch(err){
  if(err&&err.name==='AbortError')return{ok:false,message:'The AI took more than 60 seconds. Google is probably busy: try again in a minute. · AI\'en svarede ikke.'};
  return{ok:false,message:'Could not reach the backend. Check the link and your internet. · Ingen forbindelse.'}}
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));   // show text safely

// Read Danish text aloud with the phone's Danish voice. rate: 1 = normal, 0.75 = slow.
// iPhone fixes: voices load late, cancel() right before speak() can make Safari silent,
// and long texts can stop early, so we read the text sentence by sentence.
let daVoice=null;
function findVoice(){try{const da=speechSynthesis.getVoices().filter(v=>/^da/i.test(v.lang));daVoice=da.find(v=>/premium|enhanced|forbedret|neural|natural/i.test(v.name))||da[0]||daVoice}catch(e){}}
try{findVoice();speechSynthesis.addEventListener('voiceschanged',findVoice)}catch(e){}
let speakId=0;
function speak(text,rate,onend,onfail){
 try{findVoice();const id=++speakId;
  if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel();
  const parts=String(text).match(/[^.!?]+[.!?]*\s*/g)||[String(text)];
  let started=false;
  parts.forEach((p,k)=>{const u=new SpeechSynthesisUtterance(p.trim());u.lang='da-DK';u.rate=rate||.95;if(daVoice)u.voice=daVoice;
   u.onstart=()=>{started=true};
   if(k===parts.length-1)u.onend=()=>{if(id===speakId&&onend)onend()};
   speechSynthesis.speak(u)});
  speechSynthesis.resume();
  setTimeout(()=>{if(id===speakId&&!started&&!speechSynthesis.speaking&&onfail)onfail()},2500);
  return true}catch(e){return false}
}
// ---------- Natural AI voice (Gemini) ----------
// The backend turns text into real speech. iPhones only play sound started by a tap,
// so the first tap "unlocks" one audio player that we reuse for every AI voice.
const player=new Audio();let audioUnlocked=false;
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
function unlockAudio(){if(audioUnlocked)return;audioUnlocked=true;try{player.src=SILENT;const p=player.play();if(p)p.catch(()=>{})}catch(e){}}
const aiVoiceOn=()=>!!cfg.url&&cfg.voice!=='phone';
// Gemini sends raw sound ("PCM"); we add a small WAV header so the phone can play it.
function audioURL(b64,mime){
 const bin=atob(b64),n=bin.length,bytes=new Uint8Array(n);for(let i=0;i<n;i++)bytes[i]=bin.charCodeAt(i);
 if(/wav|mpeg|mp3|ogg|aac/i.test(mime||''))return URL.createObjectURL(new Blob([bytes],{type:mime}));
 const rate=+((mime||'').match(/rate=(\d+)/)||[0,24000])[1],h=new DataView(new ArrayBuffer(44));
 const w=(o,t)=>{for(let i=0;i<4;i++)h.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');h.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);
 h.setUint32(24,rate,true);h.setUint32(28,rate*2,true);h.setUint16(32,2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,n,true);
 return URL.createObjectURL(new Blob([h.buffer,bytes],{type:'audio/wav'}));
}
function playURL(url,rate,onend){
 try{speechSynthesis.cancel()}catch(e){}
 player.onended=()=>{if(onend)onend()};player.src=url;player.playbackRate=rate||1;
 const p=player.play();return p?p:Promise.resolve();
}
const voiceCache={};
// Say a Danish text with the AI voice (or the phone voice as backup). who = which voice (role).
async function sayText(text,who,onend,rate){
 unlockAudio();
 if(aiVoiceOn()){
  let url=voiceCache[text];
  if(!url){const r=await callAI('voice',{text:text,voice:who||'feedback'});if(r.ok&&r.audio)url=voiceCache[text]=audioURL(r.audio,r.mime)}
  if(url){try{await playURL(url,rate,onend);return true}catch(e){}}
 }
 speak(text,rate||.95,onend,onend);return false;
}

// Speech-to-text ("speech recognition"): the phone listens and writes what you say in a text box.
// If the phone doesn't support it, you can use the 🎤 key of the iPhone keyboard instead.
let rec=null;
function startListening(boxId,onstop){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR)return false;
 rec=new SR();rec.lang='da-DK';rec.continuous=true;rec.interimResults=false;
 rec.onresult=e=>{const box=document.getElementById(boxId);let add='';
  for(let k=e.resultIndex;k<e.results.length;k++)if(e.results[k].isFinal)add+=e.results[k][0].transcript+' ';
  if(box&&add){box.value=(box.value+' '+add).trim();box.dispatchEvent(new Event('input',{bubbles:true}))}};
 rec.onend=()=>{rec=null;if(onstop)onstop()};
 try{rec.start();return true}catch(e){rec=null;return false}
}
// Hands-free: listen once, and send by itself after you stop talking for 1.8 seconds.
let hrec=null;
function listenOnce(onText,onNothing,onLive){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return false;
 const r=new SR();hrec=r;r.lang='da-DK';r.continuous=!/iPhone|iPad|iPod/.test(navigator.userAgent);r.interimResults=true;   // iPhone: one sentence at a time works better
 let text='',timer=null,done=false;
 const guard=setTimeout(()=>{if(!text)finish()},9000);   // nothing heard after 9 s: stop and show the "Tap and talk" button
 const finish=()=>{if(done)return;done=true;clearTimeout(timer);clearTimeout(guard);try{r.stop()}catch(e){}if(hrec===r)hrec=null;if(r.cancelled)return;text.trim()?onText(text.trim()):onNothing()};
 r.onresult=e=>{text=Array.from(e.results).map(x=>x[0].transcript).join(' ').replace(/\s+/g,' ');if(onLive)onLive(text);clearTimeout(timer);timer=setTimeout(finish,1500)};
 r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')r.blocked=true};
 r.onend=finish;
 try{r.start();return true}catch(e){hrec=null;return false}
}
function stopHF(){if(hrec){hrec.cancelled=true;try{hrec.stop()}catch(e){}hrec=null}}
function stopListening(){if(rec){try{rec.stop()}catch(e){}}}
const words=t=>String(t||'').trim()?String(t).trim().split(/\s+/).length:0;
// Shows a list of corrections (used by writing and speaking)
const mistakesHTML=ms=>ms.map((m,k)=>`<div class="panel"><p class="kick">${k+1} · ${esc(m.type)}</p><p style="margin-top:6px" lang="da"><s style="color:var(--no)">${esc(m.original)}</s> → <b style="color:var(--ok)">${esc(m.correction)}</b></p><p class="en" style="margin-top:6px">${esc(m.explanation_en)}</p>${m.rule_da?`<p style="margin-top:4px;font-size:14px" lang="da">📌 ${esc(m.rule_da)}</p>`:''}</div>`).join('');
const errBox=msg=>`<div class="expl" role="status" style="background:var(--nobg);color:var(--no)"><b>❌</b> ${esc(msg)}</div>`;
const loadingBox=(icon,title,sub)=>`<div class="panel" style="text-align:center;display:grid;gap:12px;justify-items:center;padding:32px 20px"><span class="check" style="width:96px;height:96px;border-radius:32px">${svg(icon,40)}</span><h2 style="font-size:24px">${title}</h2><p class="en" style="color:inherit">${sub}</p></div>`;
// Role-play conversations (same list as in the backend)
const SCEN=[
['interview','💼 Jobsamtale','Job interview for a marketing & CRM role'],
['client','🤝 Kundemøde','Client meeting about a delayed campaign'],
['manager','📋 1:1 med din leder','1:1 with your new manager'],
['colleague','☕ Kaffepause','Small talk with a colleague']];

// ---------- 5. Small building blocks reused on several screens ----------
const app=document.getElementById('app'),nav=document.getElementById('nav');
const head=(s,sub)=>`<div class="shead"><button class="back" data-a="home" aria-label="Tilbage · Back">${svg('back')}</button><h1>${s.da}<span>${s.en} · ${s.m} min${sub?' · '+sub:''}</span></h1></div>`;
const dots=(n,k)=>`<div class="dots" aria-hidden="true">${Array.from({length:n},(_,j)=>`<i class="${j<k?'on':''}"></i>`).join('')}</div>`;
const ctaBtn=(t,sub,a,dis)=>`<button class="cta" data-a="${a}" ${dis?'disabled':''}><span>${t}<small>${sub}</small></span><i>${svg('play',18)}</i></button>`;

// ---------- 6. The screens. Each function returns the HTML of one screen. ----------
const V_={

// Home ("I dag" = today)
home(){
 const m=mins(),n=nextS();
 return`<div class="top"><span>Dansk C1</span><span class="pill">🔥 ${streak()} ${streak()===1?'dag':'dage'}</span></div>
 <section class="big" aria-live="polite"><b>${DAY-m}</b><p>${m===0?'minutter i dag<span>minutes to go today</span>':n?'minutter tilbage<span>minutes left today</span>':'minutter tilbage<span>All done today 🎉</span>'}</p></section>
 <div class="bar" aria-hidden="true">${S.map(s=>`<i style="width:${st.done[s.id]?s.m/DAY*100:0}%"></i>`).join('')}</div>
 ${n?ctaBtn(`${m?'Fortsæt':'Start'} ${n.da}`,`${n.en} · ${n.m} min`,'go:'+n.id):ctaBtn('Godt gået!','All done today · see your progress','go:stats')}
 <section class="grid" aria-label="Dagens plan · Today's plan">${S.map(s=>`<button class="tile ${s.c} ${st.done[s.id]?'done':''}" data-a="go:${s.id}">
  <span class="min">${st.done[s.id]?'✓ ':''}${s.m} min</span><span class="ic">${svg(s.i)}</span>
  <span>${s.soon?'<span class="tag">Trin 3 · Step 3</span>':n&&n.id===s.id?'<span class="tag">Næste · Next</span>':''}<h2>${s.da}</h2><span class="en">${s.en}</span></span></button>`).join('')}</section>
 <p class="note">${cfg.url?'Fresh AI lessons every day ✨':'Sample lessons: connect the AI in Fremskridt → AI-forbindelse.'}</p>`},

// Vocabulary: today's flashcards from your Google Sheet (step 4).
// "Again" puts the card at the back, "Know it" removes it. Each answer is saved in the Sheet
// (spaced repetition: known cards come back later, hard cards come back tomorrow).
ord(){
 const s=S.find(v=>v.id==='ord');
 if(!ui.q){
  if(cfg.url&&!ui.sample){
   if(ui.err)return`${head(s)}<div class="expl" role="status" style="background:var(--nobg);color:var(--no)"><b>❌</b> ${esc(ui.err)}</div>
    ${ctaBtn('Prøv igen','Try again','deckretry')}<button class="ghost" data-a="decksample">Brug eksempelord · Use sample words</button>`;
   if(!ui.loading){ui.loading=1;callAI('deck',ui.more?{more:true}:{}).then(r=>{ui.loading=0;
    if(r.ok){ui.cards=r.cards;ui.note=r.note;ui.q=r.cards.map((_,j)=>j);ui.k=0;ui.f=0;ui.n=r.cards.length}else ui.err=r.message;
    if(location.hash==='#ord')render()})}
   return`${head(s)}<div class="panel" style="text-align:center;display:grid;gap:12px;justify-items:center;padding:32px 20px"><span class="check" style="width:96px;height:96px;border-radius:32px">${svg('book',40)}</span><h2 style="font-size:24px">${ui.more?'Laver 8 nye ord…':'Henter dagens ord…'}</h2><p class="en" style="color:inherit">${ui.more?'The AI is writing 8 extra words for you: 10–30 seconds.':'Getting today\'s cards. The first time each day, the AI writes your new words: this takes 10–30 seconds.'}</p></div>`;
  }
  ui.cards=V.map(v=>({w:v[0],cls:v[1],en:v[2],exda:v[3],exen:v[4],topic:'sample'}));ui.q=ui.cards.map((_,j)=>j);ui.k=0;ui.f=0;ui.n=ui.cards.length;
 }
 if(!ui.n)return`${head(s)}<div class="panel" style="text-align:center"><h2 style="font-size:24px">Ingen kort i dag</h2><p class="en" style="color:inherit;margin-top:8px">No cards to review today. ${esc(ui.note||'')}</p></div>${cfg.url?ctaBtn('8 nye ord','Get 8 extra words','more:ord'):''}${ctaBtn('Tilbage til i dag','Back to today','home')}`;
 if(!ui.q.length)return finish(s,`${ui.n} kort`);
 const c=ui.cards[ui.q[0]],sv=st.mine.some(m=>m.w===c.w);
 const tag={business:'💼 Erhverv · Business',daily:'🏠 Hverdag · Daily',writing:'✍️ Fra din tekst · From your text',listening:'🎧 Fra lytning · From listening'}[c.topic]||'';
 return`${head(s,`${ui.k} af ${ui.n} lært`)}${dots(ui.n,ui.k)}
 ${ui.note?`<p class="note">${esc(ui.note)}</p>`:''}
 <button class="card ${ui.f?'flip':''}" data-a="flip" aria-label="Vend kortet · Flip card"><div class="inner">
  <div class="face front"><span class="cls">${tag?esc(tag)+' · ':''}${esc(c.cls)}</span><span class="w" lang="da">${esc(c.w)}</span><span class="hint">Tryk for at vende · Tap to flip</span></div>
  <div class="face back2"><span class="cls">English</span><span><span class="w" style="font-size:clamp(26px,8vw,34px)">${esc(c.en)}</span></span><span class="ex"><b lang="da">${esc(c.exda)}</b>${c.exen?'<br>'+esc(c.exen):''}</span></div>
 </div></button>
 <div style="display:flex;gap:10px;align-items:center"><button class="save" data-a="save" aria-pressed="${sv}" aria-label="Gem ord · Save word">${svg('heart')}</button><span class="en" style="color:inherit">${sv?'Gemt i Mine ord · Saved':'Gem ordet · Save to My words'}</span></div>
 <div class="row2"><button class="again" data-a="again">Igen · Again</button><button class="know" data-a="know">Kan det · Know it</button></div>`},

// Listening: the AI writes a short news item (business or daily life), the phone reads it aloud,
// then you answer the questions (step 6).
lyt(){
 const s=S.find(v=>v.id==='lyt');
 if(!ui.L){
  if(cfg.url&&!ui.sample){
   if(ui.err)return`${head(s)}${errBox(ui.err)}${ctaBtn('Prøv igen','Try again','lytretry')}<button class="ghost" data-a="lytsample">Brug eksempeløvelse · Use the sample</button>`;
   if(!ui.loading){ui.loading=1;callAI('listening').then(r=>{ui.loading=0;if(r.ok){ui.L=r;ui.a=[];loadLytVoice()}else ui.err=r.message;if(location.hash==='#lyt')render()})}
   return`${head(s)}${loadingBox('head','Laver din lytteøvelse…','The AI is writing today\'s news clip: 10–30 seconds.')}`;
  }
  ui.L={title:'Firedages arbejdsuge i kommunerne',kind:'daily',text:TXT,questions:LQ.map(q=>({q_da:q[0],q_en:q[1],options:q[2],answer:q[3]})),words:[]};ui.a=[];loadLytVoice();
 }
 const L=ui.L,Q=L.questions,all=Q.every((_,j)=>ui.a[j]!=null);
 return`${head(s,L.kind==='business'?'💼 Erhverv · Business':'🏠 Hverdag · Daily')}
 <div class="panel"><p class="kick">Lyt to gange · Listen twice</p><h2 style="font-size:22px;margin:4px 0 14px" lang="da">${esc(L.title)}</h2>
  <div class="player ${ui.p?'playing':''}"><button class="play" data-a="play" aria-label="${ui.p?'Pause':'Afspil · Play'}">${svg(ui.p?'pause':'play',26)}</button><div class="wave" aria-hidden="true">${Array.from({length:28},(_,j)=>`<i style="height:${20+((j*37)%80)}%;animation-delay:${(j%7)*.12}s"></i>`).join('')}</div></div>
  <button class="ghost" data-a="slow" style="margin-top:12px">${ui.slow?'🐢 Langsomt · Slow (on)':'🐢 Langsomt · Slow'}</button>
  <p class="en" id="amsg" style="margin-top:10px">${esc(ui.msg||lytVoiceMsg())}</p>${cfg.url?'<p class="en" style="margin-top:4px">💡 Tryk på et ord i teksten for at gemme det · Tap any word in the transcript to save it</p>':''}
  <details ${ui.tx?'open':''}><summary data-a="tx">Vis tekst · Show transcript</summary><p lang="da" class="tapwords">${tapWords(L.text)}</p>
  ${L.words.length?`<div class="chips" style="margin-top:10px">${L.words.map(w=>`<span><b lang="da">${esc(w.word)}</b> · ${esc(w.english)}</span>`).join('')}</div>`:''}</details></div>
 ${Q.map((q,j)=>`<div class="panel"><p class="kick">Spørgsmål ${j+1} · ${esc(q.q_en)}</p><h3 style="font-size:19px;margin:4px 0 12px" lang="da">${esc(q.q_da)}</h3><div class="opts">${q.options.map((o,k)=>{const a=ui.a[j];const cl=a==null?'':k===q.answer?'ok':k===a?'no':'';return`<button class="opt ${cl}" data-a="lq:${j}:${k}" ${a!=null?'disabled':''} lang="da">${esc(o)}</button>`}).join('')}</div></div>`).join('')}
 ${ctaBtn('Afslut lytning',`Finish · +10 min${all?' · '+Q.filter((q,j)=>ui.a[j]===q.answer).length+'/'+Q.length:''}`,'fin:lyt',!all)}`},

// Grammar: a short AI lesson built from your own mistakes (step 5), then pick the correct sentence.
gram(){
 const s=S.find(v=>v.id==='gram');
 if(!ui.L){
  if(cfg.url&&!ui.sample){
   if(ui.err)return`${head(s)}${errBox(ui.err)}${ctaBtn('Prøv igen','Try again','gramretry')}<button class="ghost" data-a="gramsample">Brug eksempeløvelse · Use the sample lesson</button>`;
   if(!ui.loading){ui.loading=1;callAI('grammar').then(r=>{ui.loading=0;
    if(r.ok){ui.L=r;ui.g=0;ui.a=null;ui.r=0}else ui.err=r.message;
    if(location.hash==='#gram')render()})}
   return`${head(s)}${loadingBox('gram','Laver din lektion…','The AI is building today\'s lesson from your own mistakes: 10–30 seconds.')}`;
  }
  ui.L={topic_da:'Ordstilling',topic_en:'Word order',rule_da:'ikke, aldrig, altid, også står før verbet i en ledsætning.',rule_en:'These adverbs go before the verb in a subordinate clause (after at, hvis, fordi, selvom…).',questions:GQ.map(q=>({options:q[0],answer:q[1],explanation:q[2]}))};ui.g=0;ui.a=null;ui.r=0;
 }
 const L=ui.L,Q=L.questions;
 if(ui.g>=Q.length){
  if(cfg.url&&!ui.sample&&!ui.sent){ui.sent=1;callAI('grammarResult',{topic:L.topic_da,score:ui.r,total:Q.length})}
  return finish(s,`${ui.r} af ${Q.length} rigtige`);
 }
 const q=Q[ui.g];
 return`${head(s,`${esc(L.topic_da)}`)}${dots(Q.length,ui.g)}
 <div class="panel"><p class="kick">Regel · Rule${L.fromMistakes?' · from your mistakes':''}</p><p style="margin-top:4px" lang="da"><b>${esc(L.rule_da)}</b></p><p class="en" style="margin-top:4px">${esc(L.rule_en)}</p></div>
 ${q.own?'<p class="pill" style="justify-self:start">✍️ Din egen sætning · From your own writing</p>':''}
 <h2 style="font-size:24px">Vælg den rigtige sætning<span class="en" style="display:block;font:400 14px Inter,sans-serif;color:inherit;opacity:.85">Pick the correct sentence</span></h2>
 <div class="opts">${q.options.map((o,k)=>{const cl=ui.a==null?'':k===q.answer?'ok':k===ui.a?'no':'';return`<button class="opt ${cl}" data-a="gq:${k}" ${ui.a!=null?'disabled':''} lang="da">${esc(o)}</button>`}).join('')}</div>
 ${ui.a!=null?`<div class="expl" role="status">${ui.a===q.answer?'<b>Rigtigt!</b> ':'<b>Ikke helt.</b> '}${esc(q.explanation)}</div>${ctaBtn(ui.g+1<Q.length?'Næste':'Se resultat',ui.g+1<Q.length?`Next · ${ui.g+2} of ${Q.length}`:'See result','gnext')}`:''}`},

// Reading (Læsning): a text with 10–15 gaps, like the official Danish tests.
// Drag a word from the word bank into a gap (or tap a gap, then tap a word). Tap a filled gap to send the word back.
// 2 texts per session. Wrong answers are saved as mistakes, so Grammatik trains them later.
laes(){
 const s=S.find(v=>v.id==='laes'),N=cfg.url&&!ui.sample?2:1;
 if(ui.fin)return finish(s,`${ui.tot} af ${ui.max} rigtige`);
 if(!ui.R){
  if(cfg.url&&!ui.sample){
   if(ui.err)return`${head(s)}${errBox(ui.err)}${ctaBtn('Prøv igen','Try again','laesretry')}<button class="ghost" data-a="laessample">Brug eksempeltekst · Use the sample text</button>`;
   if(!ui.loading){ui.loading=1;(ui.nextP||callAI('reading')).then(r=>{ui.loading=0;ui.nextP=null;
    if(r.ok)startReading(r);else ui.err=r.message;if(location.hash==='#laes')render()})}
   return`${head(s)}${loadingBox('read','Skriver din tekst…','The AI is writing a text with gaps for you: 10–30 seconds.')}`;
  }
  startReading(RQ);
 }
 const L=ui.R,n=L.gaps.length,filled=ui.fill.filter(v=>v!=null).length;
 const parts=L.text.split(/\[(\d+)\]/);
 const body=parts.map((t,j)=>{
  if(j%2===0)return esc(t).replace(/\n/g,'<br>');
  const i=+t-1,g=L.gaps[i];if(!g)return'…';const k=ui.fill[i],w=k!=null?L.bank[k]:null;
  if(ui.checked){const ok=w===g.answer;return`<span class="gap ${ok?'ok':'no'}"><small>${i+1}</small>${ok?esc(g.answer):`${w?esc(w):'–'} → ${esc(g.answer)}`}</span>`}
  return`<button class="gap ${w!=null?'f':ui.sel===i?'on':''}" data-a="gap:${i}" data-gap="${i}" aria-label="Hul ${i+1}${w?': '+esc(w):''}"><small>${i+1}</small>${w!=null?esc(w):'&nbsp;'}</button>`}).join('');
 const sub=`${L.kind==='business'?'💼 Erhverv · Business':'🏠 Hverdag · Daily life'}`;
 if(ui.checked){
  const wrong=L.gaps.map((g,i)=>({g,i,w:ui.fill[i]!=null?L.bank[ui.fill[i]]:null})).filter(x=>x.w!==x.g.answer);
  return`${head(s,sub)}${dots(N,ui.n+1)}
  <div class="panel" style="display:grid;gap:10px"><p class="kick">Resultat · Result: ${n-wrong.length} af ${n} rigtige ${wrong.length<=2?'✨':''}</p><h2 style="font-size:22px" lang="da">${esc(L.title)}</h2><p class="rtext" lang="da">${body}</p></div>
  ${wrong.length?`<div class="panel" style="display:grid;gap:14px">${wrong.map(x=>`<div><p class="kick">Hul ${x.i+1} · Gap ${x.i+1} · ${esc(x.g.wordclass)}</p><p lang="da" style="margin-top:4px">${x.w?`<s style="color:var(--no)">${esc(x.w)}</s> → `:''}<b style="color:var(--ok)">${esc(x.g.answer)}</b></p><p class="en" style="margin-top:4px">${esc(x.g.explanation_en)}</p></div>`).join('')}
   <p class="note" style="text-align:left">${cfg.url&&!ui.sample?'🧩 Gemt i Grammatik · Saved to Grammatik, your next lessons will train these.':'In AI mode these mistakes are saved to Grammatik.'}</p></div>`:'<div class="expl" role="status"><b>Perfekt!</b> Alle huller er rigtige · Every gap is right.</div>'}
  ${ctaBtn(ui.n+1<N?'Næste tekst':'Afslut læsning',ui.n+1<N?`Next text · ${ui.n+2} of ${N}`:'Finish · +10 min','laesnext')}`;
 }
 return`${head(s,sub)}${dots(N,ui.n)}
 <div class="panel" style="display:grid;gap:10px"><p class="kick">Udfyld hullerne · Fill in the gaps</p><h2 style="font-size:22px" lang="da">${esc(L.title)}</h2><p class="rtext" lang="da">${body}</p></div>
 <div class="panel rbank"><p class="kick">Ordbank · Word bank: træk et ord ind i et hul · drag a word into a gap</p>
  <div class="rchips">${L.bank.map((w,k)=>{const u=ui.fill.includes(k);return`<button class="rchip ${u?'used':''}" data-a="chip:${k}" data-chip="${k}" ${u?'disabled':''} lang="da">${esc(w)}</button>`}).join('')}</div>
  <p class="en" style="font-size:12px;opacity:.75">Tap a filled gap to send its word back.</p></div>
 ${ctaBtn('Tjek','Check'+(filled<n?` · ${filled} of ${n} filled`:' your answers'),'laescheck',filled<n)}`},

// Speaking (step 7). Two modes:
//  - Monolog: talk for 2 minutes on a topic; the phone writes what you say; the AI gives feedback.
//  - Samtale: a role-play conversation (job interview, client meeting…); the AI answers out loud.
tale(){
 const s=S.find(v=>v.id==='tale');if(ui.mode==null)ui={mode:'mono',t:120,run:0,said:'',ti:(dayNumber()+5)%TOPICS.length};
 const tabs=`<div class="row2"><button class="${ui.mode==='mono'?'know':'again'}" data-a="tmode:mono">🎤 Monolog</button><button class="${ui.mode==='chat'?'know':'again'}" data-a="tmode:chat">💬 Samtale</button></div>`;
 const mic=(id)=>`<button class="ghost" data-a="mic:${id}">${ui.rec?'⏹ Stop':'🎙️ Tal · Speak'}</button>`;
 const micHelp=`<p class="note">${ui.micmsg||'Tap 🎙️ and speak Danish. If it doesn\'t work, tap the text box and use the 🎤 key on your keyboard.'}</p>`;

 if(ui.mode==='chat'){
  if(!ui.scen)return`${head(s,'Samtale · Conversation')}${tabs}
   <h2 style="font-size:24px">Vælg en situation<span class="en" style="display:block;font:400 14px Inter,sans-serif;color:inherit;opacity:.85">Choose a situation. The AI plays the other person and speaks out loud.</span></h2>
   <div class="opts">${SCEN.map(c=>`<button class="opt" data-a="scen:${c[0]}"><b>${c[1]}</b><br><span class="en">${c[2]}</span></button>`).join('')}</div>`;
  const sc=SCEN.find(c=>c[0]===ui.scen),mine=ui.hist.filter(h=>h.role==='me').length;
  return`${head(s,esc(sc[1]))}${tabs}
  <div class="opts">${ui.hist.map(h=>h.role==='ai'
   ?`<div class="panel" style="padding:14px 16px"><p lang="da">${esc(h.text)}</p>${h.t?`<p class="en" style="font-size:12px;opacity:.6;margin-top:4px">${esc(h.t)}</p>`:''}<button class="ghost" data-a="say:${ui.hist.indexOf(h)}" style="margin-top:8px;min-height:40px;padding:6px 12px">🔊</button></div>`
   :`<div class="expl" style="margin-left:24px"><p lang="da">${esc(h.text)}</p>${h.fix?`<p style="margin-top:6px;font-size:14px">✏️ <b lang="da">${esc(h.fix)}</b><br><span class="en">${esc(h.fix_en)}</span></p>`:''}</div>`).join('')}</div>
  ${ui.err?errBox(ui.err):''}
  <button class="${ui.hf?'know':'ghost'}" data-a="hf">🎧 Håndfri · Hands-free: ${ui.hf?'TIL · ON':'FRA · OFF'}</button>
  ${ui.hf?(ui.hfPaused?`<button class="cta" data-a="hftap"><span>🎙️ Tryk og tal<small>Your iPhone needs a tap to listen. Tap, talk, and I send when you pause</small></span><i>${svg('play',18)}</i></button>`
   :`<p class="note" role="status">${ui.speaking?'🔊 Taler… · Speaking…':ui.busy?'💭 Tænker… · Thinking…':ui.listening?'🎙️ Lytter… tal bare · Listening, just talk. I send it when you pause (1.5 s).':''}</p>`)
   :ui.busy?`<p class="note">💭 Tænker… · Thinking…</p>`:''}
  <div class="panel" style="display:grid;gap:8px"><textarea id="said" class="search" lang="da" rows="3" placeholder="Dit svar… · Your answer…" style="resize:vertical">${esc(ui.said)}</textarea>
   <div class="row2">${mic('said')}<button class="know" data-a="send" ${ui.busy?'disabled':''}>Send</button></div></div>
  ${micHelp}
  ${ctaBtn('Afslut tale',mine>=3?'Finish · +15 min':`Answer ${3-mine} more time${3-mine>1?'s':''} to finish`,'fin:tale',mine<3)}
  <button class="ghost" data-a="scen:">Ny situation · New situation</button>`;
 }

 const t=TOPICS[ui.ti],off=565.5*(1-ui.t/120),mm=Math.floor(ui.t/60),ss=String(ui.t%60).padStart(2,'0'),r=ui.res;
 if(r&&r.ok)return`${head(s,'Feedback')}
  <div class="panel"><p class="kick">Feedback</p><p style="margin-top:4px">${esc(r.feedback_en)}</p></div>
  <div class="panel"><p class="kick">Sådan ville en dansker sige det · How a Dane would say it</p><p style="margin-top:6px" lang="da">${esc(r.better_version)}</p><button class="ghost" data-a="saybetter" style="margin-top:10px">🔊 Lyt · Listen</button></div>
  ${mistakesHTML(r.mistakes)}
  <div><p class="kick" style="color:inherit;margin-bottom:8px">Brug næste gang · Use next time</p><div class="chips">${r.phrases.map(p=>`<span><b lang="da">${esc(p.phrase)}</b> · ${esc(p.meaning_en)}</span>`).join('')}</div></div>
  ${ctaBtn('Afslut tale','Finish · +15 min','fin:tale')}
  <button class="ghost" data-a="tagain">Prøv igen · Try again</button>`;
 return`${head(s,'Monolog')}${tabs}
 <div class="panel"><p class="kick">Emne · Topic</p><h2 style="font-size:24px;line-height:1.15;margin-top:4px" lang="da">${t[0]}</h2><p class="en" style="margin-top:6px">${t[1]} Talk for 2 minutes, out loud.</p>
  <button class="ghost" data-a="ttopic" style="margin-top:12px">Andet emne · Other topic</button></div>
 <div class="ring" role="timer" aria-label="${mm}:${ss} tilbage"><svg viewBox="0 0 200 200"><circle class="tr" cx="100" cy="100" r="90"/><circle class="pr" cx="100" cy="100" r="90" stroke-dasharray="565.5" stroke-dashoffset="${off}"/></svg><b id="clk">${mm}:${ss}</b></div>
 <div class="row2"><button class="know" data-a="tgo">${ui.run?'Pause':ui.t<120?'Fortsæt · Resume':'Start ⏱'}</button><button class="again" data-a="trs">Forfra · Restart</button></div>
 <div><p class="kick" style="color:inherit;margin-bottom:8px">Nyttige vendinger · Useful phrases</p><div class="chips" lang="da">${PH.map(p=>`<span>${p}</span>`).join('')}</div></div>
 <div class="panel" style="display:grid;gap:8px"><p class="kick">Det du sagde · What you said</p>
  <textarea id="said" class="search" lang="da" rows="6" placeholder="Tryk 🎙️ og tal… · Tap 🎙️ and speak…" style="resize:vertical">${esc(ui.said)}</textarea>
  <div class="row2">${mic('said')}<button class="again" data-a="tclear">Slet · Clear</button></div></div>
 ${micHelp}
 ${r&&!r.ok?errBox(r.message):''}
 ${ctaBtn(ui.busy?'Lytter… · Analysing…':'Få feedback',ui.busy?'10–30 seconds':'Get AI feedback','tfeedback',ui.busy||words(ui.said)<10)}`},

// Writing: write about the topic of the day, then the AI corrects it (step 3)
skriv(){
 const s=S.find(v=>v.id==='skriv');if(ui.ti==null)ui={ti:dayNumber()%TOPICS.length};
 const t=TOPICS[ui.ti],txt=st.draft||'',n=txt.trim()?txt.trim().split(/\s+/).length:0,r=ui.res;
 if(r&&r.ok)return`${head(s,'Rettelse · Correction')}
 <div class="kpis"><div class="kpi c4"><b>${esc(r.level)}</b><span>dit niveau · your level</span></div><div class="kpi c1"><b>${r.mistakes.length}</b><span>rettelser · corrections</span></div></div>
 <div class="panel"><p class="kick">Feedback</p><p style="margin-top:4px">${esc(r.feedback_en)}</p></div>
 ${mistakesHTML(r.mistakes)}
 <div class="panel"><p class="kick">Rettet tekst · Corrected text</p><p style="margin-top:6px;white-space:pre-wrap" lang="da">${esc(r.corrected_text)}</p></div>
 <div><p class="kick" style="color:inherit;margin-bottom:8px">C1-udtryk til næste gang · C1 phrases for next time</p><div class="opts">${r.better_phrases.map(p=>`<div class="expl"><b lang="da">${esc(p.phrase)}</b> · ${esc(p.meaning_en)}<br><span lang="da" style="font-size:14px">${esc(p.example_da)}</span></div>`).join('')}</div></div>
 ${r.saved?`<div class="expl" role="status">✅ <b>Gemt til senere · Saved for later</b><br>📚 ${r.saved.phrases} udtryk + ${r.saved.words} ord → Ordforråd (flashcards)<br>🧩 ${r.saved.grammar} grammatikfejl → Grammatik (your next lessons)</div>`:''}
 <p class="note">Model: ${esc(r.model)} · Saved in your Google Sheet</p>
 ${ctaBtn('Afslut skrivning','Finish · +15 min','fin:skriv')}
 <button class="ghost" data-a="rewrite">Skriv videre · Keep editing</button>`;
 return`${head(s,'Debatindlæg · Opinion piece')}
 <div class="panel"><p class="kick">Dagens emne · Today's topic</p><h2 style="font-size:24px;line-height:1.15;margin-top:4px" lang="da">${t[0]}</h2><p class="en" style="margin-top:6px">${t[1]} Give your opinion with 2 arguments and a conclusion. Aim for 150–250 words.</p>
  <button class="ghost" data-a="topic" style="margin-top:12px">Andet emne · Other topic</button></div>
 <div class="panel" style="display:grid;gap:8px">
  <textarea id="draft" class="search" lang="da" spellcheck="false" rows="12" placeholder="Skriv din tekst her… · Write your text here…" style="resize:vertical;line-height:1.5">${esc(txt)}</textarea>
  <p class="kick" id="wc">${n} ord · words ${n>=150?'✓':'(mål · goal 150–250)'}</p>
 </div>
 <div><p class="kick" style="color:inherit;margin-bottom:8px">Nyttige vendinger · Useful phrases</p><div class="chips" lang="da">${PH.map(p=>`<span>${p}</span>`).join('')}</div></div>
 ${r&&!r.ok?`<div class="expl" role="status" style="background:var(--nobg);color:var(--no)"><b>❌</b> ${esc(r.message)}</div>${cfg.url?'':'<button class="ghost" data-a="go:setup">Åbn AI-forbindelse · Open AI connection</button>'}`:''}
 ${ctaBtn(ui.busy?'Retter… · Correcting…':'Ret min tekst',ui.busy?'This takes 10–30 seconds':'Correct my text with AI','correct',ui.busy||n<20)}`},

// AI settings: paste the backend link + access code, then test the AI
setup(){
 return`<div class="shead"><button class="back" data-a="go:stats" aria-label="Tilbage · Back">${svg('back')}</button><h1>AI-forbindelse<span>AI connection · step 2</span></h1></div>
 <div class="panel" style="display:grid;gap:12px">
  <label class="kick" for="cfg-url">Backend-link · Backend link (ends with /exec)</label>
  <input class="search" id="cfg-url" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(cfg.url)}" autocomplete="off">
  <label class="kick" for="cfg-code">Adgangskode · Access code (APP_CODE)</label>
  <input class="search" id="cfg-code" type="password" value="${esc(cfg.code)}" autocomplete="off">
  <button class="ghost" data-a="cfgsave">${ui.saved?'✓ Gemt · Saved':'Gem · Save'}</button>
 </div>
 ${ctaBtn(ui.busy?'Spørger AI…':'Test AI','Gemini says hello in Danish','aitest',ui.busy)}
 <div class="panel" style="display:grid;gap:10px"><p class="kick">Stemme · Voice</p>
  <div class="row2"><button class="${cfg.voice!=='phone'?'know':'again'}" data-a="voiceset:ai">🎧 AI (naturlig)</button><button class="${cfg.voice==='phone'?'know':'again'}" data-a="voiceset:phone">📱 Telefon</button></div>
  <p class="en">AI voice sounds like a real person (needs the backend, uses your daily AI quota). Phone voice works offline.</p>
  <button class="ghost" data-a="voicetest">🔊 Test stemmen · Test the voice</button></div>
 ${ui.res?`<div class="expl" role="status" style="${ui.res.ok?'':'background:var(--nobg);color:var(--no)'}">${ui.res.ok?`<b>✅ Det virker!</b> ${esc(ui.res.text)}<br><span class="en">Model: ${esc(ui.res.model)}</span>`:`<b>❌</b> ${esc(ui.res.message)}`}</div>`:''}`},

// My words: the words you saved with the heart, with a search box
words(){
 const q=(ui.s||'').toLowerCase();
 const L=st.mine.filter(v=>!q||(v.w+v.en).toLowerCase().includes(q));
 return`<div class="top"><span>Mine ord</span><span class="pill">${st.mine.length} gemt · saved</span></div>
 <h1 style="font-size:40px;line-height:1.05">Ord du vil huske<span class="en" style="display:block;font:400 15px Inter,sans-serif;color:inherit;opacity:.85;margin-top:6px">Words you want to remember. Tap the heart on a flashcard to add one.</span></h1>
 <input class="search" id="srch" type="search" placeholder="Søg · Search" value="${ui.s||''}" aria-label="Søg i mine ord · Search my words">
 <ul class="wl">${L.length?L.map(v=>`<li><span><b lang="da">${esc(v.w)}</b><span>${esc(v.en)}</span></span><em>${esc(String(v.cls).split(' ·')[0])}</em></li>`).join(''):'<li><span>Ingen ord endnu · No words yet</span></li>'}</ul>`},

// Progress (step 8): your real history on this device: streak, minutes per day and per skill.
stats(){
 const m=mins(),d=new Date(),ix=(d.getDay()+6)%7,wd=['M','T','O','T','F','L','S'];
 const key=x=>`${x.getFullYear()}-${x.getMonth()+1}-${x.getDate()}`;
 const wk=wd.map((_,j)=>{const x=new Date(d);x.setDate(d.getDate()-ix+j);return st.hist[key(x)]||0});
 const prefix=`${d.getFullYear()}-${d.getMonth()+1}-`,month=Object.keys(st.hist).filter(k=>k.startsWith(prefix)).reduce((a,k)=>a+st.hist[k],0);
 const maxSkill=Math.max(15,...S.map(s=>st.tot[s.id]||0));
 return`<div class="top"><span>Fremskridt</span><span class="pill">🔥 ${streak()} ${streak()===1?'dag':'dage'}</span></div>
 <div class="kpis"><div class="kpi c4"><b>${streak()}</b><span>dage i træk · day streak</span></div><div class="kpi c1"><b>${m}</b><span>min i dag · today</span></div><div class="kpi c3"><b>${st.mine.length}</b><span>gemte ord · saved words</span></div><div class="kpi c2"><b>${Math.floor(month/60)}t ${month%60}m</b><span>denne måned · this month</span></div></div>
 <div class="panel"><h2 style="font-size:20px;margin-bottom:14px">Denne uge · This week</h2><div class="week">${wk.map((v,j)=>`<div class="${j===ix?'today':''}"><span>${v||''}</span><i style="height:${Math.min(v,45)/45*100}%"></i><span>${wd[j]}</span></div>`).join('')}</div></div>
 <div class="panel"><h2 style="font-size:20px;margin-bottom:14px">Minutter pr. færdighed · By skill</h2><div class="skills">${S.map(s=>`<div><span>${s.da}</span><s><i style="width:${(st.tot[s.id]||0)/maxSkill*100}%"></i></s><em>${st.tot[s.id]||0}</em></div>`).join('')}</div></div>
 <button class="cta" data-a="go:setup"><span>AI-forbindelse<small>${cfg.url?'AI connection · connected':'AI connection · not set up yet'}</small></span><i>${svg('play',18)}</i></button>
 <p class="note">Saved on this device. Your texts, mistakes and words are also in your Google Sheet.</p>`}};

// Days in a row with practice (today counts once you finish one skill)
function streak(){
 let n=0;const x=new Date();const key=y=>`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`;
 if(!st.hist[key(x)])x.setDate(x.getDate()-1);
 while(st.hist[key(x)]){n++;x.setDate(x.getDate()-1)}
 return n;
}

// "Well done" screen after finishing a skill
function finish(s,extra){
 if(!st.done[s.id]){st.hist[st.day]=(st.hist[st.day]||0)+s.m;st.tot[s.id]=(st.tot[s.id]||0)+s.m}   // count minutes once
 st.done[s.id]=true;save();const n=nextS();
 return`<div class="win"><span class="check">${svg('tick',56,3)}</span><h1>Godt klaret!</h1><p class="en" style="color:inherit;font-size:16px">${s.en} done · +${s.m} min${extra?' · '+extra:''}</p><p style="font:700 20px 'Space Grotesk',sans-serif">${DAY-mins()} min tilbage i dag</p></div>
 ${n?ctaBtn(`Videre til ${n.da}`,`Next: ${n.en} · ${n.m} min`,'go:'+n.id):ctaBtn('Se dit fremskridt','See your progress','go:stats')}
 ${['ord','gram','lyt','laes'].includes(s.id)?`<button class="ghost" data-a="more:${s.id}">${s.id==='ord'?'➕ 8 nye ord · 8 extra words':'➕ Én runde til · One more round'}</button>`:''}
 <button class="ghost" data-a="home">Til forsiden · Home</button>`}

// ---------- 7. Showing a screen ----------
// The part after "#" in the address (#home, #ord, #stats…) says which screen to show.
let tm=null;
function stopAll(){clearInterval(tm);tm=null;stopListening();stopHF();try{player.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}   // stop timer, microphone and voice
// Sends the conversation so far to the AI; its answer is added and read aloud.
// Listening: get the natural AI voice for the text in the background, as soon as the lesson is ready.
function lytEnded(){ui.p=0;if(location.hash==='#lyt')render()}
function loadLytVoice(){
 if(!aiVoiceOn())return;const L=ui.L;ui.au={loading:1};
 callAI('voice',{text:L.text,voice:'listening'}).then(r=>{
  if(ui.L!==L)return;
  if(r.ok&&r.audio){ui.au={url:audioURL(r.audio,r.mime)};
   if(ui.waitPlay){ui.waitPlay=0;ui.msg=null;playURL(ui.au.url,ui.slow?.8:1,lytEnded).then(()=>{ui.p=1;if(location.hash==='#lyt')render()}).catch(()=>{ui.msg='Tryk ▶ igen · Tap ▶ again';if(location.hash==='#lyt')render()})}}
  else{ui.au={err:r.message||'no sound'};if(ui.waitPlay){ui.waitPlay=0;ui.msg='AI-stemmen virker ikke lige nu: tryk ▶ for telefonens stemme · AI voice unavailable, tap ▶ for the phone voice'}}
  if(location.hash==='#lyt')render()});
}
function lytVoiceMsg(){
 if(!aiVoiceOn())return'📱 Bruger telefonens danske stemme · Uses your phone’s Danish voice';
 if(!ui.au||ui.au.loading)return'Henter naturlig AI-stemme… · Getting the natural AI voice…';
 if(ui.au.url)return'🎧 Naturlig AI-stemme klar · Natural AI voice ready';
 return'📱 Telefonens stemme (AI-stemme: '+ui.au.err+')';
}
// Conversation: send the chat, play the answer with the role's voice, then (hands-free) listen again.
function chatSend(){
 const sc=ui.scen;
 callAI('chat',{scenario:sc,history:ui.hist.map(h=>({role:h.role,text:h.text})),voice:aiVoiceOn()}).then(r=>{
  if(ui.scen!==sc)return;
  ui.busy=0;
  if(r.ok){const last=ui.hist.filter(h=>h.role==='me').pop();if(last&&r.fix){last.fix=r.fix;last.fix_en=r.fix_en}
   ui.hist.push({role:'ai',text:r.reply,t:r.textSeconds!=null?`⏱ tekst ${r.textSeconds}s${r.voiceSeconds!=null?' · stemme '+r.voiceSeconds+'s':''}${r.voiceError?' · '+r.voiceError:''}`:''});
   if(r.audio)voiceCache[r.reply]=audioURL(r.audio,r.mime);
   if(location.hash==='#tale'){ui.speaking=1;aiTalk(r.reply,sc)}}
  else{ui.err=r.message;ui.hf=0}
  if(location.hash==='#tale'){render();window.scrollTo(0,document.body.scrollHeight)}});
}
function aiTalk(text,sc){
 let done=false;
 const after=()=>{if(done)return;done=true;ui.speaking=0;if(location.hash!=='#tale'||ui.scen!==sc)return;if(ui.hf)hfListen();else render()};
 const url=voiceCache[text];
 if(url)playURL(url,1,after).catch(()=>speak(text,.95,after,after));
 else speak(text,.95,after,after);
}
function hfListen(){
 ui.said='';ui.listening=1;ui.hfPaused=0;ui.micmsg=null;render();window.scrollTo(0,document.body.scrollHeight);
 const ok=listenOnce(
  t=>{ui.listening=0;ui.hist.push({role:'me',text:t});ui.said='';ui.busy=1;ui.err=null;render();chatSend()},
  ()=>{ui.listening=0;if(ui.hf){ui.hfPaused=1;render()}},
  t=>{ui.said=t;const b=document.getElementById('said');if(b)b.value=t});
 if(!ok){ui.listening=0;ui.hf=0;ui.micmsg='Your phone can\'t listen here, so hands-free is off. Use the 🎤 key on your keyboard.';render()}
}
// ---------- Tap a word in the Lytning transcript ----------
// Each word becomes a button. Words you already saved are pink.
function tapWords(text){
 const known=new Set(st.mine.map(m=>String(m.w).toLowerCase()).concat(ui.addedForms||[]));
 let i=0;ui.toks=[];
 return String(text).split(/(\s+)/).map(t=>{
  if(!t.trim())return t;
  const clean=t.replace(/^[^\wæøåÆØÅ]+|[^\wæøåÆØÅ]+$/g,'');
  if(!clean)return esc(t);
  const n=i++;ui.toks.push(clean);
  const cls=known.has(clean.toLowerCase())?'wd saved':ui.sheet&&ui.sheet.n===n?'wd on':'wd';
  return`<span class="${cls}" data-a="wd:${n}" role="button" tabindex="0">${esc(t)}</span>`}).join('');
}
// The sentence of the text that contains word number n (gives the AI the context)
function sentenceOf(text,n){
 const parts=String(text).match(/[^.!?]+[.!?]*/g)||[text];let count=0;
 for(const p of parts){const w=p.split(/\s+/).filter(x=>x.replace(/[^\wæøåÆØÅ]/g,'')).length;if(n<count+w)return p.trim();count+=w}
 return parts[parts.length-1].trim();
}
function wordSheet(){
 const sh=ui.sheet;if(!sh)return'';const d=sh.data;
 return`<div class="sheetbg" data-a="wdclose"></div><div class="panel sheet" role="dialog" aria-label="Ord · Word">
  <div class="grip"></div><p class="kick">Ord fra teksten · Word from the text</p>
  ${sh.err?errBox(sh.err):!d?`<h2 style="font-size:30px" lang="da">${esc(sh.w)}</h2><p class="en" style="color:inherit">Slår ordet op… · Looking it up…</p>`:`
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h2 style="font-size:30px" lang="da">${esc(d.lemma)}</h2><button class="ghost" data-a="wdsay" style="min-height:44px;padding:6px 14px" aria-label="Lyt · Listen">🔊</button></div>
  <p class="en" style="color:inherit;font-size:17px"><b>${esc(d.english)}</b> · ${esc(d.wordclass)}</p>
  ${d.form_note?`<p style="font-size:14px;opacity:.8" lang="da">I teksten: ${esc(d.form_note)}</p>`:''}
  <div class="expl" lang="da">${esc(d.example_da)}<br><span class="en" style="font-size:14px">${esc(d.example_en)}</span></div>
  ${sh.saved?`<div class="expl" role="status">✅ Gemt i Ordforråd · Saved for review${sh.saved==='dup'?' (it was already in your cards)':' tomorrow'}</div>`
   :ctaBtn(sh.saving?'Gemmer…':'＋ Føj til Ordforråd','Add to my flashcards · Mine ord','wdadd',sh.saving)}`}
  <button class="ghost" data-a="wdclose">Luk · Close</button></div>`;
}

// ---------- Reading: start a text, save the result, drag and drop ----------
function startReading(L){
 ui.R=L;ui.fill=L.gaps.map(()=>null);ui.sel=null;ui.checked=0;ui.n=ui.n||0;ui.tot=ui.tot||0;ui.max=ui.max||0;
 if(cfg.url&&!ui.sample&&ui.n===0&&!ui.nextP)ui.nextP=callAI('reading');   // get the 2nd text ready in the background
}
// The sentence around gap i, with the word w in it (other gaps get their right answer)
function readSentence(L,i,w){
 const full=L.text.replace(/\[(\d+)\]/g,(m,x)=>+x-1===i?'⟦'+w+'⟧':(L.gaps[+x-1]||{}).answer||'…');
 const sent=(full.match(/[^.!?]+[.!?]*/g)||[full]).find(p=>p.includes('⟦'))||full;
 return sent.replace(/⟦|⟧/g,'').trim();
}
function checkReading(){
 const L=ui.R;ui.checked=1;const mistakes=[];let score=0;
 L.gaps.forEach((g,i)=>{const w=ui.fill[i]!=null?L.bank[ui.fill[i]]:'';if(w===g.answer)score++;
  else mistakes.push({original:readSentence(L,i,w||'___'),correction:readSentence(L,i,g.answer),explanation:g.explanation_en,wordclass:g.wordclass})});
 ui.tot+=score;ui.max+=L.gaps.length;
 if(cfg.url&&!ui.sample)callAI('readingResult',{title:L.title,score,total:L.gaps.length,mistakes});
}
function placeWord(k,i){const L=ui.R;if(!L||ui.checked||i==null||!L.gaps[i])return;ui.fill[i]=k;ui.sel=null;render()}
let drag=null,dragRAF=0;
function dragTarget(x,y){const el=document.elementFromPoint(x,y-28);return el&&el.closest('[data-gap]')}
function dragScroll(){   // scroll the page up while you hold a word near the top of the screen
 if(!drag||!drag.el)return;
 if(drag.y<90)scrollBy(0,-10);
 dragRAF=requestAnimationFrame(dragScroll);
}
function endDrag(){if(!drag)return;if(drag.el)drag.el.remove();if(drag.src)drag.src.classList.remove('lift');document.querySelectorAll('.gap.over').forEach(g=>g.classList.remove('over'));cancelAnimationFrame(dragRAF);drag=null}
app.addEventListener('pointerdown',e=>{const c=e.target.closest('.rchip');if(!c||c.disabled||!ui.R||ui.checked)return;drag={k:+c.dataset.chip,x:e.clientX,y:e.clientY,id:e.pointerId,src:c,el:null}});
addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.el){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
  drag.el=document.createElement('div');drag.el.className='dragchip';drag.el.textContent=drag.src.textContent;document.body.appendChild(drag.el);drag.src.classList.add('lift');dragScroll()}
 e.preventDefault();drag.x=e.clientX;drag.y=e.clientY;
 drag.el.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-125%) rotate(-4deg)`;
 const g=dragTarget(e.clientX,e.clientY);document.querySelectorAll('.gap.over').forEach(x=>x!==g&&x.classList.remove('over'));if(g)g.classList.add('over');
},{passive:false});
addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.el){drag=null;return}   // no movement: it was a tap, the click handler does the rest
 const g=dragTarget(e.clientX,e.clientY),k=drag.k;endDrag();noClickUntil=Date.now()+400;
 if(g)placeWord(k,+g.dataset.gap);
});
addEventListener('pointercancel',endDrag);
let noClickUntil=0;

function render(){
 const r=location.hash.slice(1);const k=V_[r]?r:'home';
 const sess=!['home','words','stats'].includes(k);   // during an exercise, hide the tab bar
 app.className=sess?'sess':'';nav.hidden=sess;
 nav.querySelectorAll('a').forEach(a=>a.dataset.t===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 app.innerHTML=V_[k]()+(k==='lyt'?wordSheet():'');
}
function go(r){stopAll();ui={};if(location.hash==='#'+r)render();else location.hash=r;window.scrollTo(0,0)}
addEventListener('hashchange',()=>{stopAll();ui={};render();window.scrollTo(0,0)});

// ---------- 8. Reacting to taps and typing ----------
// Typing in the search box of "My words"
app.addEventListener('input',e=>{
 if(e.target.id==='draft'){   // save the text as you type, and update the word counter
  st.draft=e.target.value;save();const n=st.draft.trim()?st.draft.trim().split(/\s+/).length:0;
  document.getElementById('wc').textContent=n+' ord · words '+(n>=150?'✓':'(mål · goal 150–250)');
  const c=document.querySelector('[data-a="correct"]');if(c&&!ui.busy)c.disabled=n<20;return}
 if(e.target.id==='said'){ui.said=e.target.value;const c=document.querySelector('[data-a="tfeedback"]');if(c&&!ui.busy)c.disabled=words(ui.said)<10;return}
 if(e.target.id==='srch'){ui.s=e.target.value;const p=e.target.selectionStart;render();const n=document.getElementById('srch');n.focus();n.setSelectionRange(p,p)}});
// Every button has a data-a="action" label; this decides what each action does
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const[a,x,y]=b.dataset.a.split(':');
 if(a==='home')return go('home');
 if(Date.now()<noClickUntil)return;   // a drag just ended
 if(a==='chip'){   // tapped a word in the bank: put it in the selected gap, or the first empty one
  const k=+x;if(!ui.R||ui.checked||ui.fill.includes(k))return;
  const i=ui.sel!=null&&ui.fill[ui.sel]==null?ui.sel:ui.fill.indexOf(null);if(i<0)return;return placeWord(k,i)}
 if(a==='gap'){const i=+x;if(ui.fill[i]!=null)ui.fill[i]=null;else ui.sel=ui.sel===i?null:i;return render()}
 if(a==='laescheck'){checkReading();render();window.scrollTo(0,0);return}
 if(a==='laesnext'){if(ui.n+1<(cfg.url&&!ui.sample?2:1)){ui.n++;ui.R=null;ui.err=null;render();window.scrollTo(0,0);return}ui.fin=1;render();window.scrollTo(0,0);return}
 if(a==='laesretry'){ui={};return render()}
 if(a==='laessample'){ui={sample:1};return render()}
 if(a==='more'){stopAll();ui={more:x==='ord'?1:0};if(location.hash==='#'+x)render();else location.hash=x;window.scrollTo(0,0);return}   // keep practising after the 10 minutes
 if(a==='go')return go(x);
 if(a==='flip'){ui.f=!ui.f;b.classList.toggle('flip',!!ui.f);return}
 if(a==='save'){const c=ui.cards[ui.q[0]];st.mine=st.mine.some(m=>m.w===c.w)?st.mine.filter(m=>m.w!==c.w):[...st.mine,{w:c.w,cls:c.cls,en:c.en}];save();return render()}
 if(a==='know'){const c=ui.cards[ui.q[0]];if(c.id&&!c.failed)callAI('review',{id:c.id,known:true});ui.q.shift();ui.k++;ui.f=0;return render()}
 if(a==='again'){const c=ui.cards[ui.q[0]];if(c.id&&!c.failed){c.failed=1;callAI('review',{id:c.id,known:false})}ui.q.push(ui.q.shift());ui.f=0;return render()}
 if(a==='deckretry'){ui={};return render()}
 if(a==='decksample'){ui={sample:1};return render()}
 if(a==='lq'){ui.a[+x]=+y;return render()}
 if(a==='tx'){e.preventDefault();ui.tx=!ui.tx;return render()}
 if(a==='wd'){   // tapped a word in the transcript: ask the AI what it means
  const n=+x,w=ui.toks[n];if(!w)return;
  if(!cfg.url){ui.sheet={n,w,err:'Connect the AI first (Fremskridt → AI-forbindelse) to look up words.'};return render()}
  ui.look=ui.look||{};ui.sheet={n,w,data:ui.look[w]||null};render();
  if(!ui.look[w]){const sh=ui.sheet;callAI('lookup',{word:w,sentence:sentenceOf(ui.L.text,n)}).then(r=>{
   if(r.ok)ui.look[w]=r;if(ui.sheet!==sh)return;if(r.ok)sh.data=r;else sh.err=r.message;if(location.hash==='#lyt')render()})}
  return}
 if(a==='wdclose'){ui.sheet=null;return render()}
 if(a==='wdsay'){if(ui.sheet&&ui.sheet.data)sayText(ui.sheet.data.lemma,'listening');return}
 if(a==='wdadd'){   // save the word as a flashcard (Sheet "Words") and in Mine ord
  const sh=ui.sheet,d=sh&&sh.data;if(!d||sh.saving)return;sh.saving=1;render();
  callAI('addWord',{word:d.lemma,wordclass:d.wordclass,english:d.english,example_da:d.example_da,example_en:d.example_en}).then(r=>{
   sh.saving=0;
   if(r.ok){sh.saved=r.added?'yes':'dup';ui.addedForms=(ui.addedForms||[]).concat(sh.w.toLowerCase());
    if(!st.mine.some(m=>m.w===d.lemma)){st.mine=[...st.mine,{w:d.lemma,cls:d.wordclass,en:d.english}];save()}}
   else sh.err=r.message;
   if(location.hash==='#lyt')render()});
  return}
 if(a==='play'){   // read the listening text aloud: natural AI voice if ready, else the phone's Danish voice
  if(ui.p){try{player.pause();speechSynthesis.cancel()}catch(e){}ui.p=0;ui.msg=null;return render()}
  const rate=ui.slow?.8:1;
  if(ui.au&&ui.au.url){
   if(player.src===ui.au.url&&!player.ended&&player.currentTime>0){player.playbackRate=rate;player.play()}
   else playURL(ui.au.url,rate,lytEnded).catch(()=>{});
   ui.p=1;ui.msg=null;return render()}
  if(ui.au&&ui.au.loading){unlockAudio();ui.waitPlay=1;ui.msg='Henter AI-stemmen… · Getting the natural voice, it starts by itself in a few seconds';return render()}
  const ok=speak(ui.L.text,ui.slow?.75:.95,lytEnded,
   ()=>{ui.p=0;ui.msg='🔇 Ingen lyd? Slå lydløs fra (knappen på siden af iPhone) og skru op for lyden · No sound? Turn off Silent mode and turn the volume up';if(location.hash==='#lyt')render()});
  ui.p=1;ui.msg=ok?'📱 Telefonens stemme · Phone voice':'Ingen stemme · Voice not available: read the transcript';if(!ok)ui.tx=1;
  return render()}
 if(a==='slow'){ui.slow=!ui.slow;if(ui.au&&ui.au.url&&ui.p){player.playbackRate=ui.slow?.8:1;return render()}stopAll();ui.p=0;return render()}
 if(a==='lytretry'){ui={};return render()}
 if(a==='lytsample'){ui={sample:1};return render()}
 if(a==='gq'){ui.a=+x;if(ui.a===ui.L.questions[ui.g].answer)ui.r++;return render()}
 if(a==='gramretry'){ui={};return render()}
 if(a==='gramsample'){ui={sample:1};return render()}
 if(a==='gnext'){ui.g++;ui.a=null;return render()}
 if(a==='tgo'){   // start / pause the 2-minute speaking timer
  if(ui.run){clearInterval(tm);tm=null;ui.run=0;return render()}
  if(ui.t===0)ui.t=120;ui.run=1;tm=setInterval(()=>{ui.t--;if(ui.t<=0){ui.t=0;ui.run=0;clearInterval(tm);tm=null;render();return}
   const c=document.querySelector('.ring .pr'),k=document.getElementById('clk');if(c){c.style.strokeDashoffset=565.5*(1-ui.t/120);k.textContent=`${Math.floor(ui.t/60)}:${String(ui.t%60).padStart(2,'0')}`}},1000);return render()}
 if(a==='trs'){clearInterval(tm);tm=null;ui.t=120;ui.run=0;return render()}
 if(a==='tmode'){stopListening();stopAll();ui.mode=x;ui.err=null;return render()}
 if(a==='ttopic'){ui.ti=(ui.ti+1)%TOPICS.length;return render()}
 if(a==='tclear'){ui.said='';return render()}
 if(a==='tagain'){ui.res=null;ui.said='';ui.t=120;return render()}
 if(a==='saybetter'){sayText(ui.res.better_version,'feedback');return}
 if(a==='mic'){   // start / stop the phone listening to you
  if(ui.mode==='chat'&&ui.hf){unlockAudio();stopHF();hfListen();return}
  if(ui.rec){stopListening();return}
  const ok=startListening(x,()=>{ui.rec=0;ui.micmsg=null;if(location.hash==='#tale')render()});
  ui.rec=ok?1:0;ui.micmsg=ok?'Lytter… tal dansk · Listening… speak Danish':'Your phone can\'t listen here. Tap the text box and use the 🎤 key on your keyboard.';
  return render()}
 if(a==='tfeedback'){   // send what you said to the AI for feedback
  stopListening();ui.busy=1;ui.res=null;render();
  callAI('speaking',{text:ui.said,topic:TOPICS[ui.ti][0]}).then(res=>{ui.busy=0;ui.res=res;if(location.hash==='#tale'){render();window.scrollTo(0,0)}});return}
 if(a==='scen'){   // choose a role-play (empty = back to the list)
  unlockAudio();stopAll();ui.scen=x||null;ui.hist=[];ui.said='';ui.err=null;ui.speaking=0;ui.listening=0;ui.hfPaused=0;if(!x)return render();
  ui.busy=1;render();chatSend();return}
 if(a==='send'){unlockAudio();stopListening();stopHF();ui.listening=0;if(!words(ui.said))return;ui.hist.push({role:'me',text:ui.said.trim()});ui.said='';ui.busy=1;ui.err=null;render();chatSend();return}
 if(a==='say'){sayText(ui.hist[+x].text,ui.scen);return}
 if(a==='hf'){   // hands-free on/off
  unlockAudio();ui.hf=!ui.hf;ui.hfPaused=0;
  if(ui.hf){stopListening();ui.rec=0;if(!ui.busy&&!ui.speaking){hfListen();return}}
  else{stopHF();ui.listening=0;try{player.pause();speechSynthesis.cancel()}catch(e){}ui.speaking=0}
  return render()}
 if(a==='hftap'){unlockAudio();hfListen();return}
 if(a==='topic'){ui.ti=(ui.ti+1)%TOPICS.length;return render()}
 if(a==='rewrite'){ui.res=null;return render()}
 if(a==='correct'){   // send the text to the AI for correction
  ui.busy=1;ui.res=null;render();
  callAI('correct',{text:st.draft||'',topic:TOPICS[ui.ti][0]}).then(res=>{ui.busy=0;ui.res=res;if(location.hash==='#skriv'){render();window.scrollTo(0,0)}});return}
 if(a==='voiceset'){cfg.voice=x;saveCfg();return render()}
 if(a==='voicetest'){sayText('Hej Grace! Velkommen til din danske træning. Skal vi gå i gang?','colleague');return}
 if(a==='cfgsave'){   // save the backend link and code on this device
  cfg.url=document.getElementById('cfg-url').value.trim();cfg.code=document.getElementById('cfg-code').value.trim();saveCfg();
  ui.saved=1;ui.res=null;return render()}
 if(a==='aitest'){   // ask the backend to ping Gemini
  cfg.url=document.getElementById('cfg-url').value.trim()||cfg.url;cfg.code=document.getElementById('cfg-code').value.trim()||cfg.code;saveCfg();
  ui.busy=1;ui.res=null;render();
  callAI('ping').then(res=>{ui.busy=0;ui.res=res;if(location.hash==='#setup')render()});return}
 if(a==='fin'){stopAll();if(x==='skriv'){st.draft='';save()}const s=S.find(v=>v.id===x);app.innerHTML=finish(s);window.scrollTo(0,0);return}
});

// Show the first screen when the app opens
render();
}
