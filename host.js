// Laptop-Seite der Fernbedienung
(()=>{
if(!ONLINE||!window.supabase)return;
const cl=supabase.createClient(SB,SBKEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'host'}});
let ch=null,ok=false,last='',busy=false;
const qid=()=>view==='game'&&currentQuestion?currentQuestion.id:'';
const sig=()=>[view,roundIndex,questionIndex,r1Evaluated,r2Evaluated,r3Stage,r3Finished,r4Evaluated,shown,r5.phase,$('intro')?.querySelector('button').textContent].join();
function base(){const n=(currentQuestion.items||[]).length;return r4Base.length===n?r4Base:[...Array(n).keys()]}
// Ändert sich bei jedem neuen Spiel, damit die Fernbedienung alte Eingaben verwirft.
let game=Date.now();wrap('startNewGame',o=>{game=Date.now();o()});
function state(){
 const s={view,game,k:sig(),qid:qid(),teams:teams.map((t,i)=>({n:t.name,p:pt(t.score),tok:typeof teamTokenId==='function'?teamTokenId(t,i):''})),buttons:[],music:playing,paused:!!paused};
 if(!s.qid)return s;
 const q=currentQuestion,key=keyNow(),intro=$('intro');
 Object.assign(s,{key,round:roundIndex+1,no:questionIndex+1,of:currentList().length,q:$('questionText').textContent,letters:!!r1CorrectLetter()});
 s.solution=key==='r2'?fmt(q.answerValue)+' '+(q.unit||''):key==='r4'?(q.items||[]).map((x,i)=>(i+1)+'. '+x).join(' · '):q.answer;
 if(key==='r5'&&r5.phase==='stech')s.solution=questionBank.r5[3]?.answer||'mündlich';
 s.n=(q.items||[]).length;s.canPrev=!intro&&roundIndex!==4&&!!(roundIndex||questionIndex);s.canNext=!intro&&(roundIndex!==4||r5.phase==='done');
 s.buttons=intro?[intro.querySelector('button').textContent]:[...$('questionActions').querySelectorAll('button')].map(b=>b.textContent);
 if(key==='r1')Object.assign(s,{done:r1Evaluated,val:s.letters?r1Answers:r1Correct});
 if(key==='r2')Object.assign(s,{done:r2Evaluated,val:r2Estimates});
 if(key==='r3')Object.assign(s,{done:r3Finished,val:r3Solved});
 if(key==='r4'){const b=base();Object.assign(s,{done:r4Evaluated,open:shown,val:r4Orders.map((o,i)=>o[0]<0?'keine':r4Entered[i]?o.map(x=>L(b.indexOf(x))).join(''):'')})}
 if(key==='r5')Object.assign(s,{phase:r5.phase,tied:r5.tied,val:r5.phase==='bet'?r5.conf.map((c,i)=>c?r5.bets[i]:''):s.letters?r5.answers:r5.ok});
 s.isDone=key==='r5'?r5.phase==='done':key==='r3'?r3Finished||r3Solved.some(Boolean):!!s.done;
 return s}
function send(force){if(!ok)return;const s=state(),j=JSON.stringify(s);if(!force&&j===last)return;last=j;ch.send({type:'broadcast',event:'state',payload:s})}
function set(i,v){
 const key=keyNow();
 if(key==='r1'&&!r1Evaluated){if(r1CorrectLetter())assignR1Answer(i,v);else{r1Correct[i]=!!v;renderGame()}}
 if(key==='r2'&&!r2Evaluated){r2Estimates[i]=String(v);renderGame()}
 if(key==='r3'&&v)awardPuzzlePoint(i);
 if(key==='r4'&&shown&&!r4Evaluated){
  if(v==='keine'){if(r4Orders[i][0]>=0)toggleNoEntry(i)}
  else{const b=base(),a=String(v).toUpperCase().replace(/[^A-Z]/g,'').split('');
   if(a.length!==b.length||new Set(a).size!==b.length||a.some(c=>c.charCodeAt(0)-65>=b.length))return showToast(teams[i].name+': jeden Buchstaben genau einmal.');
   r4Orders[i]=a.map(c=>b[c.charCodeAt(0)-65]);r4Entered[i]=true;renderGame()}}
 if(key==='r5'){
  if(r5.phase==='bet'){r5.conf[i]=false;r5.bets[i]=String(v);r5Confirm(i)}
  else if(r5.phase==='stech')r5Tie(i);
  else if(r5.phase==='frage'||r5.phase==='mark'){if(r1CorrectLetter()){r5.cur=i;r5Answer(v)}else{r5.ok[i]=!!v;renderGame()}}}
 saveSoon()}
function run(c){
 remoteSeenAt=Date.now();if(typeof updateEmergencyNav==='function')updateEmergencyNav();
 if(c.t==='hello')return send(true);
 const sameGame=c.game===game;
 const sameQuestion=c.qid===qid();
 const isJump=c.t==='jump'&&Number.isInteger(c.r)&&c.r>=0&&c.r<5;
 const canNavigate=sameGame&&(c.k===sig()||(['next','prev','undo'].includes(c.t)&&sameQuestion));
 if(c.t==='music')toggleMusic();
 else if(c.t==='skip')skipMusic(c.d);
 else if(c.t==='restart')restartMusic();
 else if(c.t==='score')adjust(c.i,c.d);
 else if(view!=='game'||document.querySelector('dialog[open]'))return send(true);
 else if(c.t==='set'){if(c.qid===qid())set(c.i,c.v)}
 else if((canNavigate||(isJump&&(sameGame||sameQuestion)))&&!busy){busy=true;setTimeout(()=>busy=false,600);
  if(c.t==='btn')($('intro')?$('intro').querySelector('button'):$('questionActions').querySelectorAll('button')[c.i])?.click();
  else if(isJump)jumpToRound(c.r);
  else if(!$('intro')){if(c.t==='next')nextQuestion();if(c.t==='prev')prevQuestion();if(c.t==='undo')document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}))}}
 send(true)}
const toast=window.showToast;window.showToast=m=>{toast(m);if(ok)ch.send({type:'broadcast',event:'toast',payload:{m}})};
async function connect(){
 if(!session)return;
 try{await sb('rest/v1/settings?select=key&limit=1')}catch(e){}
 if(!session)return;
 await cl.realtime.setAuth(session.access);
 if(ch)return;
 ch=cl.channel('quiz',{config:{private:true}});
 ch.on('broadcast',{event:'cmd'},m=>run(m.payload)).subscribe(st=>{ok=st==='SUBSCRIBED';if(ok){send(true);toast('📱 Fernbedienung bereit')}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){cl.removeChannel(ch);ch=null}})}
connect();setInterval(connect,20000);setInterval(()=>send(),500);
})();
