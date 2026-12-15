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
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
tick:'<path d="M5 12l5 5L19 7"/>',
reset:'<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>'};
const svg=(k,s=22,w=2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

// ---------- 2. The 5 skills of the day (id, Danish name, English name, minutes, icon, tile colour) ----------
// "soon:1" means the skill is not built yet (striped tile).
const S=[
{id:'ord',da:'Ordforråd',en:'Vocabulary',m:10,i:'book',c:'c4 w'},
{id:'lyt',da:'Lytning',en:'Listening',m:10,i:'head',c:'c1'},
{id:'gram',da:'Grammatik',en:'Grammar',m:10,i:'gram',c:'c2'},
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
if(st.day!==today()){st.day=today();st.done={}}   // new day: start again at 45 minutes
// "Mine ord": saved words are kept as {w: word, cls: word class, en: English}
if(!st.mine)st.mine=(st.saved||[]).map(j=>V[j]&&{w:V[j][0],cls:V[j][1],en:V[j][2]}).filter(Boolean);
const save=()=>{try{localStorage.setItem('dc1app',JSON.stringify(st))}catch(e){}};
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
  const r=await fetch(cfg.url,{method:'POST',body:JSON.stringify(Object.assign({action:action,code:cfg.code},data||{}))});
  return await r.json();
 }catch(err){return{ok:false,message:'Could not reach the backend. Check the link and your internet. · Ingen forbindelse.'}}
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));   // show text safely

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
 return`<div class="top"><span>Dansk C1</span><span class="pill">Trin 4 · Step 4</span></div>
 <section class="big" aria-live="polite"><b>${45-m}</b><p>${m===0?'minutter i dag<span>minutes to go today</span>':n?'minutter tilbage<span>minutes left today</span>':'minutter tilbage<span>All done today 🎉</span>'}</p></section>
 <div class="bar" aria-hidden="true">${S.map(s=>`<i style="width:${st.done[s.id]?s.m/45*100:0}%"></i>`).join('')}</div>
 ${n?ctaBtn(`${m?'Fortsæt':'Start'} ${n.da}`,`${n.en} · ${n.m} min`,'go:'+n.id):ctaBtn('Godt gået!','All done today · see your progress','go:stats')}
 <section class="grid" aria-label="Dagens plan · Today's plan">${S.map(s=>`<button class="tile ${s.c} ${st.done[s.id]?'done':''}" data-a="go:${s.id}">
  <span class="min">${st.done[s.id]?'✓ ':''}${s.m} min</span><span class="ic">${svg(s.i)}</span>
  <span>${s.soon?'<span class="tag">Trin 3 · Step 3</span>':n&&n.id===s.id?'<span class="tag">Næste · Next</span>':''}<h2>${s.da}</h2><span class="en">${s.en}</span></span></button>`).join('')}</section>
 <p class="note">Writing and vocabulary use the AI. The other lessons are samples for now.</p>`},

