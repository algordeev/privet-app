// Screenshots of the native app for the website and the README.
// Sets up a realistic learner with the app's own state code, opens the native
// browser preview (?native=1) at iPhone size (390×844) in headless Chrome and
// saves 600 px wide WebP files:
//   public/images/screens/<id>.webp   the website's "Inside the app" screens
//   docs/images/screen-<id>.webp      the README's screenshot grid
// Usage: npm run capture:screens [-- <screen> ...]   e.g. -- home streak
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'vite';

const windowsChrome=['PROGRAMFILES','PROGRAMFILES(X86)','LOCALAPPDATA'].map(name=>process.env[name]).filter(Boolean).map(dir=>join(dir,'Google','Chrome','Application','chrome.exe'));
const executable=[process.env.PRIVET_CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome',...windowsChrome].find(path=>path&&existsSync(path));
assert.ok(executable,'Install Chrome/Chromium or set PRIVET_CHROME_PATH to capture screens.');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const WIDTH=390,HEIGHT=844,OUTPUT_WIDTH=600;

const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
let chrome,ws,profile;
try{
 await server.listen();
 const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
 const load=path=>server.ssrLoadModule(path);
 const {nativeLessons}=await load('/src/lessons.ts');
 const {emptyStats,recordFinish,recordReviewFinish}=await load('/src/nativeStats.ts');
 const {NATIVE_STATS_KEY}=await load('/src/statsStorage.ts');
 const {emptyReview,recordLesson,REVIEW_KEY}=await load('/src/review.ts');
 const {savedKey,LESSON_DATA_VERSION}=await load('/src/session.ts');
 const {FIRST_RUN_KEY,initialFirstRun}=await load('/src/firstRun.ts');
 const {CYRILLIC_KEY}=await load('/src/cyrillicProgress.ts');
 const {localDay}=await load('/src/days.ts');

 // The learner: today is Friday 4 December 2026, noon. They practised the six days before (streak 6,
 // today still open), passed lessons 1 and 2 (one slip each), finished the quick start, have
 // 4 words due and 45 gems. Around town is up next. Stress marks are off: Chromium draws the
 // combining accent beside the vowel instead of above it.
 const NOW=new Date(2026,11,4,12).getTime();
 const day=offset=>new Date(2026,10,28+offset,18);
 let stats=emptyStats(),review=emptyReview();const seed={};
 const lessonOnDay=new Map([[1,nativeLessons[0]],[4,nativeLessons[1]]]);
 for(let offset=0;offset<6;offset++){
  const lesson=lessonOnDay.get(offset);
  if(!lesson){stats=recordReviewFinish(stats,day(offset),12);continue;}
  const results=lesson.exercises.map((_,index)=>index!==2);
  stats=recordFinish(stats,results,day(offset),lesson.id,24);
  review=recordLesson(review,lesson.id,results,localDay(day(offset)));
  seed[savedKey(lesson)]={version:LESSON_DATA_VERSION,preferences:{stress:false,pronunciation:true},completion:{results,date:day(offset).toISOString(),hearts:3,bestCombo:results.length-3},bestFirstTry:results.filter(Boolean).length};
 }
 Object.keys(review.items).forEach((key,index)=>{review.items[key]={...review.items[key],due:index<4?'2026-12-04':`2026-12-0${6+index%3}`};});
 seed[NATIVE_STATS_KEY]={...stats,gems:{...stats.gems,balance:45}};
 seed[REVIEW_KEY]=review;
 seed[FIRST_RUN_KEY]={...initialFirstRun(),stage:'done',completed:true,reason:'Travel',level:'New to Russian'};
 seed[CYRILLIC_KEY]={version:1,status:'completed',page:3};

 profile=await mkdtemp(join(tmpdir(),'privet-screens-'));
 chrome=spawn(executable,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--hide-scrollbars','--mute-audio','about:blank'],{stdio:['ignore','ignore','pipe']});
 const browserUrl=await new Promise((resolve,reject)=>{let text='';chrome.stderr.on('data',chunk=>{text+=chunk;const match=text.match(/ws:\/\/\S+/);if(match)resolve(match[0]);});chrome.on('exit',()=>reject(new Error('Chrome exited')));});
 const targets=await (await fetch(browserUrl.replace('ws://','http://').replace(/\/devtools.*/,'/json'))).json();
 ws=new WebSocket(targets.find(target=>target.type==='page').webSocketDebuggerUrl);
 await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
 let nextId=0;const waiting=new Map();
 ws.addEventListener('message',event=>{const message=JSON.parse(event.data);waiting.get(message.id)?.(message);waiting.delete(message.id);});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++nextId;waiting.set(id,message=>message.error?reject(new Error(`${method}: ${message.error.message}`)):resolve(message.result));ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const result=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description??expression);return result.result.value;};

 await cdp('Page.enable');await cdp('Page.bringToFront');
 await cdp('Emulation.setDeviceMetricsOverride',{width:WIDTH,height:HEIGHT,deviceScaleFactor:2,mobile:true});
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
 // Before each page load: the same fresh learner, a fixed clock, a Russian device voice that stays
 // silent, and no animations (headless Chrome may not run them, leaving screens half faded in).
 await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`
  localStorage.clear();for(const [key,value] of Object.entries(${JSON.stringify(seed)}))localStorage.setItem(key,JSON.stringify(value));
  const RealDate=Date;window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${NOW}+Math.floor(performance.now())]));}static now(){return ${NOW}+Math.floor(performance.now());}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ru-RU',name:'Milena'}],addEventListener(){},removeEventListener(){},cancel(){},speak(){}}});
  addEventListener('DOMContentLoaded',()=>{const style=document.createElement('style');style.textContent='*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';document.head.append(style);});
 `});

 const home=async()=>{await cdp('Page.navigate',{url:`${origin}/?native=1`});await pause(2500);};
 // Clicks the first visible button or link whose text (or label) matches.
 const tap=async pattern=>{
  const found=await evaluate(`(()=>{const match=new RegExp(${JSON.stringify(pattern)},'i');const element=[...document.querySelectorAll('button,a,[role=button],[role=tab]')].find(item=>match.test((item.innerText||'')+' '+(item.getAttribute('aria-label')||''))&&item.getClientRects().length);element?.click();return !!element;})()`);
  assert.ok(found,`Nothing to tap matching ${pattern}`);await pause(900);
 };
 const save=async(...files)=>{
  await pause(600);
  const {data}=await cdp('Page.captureScreenshot',{format:'webp',quality:88,clip:{x:0,y:0,width:WIDTH,height:HEIGHT,scale:OUTPUT_WIDTH/WIDTH/2}});
  for(const file of files)await writeFile(file,Buffer.from(data,'base64'));
  console.log('saved',files.join(', '));
 };
 const site=id=>join('public','images','screens',`${id}.webp`),readme=id=>join('docs','images',`screen-${id}.webp`);

 const screens={
  home:async()=>{await home();await save(site('home'),readme('home'));},
  lesson:async()=>{await home();await tap('^Start lesson');await tap('Извините![\\s\\S]*reveal');await tap('Где метро[\\s\\S]*reveal');await save(site('lesson'),readme('lesson'));},
  review:async()=>{await home();await tap('words to review');await save(site('review'),readme('review'));},
  alphabet:async()=>{await home();await tap('^Start lesson');await tap('АБВ');await save(site('alphabet'),readme('alphabet'));},
  streak:async()=>{await home();await tap('\\d+\\s*days');await save(readme('streak'));},
  profile:async()=>{await home();await tap('Open your profile');await save(site('profile'),readme('profile'));},
  gems:async()=>{await home();await tap('◆');await save(site('gems'));},
 };
 const wanted=process.argv.slice(2);
 for(const name of wanted)assert.ok(name in screens,`Unknown screen ${name}; choose from ${Object.keys(screens).join(', ')}`);
 for(const [name,capture] of Object.entries(screens))if(!wanted.length||wanted.includes(name))await capture();
}finally{
 ws?.close();chrome?.kill();await server.close();
 if(profile)await rm(profile,{recursive:true,force:true});
}
