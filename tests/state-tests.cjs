const vm=require('vm'),fs=require('fs'),assert=require('assert'),path=require('path');process.chdir(path.join(__dirname,'../public/js'));
let m=new Map(),storage=new Map(),clock=100000,draw=0,scheduled=[],played=[];const el=()=>({innerHTML:"",textContent:"",value:"",dataset:{},style:{},classList:{toggle(){}},append(){},remove(){},close(){},showModal(){}});let doc={getElementById(id){if(!m.has(id))m.set(id,el());return m.get(id)},addEventListener(){},querySelector(){return null},createElement:el,body:el()};class FakeDate extends Date{static now(){return clock}}
const ctx=vm.createContext({document:doc,window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setInterval:()=>1,clearInterval(){},setTimeout:(fn)=>{scheduled.push(fn);return scheduled.length},clearTimeout(){},Date:FakeDate,Math,Audio:class{constructor(src){this.src=src}play(){played.push({src:this.src,volume:this.volume});return Promise.resolve()}pause(){}},crypto:{getRandomValues(a){a[0]=draw;return a}},console,confirm:()=>true,Blob,URL});const run=x=>vm.runInContext(x,ctx);if(process.env.STANDALONE_HTML){const html=fs.readFileSync(process.env.STANDALONE_HTML,'utf8');const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g)).map(x=>x[1]);assert.equal(scripts.length,4);run(scripts.join('\n'))}else run(fs.readFileSync('bank.js','utf8')+'\n'+fs.readFileSync('assets.js','utf8')+'\n'+fs.readFileSync('audio-assets.js','utf8')+'\n'+fs.readFileSync('engine.js','utf8'));
const j=x=>JSON.parse(run('JSON.stringify('+x+')'));assert.equal(run('bank.flat().length'),30);assert.equal(run('finale.length'),5);assert.equal(run('ties.length'),2);
for(let n of [0,1,2,3,4294967294,4294967295]){draw=n;assert.equal(run("drawTeam()"),n%2?"B":"A")}
draw=1;run('s=fresh();s.phase="rules";startSelection()');assert.equal(run("s.selectionResult"),"B");assert.equal(run("s.phase"),"selection");let pending=JSON.parse(storage.get("tamilChristmasPrototype.v1"));assert.equal(pending.selectionResult,"B");assert.equal(pending.phase,"selection");draw=0;run("finishSelection()");assert.equal(run("s.starter"),"B");assert.equal(run("s.phase"),"selectionResult");
function reset(){run('s=fresh();s.phase="board";render()')}
for(let i=0;i<3;i++){reset();let id=['TN01','TN03','TN05'][i],p=[100,200,300][i],t=[30,45,60][i];run('choose("'+id+'")');assert.equal(run('ms()'),t*1000);assert(!m.get('main').innerHTML.includes(j('qNow().answer')));run('timeAction()');clock+=1000;run('answer("incorrect")');assert.equal(run('ms()'),(t-1)*1000);assert.equal(run('s.attempts'),1);assert(!m.get('main').innerHTML.includes(j('qNow().answer')));run('answer("incorrect")');assert.equal(run('ms()'),30000);assert(!m.get('main').innerHTML.includes(j('qNow().answer')));run('answer("correct")');assert.equal(run('s.scores.B'),p/2);assert(m.get('main').innerHTML.includes(j('qNow().answer')));run('advance()');assert.equal(run('s.team'),'B');run('undo()');assert.equal(run('s.phase'),'resolved');assert.equal(run('s.team'),'A');reset();run('choose("'+id+'");answer("correct")');assert.equal(run('s.scores.A'),p);assert(m.get('main').innerHTML.includes(j('qNow().answer')));run('undo()');assert.equal(run('s.scores.A'),0);assert.equal(run('s.phase'),'question')}
reset();run('choose("TN01");timeAction()');clock+=30000;run('expire()');assert.equal(run('s.steal'),true);clock+=30000;run('expire()');assert.equal(run('s.phase'),'resolved');assert(m.get('main').innerHTML.includes(j('qNow().answer')));assert.equal(run('s.scores.A+s.scores.B'),0);run('advance()');assert.equal(run('s.team'),'B');
reset();run('choose("TN01");answer("skip")');assert(!m.get('main').innerHTML.includes(j('qNow().answer')));run('advance()');assert.equal(run('s.team'),'B');assert.equal(run('s.used.length'),1);assert.equal(run('s.scores.A+s.scores.B'),0);
reset();run('choose("TN03");timeAction()');clock+=4000;run('timeAction()');assert.equal(run('ms()'),41000);clock+=10000;assert.equal(run('ms()'),41000);run('timeAction()');clock+=1000;assert.equal(run('ms()'),40000);run('save()');let saved=JSON.parse(storage.get('tamilChristmasPrototype.v1'));assert.equal(saved.deadline,null);assert.equal(saved.remaining,40000);assert(run('valid(JSON.parse(localStorage.getItem(KEY)))'));
reset();for(let r=0;r<5;r++){if(r>0)run('s.phase="board"');for(let i=0;i<4;i++)run('choose(bank[s.round]['+i+'].id);answer("skip");advance()');assert.equal(run('played()'),4);if(r===0){run('choose(bank[s.round][4].id);answer("skip");advance();endRound()');assert.equal(run('s.round'),0);run('choose(bank[s.round][5].id);answer("skip");advance()');assert.equal(run('played()'),6)}run('endRound()')};assert.equal(run('s.phase'),'finalIntro');assert.equal(run('s.used.length'),22);
run('finalStart();timeAction()');assert.equal(run('ms()'),120000);clock+=120000;run('expire()');assert.equal(run('s.phase'),'finalScore');run('s.marks.A[0]=true;s.marks.B[1]=true;postFinal()');assert.equal(run('s.scores.A'),100);assert.equal(run('s.scores.B'),100);assert.equal(run('s.phase'),'tie');run('postFinal()');assert.equal(run('s.scores.A'),100);run('timeAction()');clock+=30000;run('expire()');assert.equal(run('ms()'),0);run('extend()');assert.equal(run('ms()'),15000);run('tieReserve()');assert.equal(run('s.tieIndex'),1);run('tieWinner("B")');assert.equal(run('s.winner'),'B');assert.equal(run('s.phase'),'winner');
reset();run('s.phase="finalScore";s.marks.A[0]=true;postFinal()');assert.equal(run('s.phase'),'winner');assert.equal(run('s.winner'),'A');
assert.equal(run('valid(snap())'),false); // history deliberately omitted from undo snapshots
console.log('PASS: independent draw bit parity and persistent outcome; bank counts; all 3 full/steal scoring and limits; attempt timer continuity; answer concealed during attempts and steal, automatically revealed after resolution; skip; undo; expiration; pause/resume; saved state; 5 rounds and optional pair; finale score once; tie activation only on equality; extension, reserve, winner. DOM mocked, no browser rendering.');