// Vocabulary: today's flashcards from your Google Sheet (step 4).
// "Again" puts the card at the back, "Know it" removes it. Each answer is saved in the Sheet
// (spaced repetition: known cards come back later, hard cards come back tomorrow).
ord(){
 const s=S[0];
 if(!ui.q){
  if(cfg.url&&!ui.sample){
   if(ui.err)return`${head(s)}<div class="expl" role="status" style="background:var(--nobg);color:var(--no)"><b>❌</b> ${esc(ui.err)}</div>
    ${ctaBtn('Prøv igen','Try again','deckretry')}<button class="ghost" data-a="decksample">Brug eksempelord · Use sample words</button>`;
   if(!ui.loading){ui.loading=1;callAI('deck').then(r=>{ui.loading=0;
    if(r.ok){ui.cards=r.cards;ui.note=r.note;ui.q=r.cards.map((_,j)=>j);ui.k=0;ui.f=0;ui.n=r.cards.length}else ui.err=r.message;
    if(location.hash==='#ord')render()})}
   return`${head(s)}<div class="panel" style="text-align:center;display:grid;gap:12px;justify-items:center;padding:32px 20px"><span class="check" style="width:96px;height:96px;border-radius:32px">${svg('book',40)}</span><h2 style="font-size:24px">Henter dagens ord…</h2><p class="en" style="color:inherit">Getting today's cards. The first time each day, the AI writes your new words: this takes 10–30 seconds.</p></div>`;
  }
  ui.cards=V.map(v=>({w:v[0],cls:v[1],en:v[2],exda:v[3],exen:v[4],topic:'sample'}));ui.q=ui.cards.map((_,j)=>j);ui.k=0;ui.f=0;ui.n=ui.cards.length;
 }
 if(!ui.n)return`${head(s)}<div class="panel" style="text-align:center"><h2 style="font-size:24px">Ingen kort i dag</h2><p class="en" style="color:inherit;margin-top:8px">No cards to review today. ${esc(ui.note||'')}</p></div>${ctaBtn('Tilbage til i dag','Back to today','home')}`;
 if(!ui.q.length)return finish(s,`${ui.n} kort`);
 const c=ui.cards[ui.q[0]],sv=st.mine.some(m=>m.w===c.w);
 const tag={business:'💼 Erhverv · Business',daily:'🏠 Hverdag · Daily',writing:'✍️ Fra din tekst · From your text'}[c.topic]||'';
 return`${head(s,`${ui.k} af ${ui.n} lært`)}${dots(ui.n,ui.k)}
 ${ui.note?`<p class="note">${esc(ui.note)}</p>`:''}
 <button class="card ${ui.f?'flip':''}" data-a="flip" aria-label="Vend kortet · Flip card"><div class="inner">
  <div class="face front"><span class="cls">${tag?esc(tag)+' · ':''}${esc(c.cls)}</span><span class="w" lang="da">${esc(c.w)}</span><span class="hint">Tryk for at vende · Tap to flip</span></div>
  <div class="face back2"><span class="cls">English</span><span><span class="w" style="font-size:clamp(26px,8vw,34px)">${esc(c.en)}</span></span><span class="ex"><b lang="da">${esc(c.exda)}</b>${c.exen?'<br>'+esc(c.exen):''}</span></div>
 </div></button>
 <div style="display:flex;gap:10px;align-items:center"><button class="save" data-a="save" aria-pressed="${sv}" aria-label="Gem ord · Save word">${svg('heart')}</button><span class="en" style="color:inherit">${sv?'Gemt i Mine ord · Saved':'Gem ordet · Save to My words'}</span></div>
 <div class="row2"><button class="again" data-a="again">Igen · Again</button><button class="know" data-a="know">Kan det · Know it</button></div>`},

// Listening: the phone reads the text aloud, then 3 questions
lyt(){
 const s=S[1];if(!ui.a)ui={a:[],tx:0};
 const all=ui.a.length===LQ.length&&ui.a.every(x=>x!=null);
 return`${head(s,'Nyhedsindslag · News clip')}
 <div class="panel"><p class="kick">Lyt to gange · Listen twice</p><h2 style="font-size:22px;margin:4px 0 14px">Firedages arbejdsuge i kommunerne</h2>
  <div class="player ${ui.p?'playing':''}"><button class="play" data-a="play" aria-label="${ui.p?'Pause':'Afspil · Play'}">${svg(ui.p?'pause':'play',26)}</button><div class="wave" aria-hidden="true">${Array.from({length:28},(_,j)=>`<i style="height:${20+((j*37)%80)}%;animation-delay:${(j%7)*.12}s"></i>`).join('')}</div></div>
  <p class="en" id="amsg" style="margin-top:10px">${ui.msg||'Bruger telefonens danske stemme · Uses your phone’s Danish voice'}</p>
  <details ${ui.tx?'open':''}><summary data-a="tx">Vis tekst · Show transcript</summary><p lang="da">${TXT}</p></details></div>
 ${LQ.map((q,j)=>`<div class="panel"><p class="kick">Spørgsmål ${j+1} · ${q[1]}</p><h3 style="font-size:19px;margin:4px 0 12px">${q[0]}</h3><div class="opts">${q[2].map((o,k)=>{const a=ui.a[j];const cl=a==null?'':k===q[3]?'ok':k===a?'no':'';return`<button class="opt ${cl}" data-a="lq:${j}:${k}" ${a!=null?'disabled':''}>${o}</button>`}).join('')}</div></div>`).join('')}
 ${ctaBtn('Afslut lytning','Finish · +10 min','fin:lyt',!all)}`},

