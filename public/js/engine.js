const $=id=>document.getElementById(id);
const KEY="tamilChristmasPrototype.v1", other=t=>t==="A"?"B":"A", limit=q=>({100:30,200:45,300:60})[q.points], copy=x=>JSON.parse(JSON.stringify(x));
function fresh(){return {version:1,phase:"welcome",round:0,team:"A",starter:null,selectionResult:null,scores:{A:0,B:0},used:[],question:null,attempts:0,steal:false,remaining:0,deadline:null,outcome:"",revealed:false,finalFocus:null,marks:{A:[false,false,false,false,false],B:[false,false,false,false,false]},finalReveal:false,finalPosted:false,tieIndex:0,tieResolved:false,winner:null,history:[]}}
let s=fresh(),storageOK=true,spinner=null,noticeTimer;
function valid(x){return x&&x.version===1&&["welcome","rules","selection","selectionResult","intro","board","question","resolved","finalIntro","finale","finalScore","tie","winner"].includes(x.phase)&&Number.isInteger(x.round)&&x.round>=0&&x.round<5&&["A","B"].includes(x.team)&&["A","B"].every(k=>Number.isSafeInteger(x.scores?.[k])&&x.scores[k]>=0&&Array.isArray(x.marks?.[k])&&x.marks[k].length===5&&x.marks[k].every(v=>typeof v==="boolean"))&&Array.isArray(x.used)&&x.used.every(id=>bank.flat().some(q=>q.id===id))&&Array.isArray(x.history)&&Number.isFinite(x.remaining)&&x.remaining>=0&&[0,1].includes(x.tieIndex)&&([null,"A","B"].includes(x.winner))&&(x.question===null||bank.flat().some(q=>q.id===x.question))&&(!["question","resolved"].includes(x.phase)||bank[x.round].some(q=>q.id===x.question))&&(x.finalFocus===null||(Number.isInteger(x.finalFocus)&&x.finalFocus>=0&&x.finalFocus<finale.length))&&Number.isInteger(x.attempts)&&x.attempts>=0&&x.attempts<=2&&typeof x.steal==="boolean"&&typeof x.revealed==="boolean"&&typeof x.finalReveal==="boolean"&&typeof x.finalPosted==="boolean"&&typeof x.tieResolved==="boolean"&&typeof x.outcome==="string"&&x.used.length===new Set(x.used).size&&(x.phase!=="winner"||["A","B"].includes(x.winner))}
function ms(){return s.deadline===null?s.remaining:Math.max(0,s.deadline-Date.now())}
function snap(){const a=copy(s);a.remaining=ms();a.deadline=null;delete a.history;return a}
function record(){s.history.push(snap());if(s.history.length>80)s.history.shift()}
function save(){try{const a=copy(s);a.remaining=ms();a.deadline=null;localStorage.setItem(KEY,JSON.stringify(a));storageOK=true}catch{storageOK=false}}
try{const a=JSON.parse(localStorage.getItem(KEY)||"null");if(valid(a)){s=a;s.deadline=null;if(s.phase==="selection"){if(["A","B"].includes(s.selectionResult)){s.team=s.selectionResult;s.starter=s.selectionResult;s.phase="selectionResult"}else s.phase="rules"}}}catch{storageOK=false}
function toast(txt){document.querySelector(".toast")?.remove();const n=document.createElement("div");n.className="toast";n.textContent=txt;document.body.append(n);clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.remove(),2300)}
function act(fn,{history=true}={}){if(history)record();fn();save();render()}
function pause(){s.remaining=ms();s.deadline=null}
function timer(sec,run=false){s.remaining=sec*1000;s.deadline=run?Date.now()+s.remaining:null}
function timeAction(){if(ms()<=0)return;if(s.deadline!==null){pause()}else{s.deadline=Date.now()+s.remaining}save();render()}
function qNow(){return bank[s.round].find(x=>x.id===s.question)}
function played(){return bank[s.round].filter(q=>s.used.includes(q.id)).length}
function choose(id){if(s.phase!=="board"||s.used.includes(id)||played()>=6)return;const q=bank[s.round].find(x=>x.id===id);if(!q)return;act(()=>{s.phase="question";s.question=id;s.attempts=0;s.steal=false;s.outcome="";s.revealed=false;timer(limit(q))})}
function steal(){pause();s.steal=true;s.attempts=2;timer(30,true);s.outcome="";s.revealed=false}
function resolve(kind){pause();let q=qNow(),who=s.steal?other(s.team):s.team;if(kind==="correct"){let amt=s.steal?q.points/2:q.points;s.scores[who]+=amt;s.outcome="Team "+who+" +"+amt+" points"}else if(kind==="skip"){s.outcome="Skipped · 0 points"}else{s.outcome="No points awarded"}s.phase="resolved";s.revealed=kind!=="skip";if(!s.used.includes(q.id))s.used.push(q.id)}
// Sound preferences are local to this device, independent of scoring/Undo.
const AUDIO_KEY="tamilChristmasAudio.v1";
let audioPrefs={muted:false,volume:0.65}, activeAudio=null;
try{const pref=JSON.parse(localStorage.getItem(AUDIO_KEY)||"null");if(pref&&typeof pref.muted==="boolean"&&Number.isFinite(pref.volume))audioPrefs={muted:pref.muted,volume:Math.min(1,Math.max(0,pref.volume))}}catch{}
// Uploaded soundtrack is a separate, optional audio channel.
const MUSIC_KEY="tamilChristmasMusic.v1";
let musicPrefs={muted:false,paused:false,volume:0.20},musicTrack=null,musicPlaying=false,musicUnlocked=false,musicBlocked=false,musicDucked=false,duckTimeout=null,fadeInterval=null;
try{const pref=JSON.parse(localStorage.getItem(MUSIC_KEY)||"null");if(pref&&typeof pref.muted==="boolean"&&typeof pref.paused==="boolean"&&Number.isFinite(pref.volume))musicPrefs={muted:pref.muted,paused:pref.paused,volume:Math.min(1,Math.max(0,pref.volume))}}catch{}
function musicTarget(){
 const factor=s.phase==="selection"?0:["question","tie","finale","finalScore"].includes(s.phase)?0.45:s.phase==="winner"?1.5:1;
 return musicPrefs.paused||musicPrefs.muted?0:Math.min(1,musicPrefs.volume*factor)*(musicDucked?0.18:1)
}
function applyMusicGain(immediate=false){
 if(!musicTrack)return;
 clearInterval(fadeInterval);fadeInterval=null;
 const target=musicTarget();
 if(immediate||Math.abs(musicTrack.volume-target)<0.005){musicTrack.volume=target;return}
 const track=musicTrack,start=track.volume;let step=0;
 fadeInterval=setInterval(()=>{if(musicTrack!==track){clearInterval(fadeInterval);fadeInterval=null;return}step++;track.volume=start+(target-start)*Math.min(1,step/8);if(step>=8){clearInterval(fadeInterval);fadeInterval=null}},40)
}
function updateMusicUI(){
 const m=$("muteMusic"),v=$("musicVolume"),l=$("musicVolumeLabel"),b=$("toggleMusic"),status=$("musicStatus");
 if(m)m.checked=musicPrefs.muted;if(v)v.value=Math.round(musicPrefs.volume*100);if(l)l.textContent=Math.round(musicPrefs.volume*100)+"%";
 if(b)b.textContent=musicPrefs.paused?"Resume music":musicPlaying?"Pause music":"Start music";
 if(status)status.textContent=musicPrefs.paused?"Paused by host.":musicBlocked?"Browser blocked playback. Press Start music.":musicPrefs.muted?"Muted.":musicPlaying?"Looping · volume adjusts by game stage.":"Starts on the first game interaction."
}
function startMusic(){
 if(!musicUnlocked||musicPrefs.paused||musicPlaying||!audioAssets.background)return;
 try{
  if(!musicTrack){musicTrack=new Audio(audioAssets.background);musicTrack.loop=true;musicTrack.preload="auto";musicTrack.onerror=()=>{musicPlaying=false;musicBlocked=true;updateMusicUI()}}
  musicTrack.volume=musicTarget();musicPlaying=true;musicBlocked=false;
  const p=musicTrack.play();p?.catch(()=>{musicPlaying=false;musicBlocked=true;updateMusicUI()})
 }catch{musicPlaying=false;musicBlocked=true}
 updateMusicUI()
}
function unlockMusic(){musicUnlocked=true;startMusic()}
function setMusicPrefs(next){
 musicPrefs={...musicPrefs,...next};try{localStorage.setItem(MUSIC_KEY,JSON.stringify(musicPrefs))}catch{}
 if(musicPrefs.paused){clearInterval(fadeInterval);fadeInterval=null;if(musicTrack)musicTrack.pause();musicPlaying=false}
 else{startMusic();applyMusicGain(musicPrefs.muted)}
 updateMusicUI()
}
function setMusicDuck(value){musicDucked=value;applyMusicGain(value)}
function releaseDuck(effect){if(activeAudio!==effect)return;clearTimeout(duckTimeout);duckTimeout=null;setMusicDuck(false)}
function setAudioPrefs(next){audioPrefs={...audioPrefs,...next};try{localStorage.setItem(AUDIO_KEY,JSON.stringify(audioPrefs))}catch{}if(activeAudio){activeAudio.volume=audioPrefs.volume;if(audioPrefs.muted||audioPrefs.volume===0){activeAudio.pause();releaseDuck(activeAudio)}}updateAudioSettings()}
function updateAudioSettings(){const mute=$("muteSound"),vol=$("soundVolume"),lbl=$("volumeLabel");if(mute)mute.checked=audioPrefs.muted;if(vol)vol.value=Math.round(audioPrefs.volume*100);if(lbl)lbl.textContent=Math.round(audioPrefs.volume*100)+"%"}
function playEffect(kind){if(audioPrefs.muted||audioPrefs.volume===0||typeof audioAssets==="undefined"||!audioAssets[kind])return;try{if(activeAudio)activeAudio.pause();clearTimeout(duckTimeout);const effect=new Audio(audioAssets[kind]);activeAudio=effect;effect.volume=audioPrefs.volume;effect.onended=()=>releaseDuck(effect);effect.onerror=()=>releaseDuck(effect);if(musicPlaying){setMusicDuck(true);duckTimeout=setTimeout(()=>releaseDuck(effect),6500)}const played=effect.play();played?.catch(()=>releaseDuck(effect));}catch{setMusicDuck(false)}}
function feedback(kind){playEffect(kind);if(kind==="incorrect"&&typeof document.body.animate==="function"&&!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){$("main").animate([{transform:"translateX(0)"},{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"translateX(0)"}],{duration:230,easing:"ease-out"})}}
function answer(kind){if(s.phase!=="question")return;if(s.deadline!==null&&ms()<=0){expire();return}act(()=>{if(kind==="correct"||kind==="skip")resolve(kind);else if(s.steal)resolve("incorrect");else{++s.attempts;if(s.attempts===2)steal()}});if(kind==="correct"||kind==="incorrect")feedback(kind)}
function expire(){if(s.phase==="question"){act(()=>{if(s.steal)resolve("incorrect");else steal()})}else if(s.phase==="finale"){act(()=>{pause();s.phase="finalScore";s.finalFocus=null})}else if(s.phase==="tie"){pause();save();render()}}
function advance(){if(s.phase!=="resolved")return;act(()=>{s.team=other(s.team);s.phase="board";s.question=null;s.steal=false;s.attempts=0;s.revealed=false;s.outcome="";timer(0)})}
function endRound(){if(s.phase!=="board"||![4,6].includes(played()))return;act(()=>{if(s.round===4)s.phase="finalIntro";else{s.round++;s.phase="intro"}})}
function undo(){if(!s.history.length)return;clearTimeout(spinner);let hist=s.history.slice();let old=hist.pop();let candidate={...old,history:hist,deadline:null};if(!valid(candidate)){s.history=hist;save();render();toast("Invalid undo snapshot discarded");return}s=candidate;if(s.phase==="selection"){if(["A","B"].includes(s.selectionResult)){s.team=s.selectionResult;s.starter=s.selectionResult;s.phase="selectionResult"}else s.phase="rules"};save();render();toast("Previous action restored · timer paused")}
function drawTeam(){return (crypto.getRandomValues(new Uint32Array(1))[0]&1)===0?"A":"B"}
function finishSelection(){if(s.phase!=="selection")return;s.team=s.selectionResult;s.starter=s.selectionResult;s.phase="selectionResult";save();render()}
let rollFace="A";
function startSelection(){if(s.phase!=="rules")return;let outcome;try{outcome=drawTeam()}catch{toast("Secure random draw unavailable. Try another browser.");return}record();s.selectionResult=outcome;s.phase="selection";rollFace="A";save();render();const delays=[90,90,90,90,90,90,90,90,90,110,130,150,170,200,240,300,370,460,550,690];let i=0;function step(){if(s.phase!=="selection")return;rollFace=other(rollFace);const el=$("rollFace");if(el){el.textContent="TEAM "+rollFace;el.className="roll-value roll-"+rollFace}const stage=$("rollStage");if(stage)stage.dataset.face=rollFace;if(i<delays.length)spinner=setTimeout(step,delays[i++]);else finishSelection()}if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)spinner=setTimeout(finishSelection,350);else spinner=setTimeout(step,delays[i++])}
function finalStart(){act(()=>{s.phase="finale";s.finalFocus=null;s.finalReveal=false;s.finalPosted=false;timer(120)})}
function postFinal(){if(s.phase!=="finalScore"||s.finalPosted)return;act(()=>{for(let t of ["A","B"])s.scores[t]+=s.marks[t].filter(Boolean).length*100;s.finalPosted=true;s.finalReveal=false;if(s.scores.A===s.scores.B){s.phase="tie";s.tieIndex=0;timer(30)}else{s.winner=s.scores.A>s.scores.B?"A":"B";s.phase="winner";timer(0)}})}
function tieWinner(t){if(s.phase!=="tie")return;act(()=>{pause();s.winner=t;s.tieResolved=true;s.revealed=false;s.phase="winner"});playEffect("correct")}
function tieReserve(){if(s.phase!=="tie"||s.tieIndex!==0)return;act(()=>{s.tieIndex=1;s.revealed=false;timer(30)})}
function extend(){if(s.phase==="tie"&&ms()===0)act(()=>timer(15,true))}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const btn=(text,action,cls="",disabled=false)=>'<button class="'+cls+'" data-act="'+action+'"'+(disabled?" disabled":"")+'>'+text+'</button>';
const hero=(k,en,ta,desc="")=>'<div class="hero"><div class="kicker">'+k+'</div><h1>'+en+'</h1><h2 lang="ta">'+ta+'</h2><p>'+desc+'</p></div>';
const fmt=x=>{let z=Math.ceil(x/1000);return String(Math.floor(z/60)).padStart(2,"0")+":"+String(z%60).padStart(2,"0")};
const timerHTML=()=>'<div class="timer-frame"><span class="timer" id="timer">'+fmt(ms())+'</span><div class="time-track"><div id="timeFill"></div></div></div>';
const svg=(view,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" role="img" aria-label="Visual puzzle">'+body+'</svg>';
const txt=(x,y,t,size=26)=>'<text x="'+x+'" y="'+y+'" fill="#fff5e5" text-anchor="middle" font-size="'+size+'">'+t+'</text>';
function answerVisible(q){return (s.phase==="resolved"&&s.question===q.id&&s.revealed)||(s.phase==="finalScore"&&s.finalReveal&&q.id.startsWith("GF"))||(s.tieResolved&&s.revealed&&q.id===ties[s.tieIndex].id)}
const sceneHighlights={"SR01":[1536,1024,[402,876,155,112]],"SR02":[1536,1024,[1010,565,268,218]],"SR03":[1536,1024,[500,225,222,215],[1030,225,225,215]],"SR04":[1536,1024,[688,580,560,310]],"SR05":[1536,1024,[505,345,150,178],[921,218,275,200],[1085,693,340,234]],"SR06pair":[2172,724,[1234,156,94,105],[1241,349,51,95],[1468,163,65,65],[2001,247,141,133]],"GF04":[1536,1024,[762,151,88,97],[1040,800,175,173]]};
function annotatedPhoto(k){
 const [w,h,...regions]=sceneHighlights[k];
 return '<svg class="scene-annotated" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Highlighted answer"><image width="'+w+'" height="'+h+'" href="'+visualAssets[k]+'"/><g class="highlight-rings" fill="none" stroke="#ffe66a" stroke-width="9" stroke-linecap="round">'+regions.map(([x,y,rx,ry])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"/>').join("")+'</g></svg>';
}
function gallery(q,mini=false){
if(typeof visualAssets==="undefined")return "";
const reveal=answerVisible(q);
const photos={
 TN01:['top','@string'],TN02:['vhs','tv'],TN03:['cassette','pencil'],TN04:['ammi','mixer'],
 TN05:['phone',reveal?'card':'@card','@route'],TN06:['map','address','camera','@gallery','gps','contacts'],
 WT02:[reveal&&visualAssets.zipfull?'zipfull':'zip'],WT03:['maple'],WT04:[reveal&&visualAssets.jackfull?'jackfull':'jack'],
 WT05:['press',reveal?'idiyappam':'pressfull'],WT06:['dynamo','dynfull'],
 SR01:['SR01'],SR02:['SR02'],SR03:['SR03'],SR04:['SR04'],SR05:['SR05'],SR06:['SR06pair'],
 CD01:['ladle','broom','mat'],CD03:['eraser','bands','tyre'],CD04:['mitt','thermos','coat'],CD05:['cooker','kettle','train'],CD06:['fish','chilli','raisins'],
 GF01:['lamp'],GF02:['scraper'],GF04:['GF04'],GF05:['spoon','mirror','pond']};
 const items=photos[q.id];if(!items||typeof visualAssets==="undefined"||items.some(k=>!k.startsWith("@")&&!visualAssets[k]))return "";
 const custom={
 "@string":'<svg viewBox="0 0 200 160" aria-label="Clue"><path d="M20 125C100 160 190 115 155 45S35 10 35 74S146 127 155 66S60 28 60 77S116 110 127 77" stroke="#caa471" stroke-width="8" fill="none" stroke-linecap="round"/></svg>',
 "@card":'<div class="masked-card"><i></i><i></i><i></i></div>',
 "@route":'<div class="route-clue">🇨🇦<span>↔</span>🇱🇰</div>',
 "@gallery":'<div class="photo-phone"><div class="photo-grid">'+['map','top','ammi','tv','camera','mixer'].filter(k=>visualAssets[k]).map(k=>'<img src="'+visualAssets[k]+'" alt="">').join("")+'</div></div>'};
 let cls="photo-gallery count-"+items.length+(mini?" mini-gallery":"")+(q.id==="TN06"?" matching-gallery":"")+(q.id==="SR06"?" differences":"");
 let html=items.map((k,i)=>{
   let label=q.id==="TN06"?["1","2","3","A","B","C"][i]:q.id==="SR06"?"":"";
   let cl="photo-tile"+(q.id==="WT05"&&i===1&&!reveal?" progressive":"");
   let crop=(!reveal&&q.id==="WT04")?" crop-jack":(!reveal&&q.id==="WT05"&&i===0)?" crop-press":q.id==="GF02"?" crop-scraper":"";
   let image=k.startsWith("@")?custom[k]:'<img class="clue-image'+crop+'" src="'+visualAssets[k]+'" alt="Visual clue '+(i+1)+'">';
   if(!reveal&&k==="press"&&q.id==="WT05")image='<svg class="photo-crop" viewBox="325 645 282 280" role="img" aria-label="Visual clue"><image width="1080" height="932" href="'+visualAssets[k]+'"/></svg>';
   if(k==="scraper"&&!reveal)image='<svg class="photo-crop" viewBox="140 310 310 420" role="img" aria-label="Visual clue"><image width="583" height="1600" href="'+visualAssets[k]+'"/></svg>';
   if(reveal&&sceneHighlights[k])image=annotatedPhoto(k);
   return '<div class="'+cl+'"'+(q.id==="WT05"&&i===1&&!reveal?' id="secondAngle"'+(s.steal||ms()<=35000?'':' hidden'):'')+'>'+image+(label?'<span class="photo-label"'+(reveal&&q.id==="TN06"?' style="background:'+["#7e2934","#356b44","#2a558a","#2a558a","#7e2934","#356b44"][i]+'"':'')+'>'+label+'</span>':'')+'</div>';
 }).join("");
 return '<div class="'+cls+'">'+html+'</div>'
}

function visual(q,mini=false){
let g=gallery(q,mini);if(g)return g;
const solved=answerVisible(q);
let a=q.art, v="";
if(typeof visualAssets!=="undefined"&&visualAssets[q.id])return '<img class="clue-image" alt="Question clue" src="'+visualAssets[q.id]+'">';
const rect=(x,y,w,h,fill="#122f2a",stroke="#c7ab76")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
if(a==="sequence"){v=svg("0 0 600 120",["star","bell","gift","star","bell",solved?"gift":"?"].map((x,i)=>{let n=55+i*98;let art=x==="star"?'<path d="M0 -24L7 -7H24L11 5L15 24L0 13L-15 24L-11 5L-24 -7H-7Z" fill="#c7ab76"/>':x==="bell"?'<path d="M-18 14L-12 3V-9Q-12 -23 0 -23Q12 -23 12 -9V3L18 14Z" fill="#c7ab76"/><circle cy="19" r="5" fill="#c7ab76"/>':x==="gift"?'<rect x="-20" y="-15" width="40" height="37" rx="2" fill="#6e2e3e" stroke="#c7ab76"/><path d="M0 -15V22M-20 -2H20M0 -15Q-30 -36 -14 -15Q0 -9 0 -15Q30 -36 14 -15Q0 -9 0 -15" fill="none" stroke="#c7ab76" stroke-width="3"/>':txt(0,14,"?",40);return rect(n-43,17,86,86)+'<g transform="translate('+n+' 60)">'+art+'</g>'}).join(""))}
else if(a==="kolam"){v=svg("0 0 360 240",["◇","○","△","○","✦","○","▽","○",solved?"◇":"?"].map((x,i)=>txt(95+i%3*85,55+Math.floor(i/3)*63,x,46)).join("")+txt(180,233,"A ◇    B ○    C △",17))}
else if(a==="snacks"){let rows=[["m","m","m","18"],["m","l","l","14"],["l","v","v","10"],["m","l","v",solved?"13":"?"]];let b="";rows.forEach((r,i)=>{let y=30+i*50;r.slice(0,3).forEach((x,j)=>{let k=90+j*80;b+='<g transform="translate('+k+' '+y+')">'+(x==="m"?'<path d="M0 0C-9 0 -8 -12 3 -11C17 -9 12 13 -2 12C-19 11 -19 -19 2 -20C26 -21 28 22 0 22" stroke="#c79343" stroke-width="5" fill="none" stroke-linecap="round"/>':x==="l"?'<circle r="18" fill="#dfa044"/><circle cx="-7" cy="-6" r="4" fill="#efbe6f"/><circle cx="7" cy="6" r="4" fill="#efbe6f"/>':'<circle r="12" stroke="#aa6b32" stroke-width="13" fill="none"/>')+'</g>';if(j<2)b+=txt(k+40,y+8,"+",24)});b+=txt(310,y+8,"=",24)+txt(370,y+8,r[3],29)});v=svg("0 0 440 220",b)}
else if(a==="tray"){v=svg("0 0 360 240",'<circle cx="180" cy="113" r="94" fill="#122f2a" stroke="#c7ab76" stroke-width="3"/><path d="M180 19V207M86 113H274" stroke="#c7ab76"/>'+txt(180,62,solved?"D · 🍌":"A · 🍵",24)+txt(226,120,solved?"A · 🍵":"B · 🍎",22)+txt(180,172,solved?"B · 🍎":"C · 🍪",24)+txt(132,120,solved?"C · 🍪":"D · 🍌",22)+'<path d="M288 34Q329 78 310 133l-12 -14m12 14 12 -15" stroke="#c7ab76" stroke-width="3" fill="none"/>'+txt(315,70,"90°",15))}
else if(a==="squares"){let b=rect(90,10,180,180);for(let i=1;i<3;i++)b+='<path d="M'+(90+60*i)+' 10V190 M90 '+(10+60*i)+'H270" stroke="#c7ab76" stroke-width="3"/>';v=svg("0 0 360 200",b)}
else if(a==="route"){let b="";for(let i=0;i<16;i++){let x=100+i%4*48,y=10+Math.floor(i/4)*48;b+=rect(x,y,44,44,i===5?"#6e2e3e":"#122f2a");if(solved)b+=txt(x+22,y+28,["1","1","1","1","1","×","1","2","1","1","2","4","1","2","4","8"][i],25);else if([0,5,15].includes(i))b+=txt(x+22,y+28,({0:"G",5:"×",15:"T"})[i],25)}v=svg("0 0 390 210",b+txt(45,45,"Gift",15)+txt(344,184,"Tree",15))}
else if(a==="triangles"){v=svg("0 0 300 200",'<path d="M150 15L50 185H250Z M100 100H200 M150 15V185" stroke="#c7ab76" stroke-width="3" fill="#122f2a"/>')}
else if(a==="oddgift"){let b="";let shapes=[[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[0,1]],[[1,0],[1,1],[1,2],[0,2]],[[0,0],[1,0],[1,1],[1,2]]];shapes.forEach((cells,i)=>{let x=20+i*100;b+=rect(x,15,88,105);cells.forEach(c=>b+=rect(x+12+c[0]*22,25+c[1]*22,21,21,"#c7ab76","#122f2a"));b+=txt(x+44,150,"ABCD"[i],21)});v=svg("0 0 430 160",b)}
else if(a==="balance"){let b="";[["A","B"],["C","A"],["B","D"]].forEach((p,i)=>{let x=70+i*125;b+='<g transform="translate('+x+' 75)"><path d="M0 -14L-10 34H10Z" fill="#c7ab76"/><path d="M-39 8L39 -8 M-39 8V35 M39 -8V19 M-54 35H-24 M24 19H54" stroke="#c7ab76" stroke-width="3" fill="none"/><circle cx="-39" cy="22" r="12" fill="#285244" stroke="#c7ab76"/><circle cx="39" cy="6" r="12" fill="#6e2e3e" stroke="#c7ab76"/>'+txt(-39,27,p[0],14)+txt(39,11,p[1],14)+'</g>'});v=svg("0 0 390 125",b)}
else if(q.id==="WT01"){v=svg("0 0 300 180",'<path d="M157 17L220 76L157 123L94 76Z" fill="#c7ab76"/><path d="M157 121Q127 141 154 153Q178 166 150 176 M104 91Q85 137 35 165" stroke="#c7ab76" stroke-width="3" fill="none"/>')}
else if(a==="twelve"){let b="";for(let i=0;i<12;i++)b+='<ellipse cx="'+(30+(i%4)*18)+'" cy="'+(40+Math.floor(i/4)*23)+'" rx="7" ry="10" fill="#fff5e5"/>';b+='<circle cx="200" cy="62" r="48" stroke="#c7ab76" stroke-width="3" fill="none"/>';for(let i=1;i<=12;i++){let r=i*Math.PI/6;b+=txt(200+34*Math.sin(r),67-34*Math.cos(r),i,11)}b+='<path d="M200 62V35M200 62L218 70" stroke="#fff5e5" stroke-width="3"/>';for(let i=0;i<12;i++)b+=rect(285+i%3*29,20+Math.floor(i/3)*23,25,18);v=svg("0 0 390 125",b)}
else v='<div class="placeholder"><div class="diamond">◇</div><strong>Visual asset pending</strong><small>'+q.id+' · Clue unavailable</small>'+(q.id==="WT05"&&!mini?'<small id="progressHint">Second view appears after 25 seconds of the regular timer.</small>':'')+'</div>';
return v}
function questionBody(q,{side=false}={}){return '<div class="qbody '+(side?"side":"")+'"><div class="visual">'+visual(q)+'</div><div class="qtext"><h2>'+esc(q.en)+'</h2><p lang="ta">'+esc(q.ta)+'</p></div></div>'}
const solutionNotes={
 PT01:["Star → bell → gift, repeated.","நட்சத்திரம் → மணி → பரிசு, மீண்டும்."],
 PT02:["Opposite corners are the same after a half turn.","அரை சுற்று சுற்றினால் எதிர் மூலைகள் ஒன்றாக இருக்கும்."],
 PT03:["Murukku = 6 · Laddu = 4 · Vadai = 3. 6 + 4 + 3 = 13.","முறுக்கு = 6 · லட்டு = 4 · வடை = 3."],
 PT04:["The left-hand item moves to the top after a clockwise quarter turn.","வலப்பக்கமாகச் சுற்றினால் இடப்பக்கப் பொருள் மேலே வரும்."],
 PT05:["9 one-cell squares + 4 two-cell squares + 1 three-cell square.","9 சிறிய + 4 நடுத்தர + 1 பெரிய சதுரம்."],
 PT06:["Each square shows the number of ways to reach it from above or left.","மேலிருந்து அல்லது இடமிருந்து ஒவ்வொரு கட்டத்தையும் அடையும் வழிகளின் எண்ணிக்கை."],
 TN06:["Matching labels share the same colour.","பொருந்தும் எண்களும் எழுத்துகளும் ஒரே நிறத்தில் உள்ளன."]};
function result(q){return '<div class="result"><p>'+esc(s.outcome||"Answer / விடை")+'</p>'+(s.revealed?'<h2>'+esc(q.answer)+'</h2><p lang="ta">'+esc(q.answerTa)+'</p>'+(solutionNotes[q.id]?'<div class="solution-note">'+esc(solutionNotes[q.id][0])+'<br><span lang="ta">'+esc(solutionNotes[q.id][1])+'</span></div>':''):'<h2>Answer concealed / விடை மறைக்கப்பட்டுள்ளது</h2>')+'</div>'}
let previousScores={A:null,B:null};
function render(){
let phase=s.phase,active=phase==="question"?(s.steal?other(s.team):s.team):["board","intro","selectionResult"].includes(phase)?s.team:null;
let name=roundNames[s.round];let stat=["welcome","rules","selection","selectionResult"].includes(phase)?"Tamil Christmas Game Show":phase.startsWith("final")?"Grand finale":phase==="tie"?"Tie-breaker":phase==="winner"?"Final result":name[0];let sub=phase==="tie"?"சமநிலைப் புதிர்":phase.startsWith("final")?"கிறிஸ்துமஸ் நினைவுப் பெட்டி":phase==="winner"?"இறுதி முடிவு":phase==="welcome"||phase==="rules"||phase==="selection"||phase==="selectionResult"?"தமிழ் • English":name[1]+" · "+(s.round+1)+"/5";
$("top").innerHTML=["A","B"].map(t=>'<div class="team '+(t==="B"?"b ":"")+(active===t?"active ":"")+(previousScores[t]!==null&&previousScores[t]!==s.scores[t]?"score-change":"")+'"><span>TEAM '+t+'<br><small>அணி '+t+'</small></span><span class="score" id="score'+t+'">'+s.scores[t].toLocaleString("en-CA")+'</span></div>').join('<div class="status">'+stat+'<small lang="ta">'+sub+'</small></div>');
previousScores={...s.scores};document.body.dataset.phase=phase;let body="",controls="";
if(phase==="welcome"){body=hero("TAMIL • ENGLISH","CHRISTMAS GAME SHOW","கிறிஸ்துமஸ் விளையாட்டு நிகழ்ச்சி","Two generations. Two teams. One Christmas celebration.");controls=btn("Start / தொடங்கலாம்","welcome","primary")}
else if(phase==="rules"){body=hero("How to play","Rules","விதிகள்")+'<div class="rules">'+[100,200,300].map(p=>'<div class="rule"><strong>'+p+' pts</strong><p>'+limit({points:p})+'s · steal '+p/2+'</p><p>'+({100:"Easy / எளிது",200:"Medium / நடுத்தரம்",300:"Hard / கடினம்"})[p]+'</p></div>').join("")+'</div><div class="ruletext">Two attempts within the same countdown. Then the other team gets one 30-second steal.<br>ஒரே நேரத்தில் இரண்டு வாய்ப்புகள். பிறகு எதிர் அணிக்கு 30 வினாடிகளில் ஒரு வாய்ப்பு.<br>Answer verbally in either language. No deductions. / தமிழிலோ ஆங்கிலத்திலோ விடை சொல்லலாம். புள்ளிகள் குறைக்கப்படாது.</div>';controls=btn("Select starting team","selectStart","primary")}
else if(phase==="selection"){body='<div class="roll-stage" id="rollStage" data-face="'+rollFace+'"><div class="kicker">Starting team draw / தொடங்கும் அணி</div><div class="roll-wheel"><div class="roll-pointer"></div><div class="roll-halo"></div><div class="roll-value roll-'+rollFace+'" id="rollFace">TEAM '+rollFace+'</div></div><div class="roll-teams"><span>TEAM A · 50%</span><span>TEAM B · 50%</span></div></div>'}
else if(phase==="selectionResult"){body='<div class="roll-reveal"><div class="kicker">The draw is complete / தேர்வு முடிந்தது</div><div class="reveal-medallion">★</div>'+hero("50 / 50 draw","TEAM "+s.team+" STARTS","அணி "+s.team+" தொடங்குகிறது")+'</div>';controls=btn("Round 1 / முதல் சுற்று","startRound","primary")}
else if(phase==="intro"){body=hero("Round "+(s.round+1)+" of 5",name[0],name[1],["Recognise familiar objects and experiences. / பழக்கமான பொருட்களையும் அனுபவங்களையும் கண்டுபிடியுங்கள்.","Identify hidden objects. / மறைந்திருக்கும் பொருட்களைக் கண்டுபிடியுங்கள்.","Solve visual puzzles. / படப் புதிர்களை விடுவியுங்கள்.","Spot unexpected mistakes. / தவறான விஷயங்களைக் கண்டுபிடியுங்கள்.","Find the shared connection. / பொதுவான தொடர்பைக் கண்டுபிடியுங்கள்."][s.round]);controls=btn("Question board / அடுத்து","board","primary")}
else if(phase==="board"){let n=played();body='<div class="roundinfo">Team '+s.team+' chooses · அணி '+s.team+' தேர்வு செய்யலாம்</div><div class="grid">'+[0,2,4,1,3,5].map(i=>{let q=bank[s.round][i],used=s.used.includes(q.id);return '<button class="tile '+(used?"used":"")+'" data-act="choose:'+q.id+'" '+(used?"disabled":"")+'><span>'+({100:"EASY / எளிது",200:"MEDIUM / நடுத்தரம்",300:"HARD / கடினம்"})[q.points]+'</span><strong>'+q.points+'</strong><span>'+(used?"Played / முடிந்தது":limit(q)+" seconds · "+(i%2+1))+'</span></button>'}).join("")+'</div><div class="roundinfo">'+n+' / 4 core slots · '+Math.max(0,n-4)+' / 2 optional slots</div>'+(n===4?'<div class="notice">Core complete — finish round or play the remaining pair.</div>':n===5?'<div class="notice">One optional slot remains to balance turns.</div>':'');controls=btn(s.round===4?"Grand finale":"End round / அடுத்த சுற்று","endRound","primary",![4,6].includes(n))}
else if(phase==="question"||phase==="resolved"){let q=qNow(),live=phase==="question",left=s.steal?1:2-s.attempts;body='<div class="question"><div class="qhead"><span>'+q.id+' · '+(s.steal?"OPEN STEAL / புள்ளிகள் பெற இன்னொரு வாய்ப்பு":q.points+" points")+'</span>'+timerHTML()+(live?'<span class="attempts">Attempts / வாய்ப்புகள் '+Array.from({length:s.steal?1:2},(_,i)=>'<i class="dot '+(i>=left?"spent":"")+'"></i>').join("")+'</span>':'')+'</div>'+questionBody(q,{side:(!live&&!["SR05","SR06","TN06"].includes(q.id))||["PT03","PT04","PT05","PT06"].includes(q.id)})+(!live?result(q):"")+'</div>';if(live)controls=btn(s.deadline===null?"Start / Resume":"Pause","timer","primary")+btn("Correct","correct","correct")+btn("Incorrect","incorrect","danger")+btn("Skip","skip");else controls=(s.revealed?"":btn("Reveal / விடை","reveal"))+btn("Next question","advance","primary")}
else if(phase==="finalIntro"){body=hero("Grand finale","The Christmas Time Capsule","கிறிஸ்துமஸ் நினைவுப் பெட்டி","Five clues · 120 seconds · 500 points per team")+'<p class="ruletext">Both teams solve all five. Answers are collected verbally after time expires.<br>இரு அணிகளும் ஐந்து புதிர்களையும் தீர்க்க வேண்டும். நேரம் முடிந்ததும் விடைகளைச் சொல்லுங்கள்.</p>';controls=btn("Open finale","finalStart","primary")}
else if(phase==="finale"){body='<div class="question"><div class="qhead">'+timerHTML()+'<span>Both teams · 100 points per clue</span></div>'+(s.finalFocus===null?'<div class="finaloverview">'+finale.map((q,i)=>'<button class="finaltile" data-act="focus:'+i+'"><strong>Clue '+(i+1)+'</strong>'+visual(q,true)+'<span class="mini">'+esc(q.en)+'</span><span class="mini" lang="ta">'+esc(q.ta)+'</span></button>').join("")+'</div>':questionBody(finale[s.finalFocus],{side:true}))+'</div>';controls=btn(s.deadline===null?"Start / Resume":"Pause","timer","primary")+btn("Overview","overview","",s.finalFocus===null)+btn("Collect answers early","collect")}
else if(phase==="finalScore"&&s.finalReveal&&Number.isInteger(s.finalFocus)&&finale[s.finalFocus]){let q=finale[s.finalFocus];body='<div class="question"><div class="qhead"><span>'+q.id+' · Answer / விடை</span></div>'+questionBody(q,{side:true})+'<div class="result"><h2>'+esc(q.answer)+'</h2><p lang="ta">'+esc(q.answerTa)+'</p></div></div>';controls=btn("Back to scores / புள்ளிகள்","overview","primary")}
else if(phase==="finalScore"){body='<div class="panel"><h2>Collect answers / விடைகள்</h2><p class="asset-note">Alternate first team for each clue. Confirm all answers before revealing.</p><table class="scoretable"><thead><tr><th>Clue / first team</th><th>Team A</th><th>Team B</th></tr></thead><tbody>'+finale.map((q,i)=>'<tr><td>'+q.id+' · '+(i%2?"B":"A")+' first'+(s.finalReveal?'<br><strong>'+esc(q.answer)+'</strong><br>'+esc(q.answerTa)+'<br>'+btn('Review image','focus:'+i):'')+'</td>'+["A","B"].map(t=>'<td><button data-act="mark:'+t+':'+i+'" aria-pressed="'+s.marks[t][i]+'">'+(s.marks[t][i]?"✓ +100":"0 / Mark correct")+'</button></td>').join("")+'</tr>').join("")+'</tbody></table><div class="row"><p>A: +'+s.marks.A.filter(Boolean).length*100+'</p><p>B: +'+s.marks.B.filter(Boolean).length*100+'</p></div></div>';controls=btn("Reveal answers","finalReveal","",s.finalReveal)+btn("Confirm finale points","postFinal","primary")}
else if(phase==="tie"){let q=ties[s.tieIndex];body='<div class="question"><div class="qhead">'+timerHTML()+'<span>Sudden death · '+q.id+'</span></div>'+questionBody(q,{side:true})+(s.revealed?result(q):'')+'</div>';controls=btn(s.deadline===null?"Start / Resume":"Pause","timer","primary",ms()===0)+btn("Team A wins","tieA","correct")+btn("Team B wins","tieB","correct")+btn("Extend +15s","extend","",ms()>0)+btn("Reserve (simultaneous)","reserve","",s.tieIndex!==0)}
else if(phase==="winner"){body='<div class="confetti" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--i:'+i+'"></i>').join("")+'</div><div class="winner">'+hero("Merry Christmas · இனிய கிறிஸ்துமஸ் வாழ்த்துகள்","TEAM "+s.winner+" WINS","அணி "+s.winner+" வெற்றி!","Final score: "+s.scores.A+" — "+s.scores.B)+'</div>';body+=(s.tieResolved&&s.revealed?result(ties[s.tieIndex]):"");controls=(s.tieResolved?btn("Reveal tie-breaker answer","reveal","",s.revealed):"")+btn("Play again","restart","primary")}
$("main").className="main "+(["welcome","intro","finalIntro","winner"].includes(phase)?"intro":"");$("main").innerHTML=body;
$("bar").innerHTML='<div class="tools">'+controls+'</div><span class="spacer"></span><span class="tag">OFFLINE</span>'+btn("Undo","undo","",!s.history.length)+btn("Settings","settings","",phase==="selection")+btn("Full screen","fullscreen");
updateClock();applyMusicGain();updateMusicUI();
}
function updateClock(){let fill=$("timeFill");if(fill){let seconds=s.phase==="finale"?120:s.phase==="tie"?30:s.question?(s.steal?30:limit(qNow())):30;fill.style.width=Math.min(100,Math.max(0,ms()/(seconds*1000)*100))+"%"}let el=$("timer");if(el){el.textContent=fmt(ms());el.classList.toggle("low",ms()<=10000)}let angle=$("secondAngle");if(angle&&s.phase==="question")angle.hidden=!(s.steal||ms()<=35000);let hint=$("progressHint");if(hint&&s.phase==="question"){let show=s.steal||ms()<=35000;hint.textContent=show?"Second angle now visible":"Second view appears after 25 seconds of the regular timer."}}
let lastSave=0;setInterval(()=>{if(s.deadline!==null){updateClock();if(ms()<=0)expire();else if(Date.now()-lastSave>1000){save();lastSave=Date.now()}}},100);
document.addEventListener("click",e=>{let b=e.target.closest("[data-act]");if(!b||b.disabled)return;unlockMusic();let [a,x,y]=b.dataset.act.split(":");switch(a){
case "welcome":act(()=>s.phase="rules");break;case "selectStart":startSelection();break;case "startRound":act(()=>s.phase="intro");break;case "board":act(()=>s.phase="board");break;case "choose":choose(x);break;case "endRound":endRound();break;
case "timer":timeAction();break;case "correct":case "incorrect":case "skip":answer(a);break;case "reveal":act(()=>s.revealed=true);break;case "advance":advance();break;case "undo":undo();break;
case "finalStart":finalStart();break;case "focus":s.finalFocus=Number(x);save();render();break;case "overview":s.finalFocus=null;save();render();break;case "collect":act(()=>{pause();s.phase="finalScore";s.finalFocus=null});break;case "mark":act(()=>s.marks[x][Number(y)]=!s.marks[x][Number(y)]);break;case "finalReveal":act(()=>s.finalReveal=true);break;case "postFinal":postFinal();break;case "tieA":tieWinner("A");break;case "tieB":tieWinner("B");break;case "extend":extend();break;case "reserve":tieReserve();break;
case "settings":pause();save();render();$("adjA").value=s.scores.A;$("adjB").value=s.scores.B;$("storageMsg").textContent=storageOK?"Local recovery available. Export a backup before moving files.":"Local storage unavailable. Export a backup manually.";updateAudioSettings();updateMusicUI();$("settings").showModal();break;
case "fullscreen":if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>toast("Use browser full screen."));break;
case "restart":if(confirm("Restart and erase this game?")){s=fresh();save();render()}break;
}});
$("muteMusic").onchange=e=>setMusicPrefs({muted:e.target.checked});
$("musicVolume").oninput=e=>setMusicPrefs({volume:Number(e.target.value)/100});
$("toggleMusic").onclick=()=>{if(musicPlaying)setMusicPrefs({paused:true});else{musicUnlocked=true;setMusicPrefs({paused:false})}};
$("muteSound").onchange=e=>setAudioPrefs({muted:e.target.checked});
$("soundVolume").oninput=e=>setAudioPrefs({volume:Number(e.target.value)/100});
$("testCorrect").onclick=()=>playEffect("correct");
$("testIncorrect").onclick=()=>playEffect("incorrect");
$("closeSettings").onclick=()=>$("settings").close();
$("applyScore").onclick=()=>{let A=Number($("adjA").value),B=Number($("adjB").value);if(![A,B].every(n=>Number.isSafeInteger(n)&&n>=0)){toast("Enter valid non-negative integer scores.");return}act(()=>s.scores={A,B});$("settings").close()};
$("saveFile").onclick=()=>{let a=copy(s);a.remaining=ms();a.deadline=null;let url=URL.createObjectURL(new Blob([JSON.stringify(a)],{type:"application/json"}));let link=document.createElement("a");link.href=url;link.download="christmas-game-save.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$("loadFile").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{try{let f=e.target.files[0];if(!f)return;let a=JSON.parse(await f.text());if(!valid(a))throw Error("Invalid saved game");if(!confirm("Replace current progress with this save?"))return;s=a;s.deadline=null;if(s.phase==="selection"){if(["A","B"].includes(s.selectionResult)){s.team=s.selectionResult;s.starter=s.selectionResult;s.phase="selectionResult"}else s.phase="rules"};save();$("settings").close();render();toast("Saved game restored · paused")}catch{toast("Could not import this save")}finally{e.target.value=""}};
$("reset").onclick=()=>{if(confirm("Restart and erase this game?")){clearTimeout(spinner);s=fresh();save();$("settings").close();render()}};
window.addEventListener("pagehide",save);
render();