reset();played.length=0;run('choose("TN01");timeAction()');assert.equal(played.length,0);run('answer("incorrect")');assert.equal(played.length,1);assert(played[0].src===run("audioAssets.incorrect"));run('answer("incorrect")');assert.equal(played.length,2);run('answer("correct")');assert.equal(played.length,3);assert(played[2].src===run("audioAssets.correct"));run('undo()');assert.equal(played.length,3);reset();run('choose("TN01");answer("skip")');assert.equal(played.length,3);
reset();run('choose("TN01");timeAction()');clock+=30000;run('expire()');clock+=30000;run('expire()');assert.equal(played.length,3);
reset();run('setAudioPrefs({muted:true});choose("TN01");answer("correct")');assert.equal(played.length,3);reset();run('setAudioPrefs({muted:false,volume:0.25});choose("TN01");answer("correct")');assert.equal(played.length,4);assert.equal(played[3].volume,0.25);
console.log("PASS: sound triggered only by explicit answer actions, no skip/timeout/Undo audio, mute and adjustable volume. Playback mocked.");

assert.equal(run('bank.flat().concat(finale,ties).filter(q=>visual(q).includes("Visual asset pending")).length'),0); for(const p of Object.values(j('visualAssets')))assert(p.startsWith('data:image/')||fs.existsSync(path.join('..',p))); console.log('PASS: all 37 question visuals return non-placeholder markup and all mapped local photos exist.');

for(const id of ['SR01','SR02','SR03','SR04','SR05','SR06']){
 run('s=fresh();s.round=3;s.phase="board";choose("'+id+'")');
 assert(!run('visual(qNow()).includes("Highlighted answer")'),id+' hidden on question');
 run('answer("incorrect")');
 assert(!run('visual(qNow()).includes("Highlighted answer")'),id+' hidden after first attempt');
 run('answer("incorrect")');
 assert(!run('visual(qNow()).includes("Highlighted answer")'),id+' hidden on steal');
 run('answer("incorrect")');
 assert(run('visual(qNow()).includes("Highlighted answer")'),id+' shown after incorrect steal');
 run('undo()');
 assert(!run('visual(qNow()).includes("Highlighted answer")'),id+' hidden after Undo');
}
run('s=fresh();s.round=3;s.phase="board";choose("SR06");answer("correct")');
assert.equal(run('(visual(qNow()).match(/<ellipse /g)||[]).length'),4);
run('s=fresh();s.round=3;s.phase="board";choose("SR05");answer("skip")');
assert(!run('visual(qNow()).includes("Highlighted answer")'));
run('s.revealed=true');assert.equal(run('(visual(qNow()).match(/<ellipse /g)||[]).length'),3);
run('s=fresh();s.phase="finalScore";s.finalReveal=false');assert(!run('visual(finale[3]).includes("Highlighted answer")'));
run('s.finalReveal=true;s.finalFocus=3;render()');assert(run('visual(finale[3]).includes("Highlighted answer")'));assert(run('$("main").innerHTML.includes(finale[3].answer)'));
console.log('PASS: all six object puzzles conceal highlights through two attempts and Open Steal, reveal only when resolved, and re-conceal after Undo; skipped questions reveal manually; finale highlights reveal only after answer collection.');