// Grammar: pick the correct sentence, then see the explanation
gram(){
 const s=S[2];if(ui.g==null)ui={g:0,a:null,r:0};
 if(ui.g>=GQ.length)return finish(s,`${ui.r} af ${GQ.length} rigtige`);
 const q=GQ[ui.g];
 return`${head(s,'Ordstilling · Word order')}${dots(GQ.length,ui.g)}
 <div class="panel"><p class="kick">Regel · Rule</p><p style="margin-top:4px"><b>ikke, aldrig, altid, også</b> står <b>før verbet</b> i en ledsætning.</p><p class="en" style="margin-top:4px">These adverbs go before the verb in a subordinate clause (after at, hvis, fordi, selvom…).</p></div>
 <h2 style="font-size:24px">Vælg den rigtige sætning<span class="en" style="display:block;font:400 14px Inter,sans-serif;color:inherit;opacity:.85">Pick the correct sentence</span></h2>
 <div class="opts">${q[0].map((o,k)=>{const cl=ui.a==null?'':k===q[1]?'ok':k===ui.a?'no':'';return`<button class="opt ${cl}" data-a="gq:${k}" ${ui.a!=null?'disabled':''} lang="da">${o}</button>`}).join('')}</div>
 ${ui.a!=null?`<div class="expl" role="status">${ui.a===q[1]?'<b>Rigtigt!</b> ':'<b>Ikke helt.</b> '}${q[2]}</div>${ctaBtn(ui.g+1<GQ.length?'Næste':'Se resultat',ui.g+1<GQ.length?`Next · ${ui.g+2} of ${GQ.length}`:'See result','gnext')}`:''}`},

// Speaking: talk for 2 minutes on a topic, with a timer
tale(){
 const s=S[4];if(ui.t==null)ui={t:120,run:0,r:null};
 const off=565.5*(1-ui.t/120),mm=Math.floor(ui.t/60),ss=String(ui.t%60).padStart(2,'0');
 return`${head(s,'Mundtlig argumentation')}
 <div class="panel"><p class="kick">Emne · Topic</p><h2 style="font-size:24px;line-height:1.15;margin-top:4px" lang="da">Bør det være en ret at arbejde hjemmefra?</h2><p class="en" style="margin-top:6px">Should working from home be a right? Talk for 2 minutes, out loud.</p></div>
 <div class="ring" role="timer" aria-label="${mm}:${ss} tilbage"><svg viewBox="0 0 200 200"><circle class="tr" cx="100" cy="100" r="90"/><circle class="pr" cx="100" cy="100" r="90" stroke-dasharray="565.5" stroke-dashoffset="${off}"/></svg><b id="clk">${mm}:${ss}</b></div>
 <div class="row2"><button class="know" data-a="tgo">${ui.run?'Pause':ui.t<120?'Fortsæt · Resume':'Start · Begin'}</button><button class="again" data-a="trs">Forfra · Restart</button></div>
 <div><p class="kick" style="color:inherit;margin-bottom:8px">Nyttige vendinger · Useful phrases</p><div class="chips" lang="da">${PH.map(p=>`<span>${p}</span>`).join('')}</div></div>
 ${ui.t<120||ui.run||ui.r!=null?`<div class="panel"><h3 style="font-size:19px;margin-bottom:10px">Hvordan gik det? · How did it go?</h3><div class="opts">${['Flydende · Fluent','Okay, lidt pauser · Some pauses','Svært · Hard'].map((o,k)=>`<button class="opt ${ui.r===k?'ok':''}" data-a="rate:${k}">${o}</button>`).join('')}</div></div>`:''}
 ${ctaBtn('Afslut tale','Finish · +15 min','fin:tale',ui.r==null)}`},

// Writing: write about the topic of the day, then the AI corrects it (step 3)
skriv(){
 const s=S[3];if(ui.ti==null)ui={ti:dayNumber()%TOPICS.length};
 const t=TOPICS[ui.ti],txt=st.draft||'',n=txt.trim()?txt.trim().split(/\s+/).length:0,r=ui.res;
 if(r&&r.ok)return`${head(s,'Rettelse · Correction')}
 <div class="kpis"><div class="kpi c4"><b>${esc(r.level)}</b><span>dit niveau · your level</span></div><div class="kpi c1"><b>${r.mistakes.length}</b><span>rettelser · corrections</span></div></div>
 <div class="panel"><p class="kick">Feedback</p><p style="margin-top:4px">${esc(r.feedback_en)}</p></div>
 ${r.mistakes.map((m,k)=>`<div class="panel"><p class="kick">${k+1} · ${esc(m.type)}</p><p style="margin-top:6px" lang="da"><s style="color:var(--no)">${esc(m.original)}</s> → <b style="color:var(--ok)">${esc(m.correction)}</b></p><p class="en" style="margin-top:6px">${esc(m.explanation_en)}</p><p style="margin-top:4px;font-size:14px" lang="da">📌 ${esc(m.rule_da)}</p></div>`).join('')}
 <div class="panel"><p class="kick">Rettet tekst · Corrected text</p><p style="margin-top:6px;white-space:pre-wrap" lang="da">${esc(r.corrected_text)}</p></div>
 <div><p class="kick" style="color:inherit;margin-bottom:8px">C1-udtryk til næste gang · C1 phrases for next time</p><div class="opts">${r.better_phrases.map(p=>`<div class="expl"><b lang="da">${esc(p.phrase)}</b> · ${esc(p.meaning_en)}<br><span lang="da" style="font-size:14px">${esc(p.example_da)}</span></div>`).join('')}</div></div>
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
 ${ui.res?`<div class="expl" role="status" style="${ui.res.ok?'':'background:var(--nobg);color:var(--no)'}">${ui.res.ok?`<b>✅ Det virker!</b> ${esc(ui.res.text)}<br><span class="en">Model: ${esc(ui.res.model)}</span>`:`<b>❌</b> ${esc(ui.res.message)}`}</div>`:''}`},

// My words: the words you saved with the heart, with a search box
words(){
 const q=(ui.s||'').toLowerCase();
 const L=st.mine.filter(v=>!q||(v.w+v.en).toLowerCase().includes(q));
 return`<div class="top"><span>Mine ord</span><span class="pill">${st.mine.length} gemt · saved</span></div>
 <h1 style="font-size:40px;line-height:1.05">Ord du vil huske<span class="en" style="display:block;font:400 15px Inter,sans-serif;color:inherit;opacity:.85;margin-top:6px">Words you want to remember. Tap the heart on a flashcard to add one.</span></h1>
 <input class="search" id="srch" type="search" placeholder="Søg · Search" value="${ui.s||''}" aria-label="Søg i mine ord · Search my words">
 <ul class="wl">${L.length?L.map(v=>`<li><span><b lang="da">${esc(v.w)}</b><span>${esc(v.en)}</span></span><em>${esc(String(v.cls).split(' ·')[0])}</em></li>`).join(''):'<li><span>Ingen ord endnu · No words yet</span></li>'}</ul>`},

// Progress: streak, minutes, week chart, minutes per skill (sample history for now)
stats(){
 const m=mins(),d=new Date().getDay(),wd=['M','T','O','T','F','L','S'],ix=(d+6)%7;
 const sample=[45,30,45,0,45,40,30];const wk=sample.map((v,j)=>j===ix?m:j>ix?0:v);
 const tot={ord:120,lyt:110,gram:100,tale:150};
 return`<div class="top"><span>Fremskridt</span><span class="pill">Trin 4 · Step 4</span></div>
 <div class="kpis"><div class="kpi c4"><b>4</b><span>dage i træk · day streak</span></div><div class="kpi c1"><b>${m}</b><span>min i dag · today</span></div><div class="kpi c3"><b>${st.mine.length}</b><span>gemte ord · saved words</span></div><div class="kpi c2"><b>6t 20m</b><span>denne måned · this month</span></div></div>
 <div class="panel"><h2 style="font-size:20px;margin-bottom:14px">Denne uge · This week</h2><div class="week">${wk.map((v,j)=>`<div class="${j===ix?'today':''}"><span>${v||''}</span><i style="height:${v/45*100}%"></i><span>${wd[j]}</span></div>`).join('')}</div></div>
 <div class="panel"><h2 style="font-size:20px;margin-bottom:14px">Minutter pr. færdighed · By skill</h2><div class="skills">${S.filter(s=>!s.soon).map(s=>`<div><span>${s.da}</span><s><i style="width:${tot[s.id]/150*100}%"></i></s><em>${tot[s.id]}</em></div>`).join('')}</div></div>
 <button class="cta" data-a="go:setup"><span>AI-forbindelse<small>${cfg.url?'AI connection · connected':'AI connection · not set up yet'}</small></span><i>${svg('play',18)}</i></button>
 <p class="note">Sample history, except today’s minutes.</p>`}};

// "Well done" screen after finishing a skill
function finish(s,extra){
 st.done[s.id]=true;save();const n=nextS();
 return`<div class="win"><span class="check">${svg('tick',56,3)}</span><h1>Godt klaret!</h1><p class="en" style="color:inherit;font-size:16px">${s.en} done · +${s.m} min${extra?' · '+extra:''}</p><p style="font:700 20px 'Space Grotesk',sans-serif">${45-mins()} min tilbage i dag</p></div>
 ${n?ctaBtn(`Videre til ${n.da}`,`Next: ${n.en} · ${n.m} min`,'go:'+n.id):ctaBtn('Se dit fremskridt','See your progress','go:stats')}
 <button class="ghost" data-a="home">Til forsiden · Home</button>`}