assert.equal(run('musicTrack===null'),true);
run('s=fresh();render()');assert.equal(run('musicTrack===null'),true);
played.length=0;run('unlockMusic()');assert.equal(played.length,1);assert(played[0].src===run('audioAssets.background'));assert.equal(run('musicTrack.loop'),true);assert.equal(run('musicPlaying'),true);assert.equal(run('musicTarget()'),0.2);
run('s.phase="selection";render()');assert.equal(run('musicTarget()'),0);
run('s.phase="question";s.question="TN01";s.round=0;render()');assert(Math.abs(run('musicTarget()')-0.09)<1e-9);
run('setAudioPrefs({muted:false,volume:0.65});playEffect("incorrect")');assert.equal(played.length,2);assert(played[1].src===run('audioAssets.incorrect'));assert.equal(run('musicDucked'),true);assert(Math.abs(run('musicTrack.volume')-0.0162)<1e-9);
run('activeAudio.onended()');assert.equal(run('musicDucked'),false);assert(Math.abs(run('musicTarget()')-0.09)<1e-9);
run('setMusicPrefs({muted:true})');assert.equal(run('musicTrack.volume'),0);assert.equal(run('audioPrefs.muted'),false);
run('setMusicPrefs({muted:false,volume:0.40})');assert(Math.abs(run('musicTarget()')-0.18)<1e-9);assert.equal(run('audioPrefs.volume'),0.65);
run('setMusicPrefs({paused:true})');assert.equal(run('musicPlaying'),false);assert.equal(run('musicTarget()'),0);
run('setMusicPrefs({paused:false})');assert.equal(played.length,3);assert.equal(run('musicPlaying'),true);assert(played[2].src===run('audioAssets.background'));
run('s.phase="winner";render()');assert(Math.abs(run('musicTarget()')-0.6)<1e-9);
assert.equal(JSON.parse(storage.get('tamilChristmasMusic.v1')).volume,0.40);
console.log('PASS: uploaded soundtrack starts only after host interaction, loops, uses stage volume, ducks for effects, restores after effects, and has independent persisted volume/mute/pause controls. Playback mocked.');

// Full optional-question game simulation: both teams get 15 regular turns.
// Different outcomes in each difficulty exercise correct, failed/steal, and skip paths.
run('setMusicPrefs({paused:true});setAudioPrefs({muted:true});s=fresh();s.team="B";s.starter="B";s.phase="board";render()');
const expected={A:0,B:0}, turns={A:0,B:0};let totalQuestions=0;
for(let r=0;r<5;r++){
 if(r>0)run('s.phase="board";render()');
 for(let i=0;i<6;i++){
  const id=run('bank[s.round]['+i+'].id'),p=run('bank[s.round]['+i+'].points'),team=run('s.team'),opponent=team==='A'?'B':'A';
  turns[team]++;totalQuestions++;
  run('choose("'+id+'");timeAction()');
  if(i%3===0){run('answer("correct")');expected[team]+=p;}
  else if(i%3===1){run('answer("incorrect");answer("incorrect");answer("correct")');expected[opponent]+=p/2;}
  else run('answer("skip")');
  assert.deepStrictEqual(j('s.scores'),expected);run('advance()');
 }
 assert.equal(run('played()'),6);run('endRound()')
}
assert.equal(totalQuestions,30);assert.deepStrictEqual(turns,{A:15,B:15});assert.equal(run('s.phase'),'finalIntro');
run('finalStart();timeAction()');clock+=120000;run('expire()');
run('s.marks.A=[true,true,true,false,false];s.marks.B=[true,false,false,false,false];s.finalReveal=true;postFinal()');
expected.A+=300;expected.B+=100;assert.deepStrictEqual(j('s.scores'),expected);
assert.equal(run('s.phase'),expected.A===expected.B?'tie':'winner');
if(expected.A!==expected.B)assert.equal(run('s.winner'),expected.A>expected.B?'A':'B');
console.log('PASS: all 30 regular questions playable, precisely 15 active turns per team, full mixed outcome scores and finale totals independently checked.');
run('s=fresh();s.phase="question";s.round=0;s.question="WT01"');assert.equal(run('valid(s)'),false);
run('s=fresh();s.finalFocus=99');assert.equal(run('valid(s)'),false);
run('s=fresh();s.used=["TN01","TN01"]');assert.equal(run('valid(s)'),false);
run('s=fresh();s.phase="winner";s.winner=null');assert.equal(run('valid(s)'),false);
run('s=fresh();s.history=[{phase:"bad"}];undo()');assert.equal(run('s.phase'),'welcome');assert.equal(run('s.history.length'),0);
console.log('PASS: malformed save and Undo records rejected rather than crashing.');