// ---------- 7. Showing a screen ----------
// The part after "#" in the address (#home, #ord, #stats…) says which screen to show.
let tm=null;
function stopAll(){clearInterval(tm);tm=null;try{speechSynthesis.cancel()}catch(e){}}   // stop timer and voice
function render(){
 const r=location.hash.slice(1);const k=V_[r]?r:'home';
 const sess=!['home','words','stats'].includes(k);   // during an exercise, hide the tab bar
 app.className=sess?'sess':'';nav.hidden=sess;
 nav.querySelectorAll('a').forEach(a=>a.dataset.t===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 app.innerHTML=V_[k]();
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
 if(e.target.id==='srch'){ui.s=e.target.value;const p=e.target.selectionStart;render();const n=document.getElementById('srch');n.focus();n.setSelectionRange(p,p)}});
// Every button has a data-a="action" label; this decides what each action does
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const[a,x,y]=b.dataset.a.split(':');
 if(a==='home')return go('home');
 if(a==='go')return go(x);
 if(a==='flip'){ui.f=!ui.f;b.classList.toggle('flip',!!ui.f);return}
 if(a==='save'){const c=ui.cards[ui.q[0]];st.mine=st.mine.some(m=>m.w===c.w)?st.mine.filter(m=>m.w!==c.w):[...st.mine,{w:c.w,cls:c.cls,en:c.en}];save();return render()}
 if(a==='know'){const c=ui.cards[ui.q[0]];if(c.id&&!c.failed)callAI('review',{id:c.id,known:true});ui.q.shift();ui.k++;ui.f=0;return render()}
 if(a==='again'){const c=ui.cards[ui.q[0]];if(c.id&&!c.failed){c.failed=1;callAI('review',{id:c.id,known:false})}ui.q.push(ui.q.shift());ui.f=0;return render()}
 if(a==='deckretry'){ui={};return render()}
 if(a==='decksample'){ui={sample:1};return render()}
 if(a==='lq'){ui.a[+x]=+y;return render()}
 if(a==='tx'){e.preventDefault();ui.tx=!ui.tx;return render()}
 if(a==='play'){   // read the listening text aloud with the phone's Danish voice
  if(ui.p){stopAll();ui.p=0;return render()}
  try{const u=new SpeechSynthesisUtterance(TXT);u.lang='da-DK';u.rate=.95;const dv=speechSynthesis.getVoices().find(v=>/^da/i.test(v.lang));if(dv)u.voice=dv;
   u.onend=()=>{ui.p=0;if(location.hash==='#lyt')render()};speechSynthesis.cancel();speechSynthesis.speak(u);ui.p=1;ui.msg=dv?'Afspiller · Playing':'Ingen dansk stemme fundet: læs teksten · No Danish voice found, read the transcript'}
  catch(err){ui.msg='Lyd virker ikke her: læs teksten · Audio unavailable here, read the transcript';ui.tx=1}
  return render()}
 if(a==='gq'){ui.a=+x;if(ui.a===GQ[ui.g][1])ui.r++;return render()}
 if(a==='gnext'){ui.g++;ui.a=null;return render()}
 if(a==='tgo'){   // start / pause the 2-minute speaking timer
  if(ui.run){clearInterval(tm);tm=null;ui.run=0;return render()}
  if(ui.t===0)ui.t=120;ui.run=1;tm=setInterval(()=>{ui.t--;if(ui.t<=0){ui.t=0;ui.run=0;clearInterval(tm);tm=null;render();return}
   const c=document.querySelector('.ring .pr'),k=document.getElementById('clk');if(c){c.style.strokeDashoffset=565.5*(1-ui.t/120);k.textContent=`${Math.floor(ui.t/60)}:${String(ui.t%60).padStart(2,'0')}`}},1000);return render()}
 if(a==='trs'){clearInterval(tm);tm=null;ui.t=120;ui.run=0;return render()}
 if(a==='rate'){ui.r=+x;return render()}
 if(a==='topic'){ui.ti=(ui.ti+1)%TOPICS.length;return render()}
 if(a==='rewrite'){ui.res=null;return render()}
 if(a==='correct'){   // send the text to the AI for correction
  ui.busy=1;ui.res=null;render();
  callAI('correct',{text:st.draft||'',topic:TOPICS[ui.ti][0]}).then(res=>{ui.busy=0;ui.res=res;if(location.hash==='#skriv'){render();window.scrollTo(0,0)}});return}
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
