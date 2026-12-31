import type {CyrillicLetter} from './cyrillic';
import type {Word} from './curriculum/types';
import {NativeLessonTour} from './NativeLessonTour';
import {sentenceBank,selectSentenceWord} from './sentenceOrder';
import {SentenceWords} from './SentenceWords';
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {NativeAlphabetGuide} from './NativeCyrillic';
import {NativeLessonSettings} from './NativeLessonSettings';
import {NativeRobot} from './NativeRobot';
import type {NativeCompanionController} from './useNativeCompanion';
import {PRODUCT} from './config';
import {russianReading} from './pronunciation';
import {stressText} from './stress';
import {PrintIcon,SoundIcon} from './Icons';
import {MAX_HEARTS,comboXp,lessonXp} from './engine';
import {StreakIcon} from './NativeProfile';
import type {LessonController} from './useLesson';
import {GEM_RULES,type GemBreakdown} from './gems';
import {matchOrder} from './matchOrder';
import {CountedNumber} from './CountedNumber';
import {Sparkles} from './OnboardingArt';
import {DEVICE} from './device';
import {NativeSheet} from './NativeSheet';
import {HearContent,MicIcon,SpeakButton,SpeakContent,SpeakToast} from './SpeakExercise';
import {hearsReply,modelLine,presentExercise} from './speakSteps';
import {useSpeakStep} from './useSpeakStep';
import {answerLetters,boxes,givenLetters,letterSound} from './typingHelp';
import type {SpeakingController} from './useSpeaking';
function HeartIcon(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.7 1.2 5.3 3.1 1.6-1.9 3.1-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>;}
function Sparkle({className}:{className:string}){return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1c.8 6 4.9 10.2 11 11-6.1.8-10.2 4.9-11 11-.8-6.1-4.9-10.2-11-11 6.1-.8 10.2-5 11-11z"/></svg>;}
function CloseIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>;}
export function LessonPanel({controller,native=false,onClose,onUpgrade,nextLesson,onReplay,onListen,onListenEnd,onHint,onReveal,onMatchPair,nativeCompanion,gems=0,onRefill,gemAward,completionDetails,practiceOnly=false,showFeatureTour=false,review=false,onPrintWord,onPrintPractice,onPrintLetter,speaking,streak,closeLabel='Return to app home'}:{closeLabel?:string;streak?:{days:number;today:boolean};speaking?:SpeakingController;onPrintLetter?:(letter:CyrillicLetter,words:readonly Word[])=>void;onPrintWord?:(wordId:string)=>void;onPrintPractice?:()=>void;review?:boolean;controller:LessonController;native?:boolean;onClose?:()=>void;onUpgrade?:()=>void;onReplay?:()=>void;onListen?:(text?:string)=>(()=>void)|void;onListenEnd?:()=>void;onHint?:()=>void;onReveal?:(wordId:string)=>void;onMatchPair?:(correct:boolean,matched:number)=>void;nextLesson?:{label:string;onOpen:()=>void};nativeCompanion?:NativeCompanionController;gems?:number;onRefill?:()=>void;gemAward?:GemBreakdown;completionDetails?:ReactNode;practiceOnly?:boolean;showFeatureTour?:boolean}){
 const {definition,preferences,setPreferences,progress,dispatch,selected,setSelected,tokens,setTokens,matches,matchPair,revealed,setRevealed,lessonSettings,setLessonSettings,lessonScroll,inputRef,lessonHeading,speech,exercise:stepExercise,hintRequested,display,ready,check,restart,incorrect,setVocabularyWord,setThinkingAt,setHintAt}=controller;
 // A speaking step is spoken when this iPhone can listen and speaking is on; otherwise it shows its quiet version.
 const spokenStep=stepExercise.kind==='speak'&&!!speaking?.spoken&&!progress.complete&&!progress.failed;
 const exercise=presentExercise(stepExercise,spokenStep);
 // A quiet Reply is "Hear it": both lines play, and Continue counts it as done.
 const hearing=hearsReply(stepExercise,spokenStep)&&!progress.complete&&!progress.failed;
 const {exercises:lesson,words}=definition;
 const panel=useRef<HTMLDivElement>(null);
 const stepsDone=progress.complete?lesson.length:progress.index;
 const [tourOpen,setTourOpen]=useState(()=>native&&showFeatureTour&&progress.index===0&&!progress.feedback&&revealed.length===0);
 const [alphabetOpen,setAlphabetOpen]=useState(false);
 // Typing in the iPhone app uses the letter buttons; the iPhone keyboard is opt-in per step (the website keeps a normal field).
 const [phoneKeyboard,setPhoneKeyboard]=useState(false);
 useEffect(()=>setPhoneKeyboard(false),[progress.index]);
 const letterTyping=native&&!phoneKeyboard;
 // Typing with the letter buttons: one box per letter, and Lesson 1 starts with the first letter filled in.
 const typedLetters=exercise.kind==='typed'?answerLetters(exercise.answer).length:0;
 const given=exercise.kind==='typed'?givenLetters(exercise.answer,exercise.given):'';
 useEffect(()=>{if(letterTyping&&given&&!selected&&!progress.feedback)setSelected(given);},[letterTyping,given,selected,progress.feedback,progress.index]);
 const [listenFallbackAt,setListenFallbackAt]=useState<number|null>(null);
 const [pick,setPick]=useState<{ru?:string;en?:string}>({});
 const [mismatch,setMismatch]=useState<readonly [string,string]|null>(null);
 // Counts heart losses; keying the vitals by it replays the heart-drop animation once per loss.
 const [heartLosses,setHeartLosses]=useState(0);
 const previousHearts=useRef(progress.hearts);
 // Which answer cost a heart, so the tray can say so (reviews and Plus never lose one).
 const [heartLostAt,setHeartLostAt]=useState('');
 useEffect(()=>{if(progress.hearts<previousHearts.current){setHeartLosses(n=>n+1);setHeartLostAt(`${progress.index}:${progress.attempts}`);}previousHearts.current=progress.hearts;},[progress.hearts]);
 useEffect(()=>{setAlphabetOpen(false);setPick({});setMismatch(null);},[progress.index,progress.complete,progress.failed]);
 useEffect(()=>{if(!mismatch)return;const timer=setTimeout(()=>setMismatch(null),700);return ()=>clearTimeout(timer);},[mismatch]);
 const questionWord=words.find(w=>w.id===exercise.wordId);
 const speakStep=useSpeakStep({exercise:stepExercise,stepKey:`${definition.id}:${progress.index}:${progress.complete}`,onGrade:value=>{setThinkingAt(progress.index);dispatch({type:'check',value});},onUnavailable:()=>{void speaking?.refresh();}});
 const [speakIntro,setSpeakIntro]=useState(false);
 const [speakNotice,setSpeakNotice]=useState('');
 useEffect(()=>{if(!speakNotice)return;const timer=setTimeout(()=>setSpeakNotice(''),5000);return ()=>clearTimeout(timer);},[speakNotice]);
 const displayText=(text:string)=>preferences.stress?stressText(text,words):text;
 // The companion listens for as long as the audio plays, then returns to what it showed before.
 const listen=(text:string,rate?:number)=>{if(!speech.available)return;const done=onListen?.(text);speech.speak(text,typeof done==='function'?done:onListenEnd,rate);};
 // Listening falls back to the written sound guide when no Russian voice works, or on request.
 const listenByEar=speech.available&&speech.status!=='error'&&listenFallbackAt!==progress.index;
 // The model voice: the word for a Repeat, the other person's line for a Reply. It plays once by itself
 // when a spoken step opens; the microphone never starts on its own.
 const playModel=(rate?:number)=>listen(modelLine(stepExercise),rate);
 // "Hear it": the other person's line, then the reply.
 function playExchange(){
  if(!speech.available||!stepExercise.exchange)return;
  const done=onListen?.(stepExercise.exchange.text);
  speech.speak(stepExercise.exchange.text,()=>speech.speak(stepExercise.answer,typeof done==='function'?done:onListenEnd));
 }
 useEffect(()=>{
  if(!(spokenStep||hearing)||progress.feedback||!speech.available)return;
  const timer=setTimeout(()=>hearing?playExchange():playModel(),450);
  return ()=>clearTimeout(timer);
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[progress.index,spokenStep,hearing]);
 // Continue on "Hear it" (and on the app's phrase step) checks the step as done and moves straight on, without a feedback screen.
 const hearContinue=useRef(false);
 useLayoutEffect(()=>{if(hearContinue.current&&progress.feedback==='correct'){hearContinue.current=false;dispatch({type:'continue'});}},[progress.feedback]);
 function speakNow(){
  if(speaking?.needsPermission){speech.stop();setSpeakIntro(true);return;}
  speech.stop();onListenEnd?.();void speakStep.start();
 }
 function cantSpeak(){speech.stop();speaking?.pause();setSpeakIntro(false);setSpeakNotice('Speaking is paused for 10 minutes. You can turn it off in Settings.');}
 async function allowSpeaking(){
  const allowed=await speaking?.authorize();
  setSpeakIntro(false);
  if(allowed)void speakStep.start();
  else setSpeakNotice('Without the microphone, speaking steps use their quiet version.');
 }
 function choosePair(side:'ru'|'en',value:string){
  if(progress.feedback)return;
  const next={...pick,[side]:pick[side]===value?undefined:value};
  // A tap that completes a pair plays the word without the listening face: the pair's own reaction follows at once.
  if(side==='ru'){if(next.ru&&next.en&&speech.available)speech.speak(value);else listen(value);}
  if(!next.ru||!next.en){setPick(next);return;}
  const result=matchPair(next.ru,next.en);setPick({});setThinkingAt(progress.index);
  if(!result.correct)setMismatch([next.ru,next.en]);
  onMatchPair?.(result.correct,result.matched);
 }
 const choiceList=(readings:boolean)=><div className="choices">{exercise.choices!.map((choice,i)=><button className={`choice ${selected===choice?'selected':''} ${selected===choice&&progress.feedback==='correct'?'answer-correct':''} ${selected===choice&&progress.feedback==='incorrect'?'answer-incorrect':''}`} aria-pressed={selected===choice} disabled={!!progress.feedback} key={choice} onClick={()=>{setSelected(choice);setThinkingAt(progress.index);}}><span className="choice-number">{i+1}</span>{native?<span className="native-choice-copy"><span lang={/[а-яё]/iu.test(choice)?'ru':undefined}>{displayText(choice)}</span>{readings&&russianReading(choice,words)&&<small className="native-russian-reading" lang="en">{russianReading(choice,words)}</small>}</span>:<span lang={exercise.id==='exchange'?'ru':undefined}>{displayText(choice)}</span>}<span className="selection-indicator" aria-hidden="true">{selected===choice?(progress.feedback==='correct'?'✓':native&&progress.feedback==='incorrect'?'✕':''):''}</span></button>)}</div>;
 // The Cyrillic guide opens from the Аа sheet; focus returns to the Аа button.
 function openAlphabet(){speech.stop();setLessonSettings(false);document.querySelector<HTMLElement>('.native-app .lesson-aids-trigger')?.focus({preventScroll:true});setAlphabetOpen(true);}
 const showHint=()=>{if(hintRequested)return;onHint?.();setHintAt(progress.index);};
 // The answer tray (app): a short title, the step's own feedback line, and the robot's reaction above it.
 const comboRun=!incorrect&&progress.attempts===1&&progress.combo>=3;
 const trayTitle=incorrect?'Not quite':comboRun?`${progress.combo} in a row!`:'Nice!';
 const trayText=displayText(incorrect?(exercise.retryFeedback??'Reveal each word and try again.'):exercise.success);
 const heartLostNow=incorrect&&heartLostAt===`${progress.index}:${progress.attempts}`;
 function afterFeedback(){
  if(incorrect){if(lessonScroll.current)lessonScroll.current.scrollTop=0;dispatch({type:'retry'});setThinkingAt(null);if(spokenStep){speakStep.reset();setTimeout(()=>playModel(),300);}}
  else{setSelected('');setTokens([]);dispatch({type:'continue'});}
 }
 // The app's lesson-complete screen: one headline, XP · accuracy · streak, what to practise, one primary button.
 const firstTry=progress.results.filter(Boolean).length,earnedXp=lessonXp(progress,lesson.length);
 const nativeCompletion=()=><div className="completion lesson-done">
  {nativeCompanion&&<div className="native-completion-companion">{!completionDetails&&<div className="first-sparkles"><Sparkles/></div>}<NativeRobot companion={nativeCompanion} size="celebration" hold="celebrating"/></div>}
  <h3 ref={lessonHeading} tabIndex={-1} aria-describedby="native-completion-summary">{review?'Review complete!':'Lesson complete!'}</h3>
  <p id="native-completion-summary" className="lesson-done-line">{review?'It sticks a little better now.':<><span lang="ru">Молодец!</span> {definition.title} is complete.</>}</p>
  <div className="lesson-done-tiles">
   <div className="lesson-done-tile is-xp"><span>XP</span><strong><CountedNumber value={earnedXp} delay={350}/></strong><small>{practiceOnly?'practice score':'earned'}</small></div>
   {!completionDetails&&<div className="lesson-done-tile is-accuracy"><span>Accuracy</span><strong><CountedNumber value={Math.round(firstTry/lesson.length*100)} delay={280}/>%</strong><small>{firstTry} of {lesson.length} first try</small></div>}
   {streak&&!completionDetails&&<div className="lesson-done-tile is-streak"><span>Streak</span><strong><StreakIcon/>{streak.days}</strong><small>{streak.today?'+1 today':streak.days===1?'day':'days'}</small></div>}
  </div>
  {completionDetails}
  {gemAward&&<div className="native-gem-award" aria-label="Gems from this attempt">{gemAward.finish+gemAward.perfect+gemAward.streakWeek===0&&<span>No new gems this attempt</span>}{gemAward.finish>0&&<span>+{gemAward.finish} lesson</span>}{gemAward.perfect>0&&<span>+{gemAward.perfect} perfect</span>}{gemAward.streakWeek>0&&<span>+{gemAward.streakWeek} streak</span>}</div>}
  <div className="review-box lesson-done-practice"><strong>{progress.results.every(Boolean)?'Everything clicked!':'To practise'}</strong>{progress.results.every(Boolean)?<p>{displayText(definition.completionTip)}</p>:<ul>{lesson.filter((_,i)=>!progress.results[i]).map(item=><li key={item.id}>{displayText(item.review)}</li>)}</ul>}</div>
  <div className="lesson-done-actions">
   {/* One way on: Continue to the next lesson (or the flow's next step); home only after the last lesson. The ✕ above also goes home. */}
   {nextLesson?<button className="button teal native-next-lesson" onClick={nextLesson.onOpen}>{nextLesson.label} <span aria-hidden="true">→</span></button>:onClose&&<button className="button teal native-completion-home" onClick={()=>{speech.stop();onClose();}}>Continue <span aria-hidden="true">→</span></button>}
   {!review&&<button className="native-text-button" onClick={onReplay??restart}>Replay lesson</button>}
   {onPrintPractice&&<button className="native-text-button native-print-practice" id="native-print-practice" onClick={onPrintPractice}><PrintIcon/> {review?'Print a review strip':'Print a practice strip'}</button>}
  </div>
 </div>;
 return (
        <div className="lesson-panel" ref={panel}>
         {native&&tourOpen&&progress.index===0&&!progress.feedback&&!progress.complete&&!progress.failed&&<NativeLessonTour root={panel} audio={speech.available} onClose={()=>setTourOpen(false)}/>}
         {native&&alphabetOpen&&<NativeAlphabetGuide definition={definition} exercise={exercise} speech={speech} onListen={listen} onClose={()=>{speech.stop();setAlphabetOpen(false);}} onPrint={onPrintLetter&&(letter=>onPrintLetter(letter,definition.words))}/>}
         {native?<NativeLessonSettings open={lessonSettings} preferences={preferences} setPreferences={setPreferences} onDismiss={()=>setLessonSettings(false)} onRestart={restart} onAlphabet={openAlphabet}/>:lessonSettings&&<div className="app-settings" id="lesson-display-settings"><div><strong>Make it yours</strong><button onClick={()=>setLessonSettings(false)} aria-label="Close lesson settings">Done</button></div><div className="display-options"><label><input type="checkbox" checked={preferences.stress} onChange={e=>setPreferences(p=>({...p,stress:e.target.checked}))}/> Stress marks</label><label><input type="checkbox" checked={preferences.pronunciation} onChange={e=>setPreferences(p=>({...p,pronunciation:e.target.checked}))}/> Pronunciation help</label></div><button className="app-restart" onClick={()=>{restart();setLessonSettings(false);if(lessonScroll.current)lessonScroll.current.scrollTop=0;}}>↻ Start this lesson again</button></div>}
         {native&&progress.complete&&!progress.failed&&onClose&&<div className="app-navigation lesson-topbar is-done"><button className="app-icon-button lesson-close" aria-label={closeLabel} onClick={()=>{speech.stop();onClose();}}><CloseIcon/></button></div>}
         {native?!progress.complete&&<div className="app-navigation lesson-topbar">
          <button className="app-icon-button lesson-close" aria-label={closeLabel} onClick={()=>{speech.stop();onClose?.();}}><CloseIcon/></button>
          <div className="lesson-bar" role="progressbar" aria-label={`${definition.title}: lesson progress`} aria-valuemin={0} aria-valuemax={lesson.length} aria-valuenow={stepsDone} aria-valuetext={`${stepsDone} of ${lesson.length} steps complete`}><span style={{width:`${Math.max(5,stepsDone/lesson.length*100)}%`}}/></div>
          <span className="lesson-hearts" aria-label={controller.unlimitedHearts?'Unlimited hearts':`${progress.hearts} of ${MAX_HEARTS} hearts left`}><span className="lesson-heart" aria-hidden="true"><HeartIcon/>{heartLosses>0&&<i key={heartLosses} className="lesson-heart-drop"><HeartIcon/></i>}</span>{controller.unlimitedHearts?<b aria-hidden="true">∞</b>:<b key={heartLosses} aria-hidden="true" className={heartLosses>0?'lesson-vital-pop':undefined}>{progress.hearts}</b>}</span>
          <button className={`app-icon-button lesson-aids-trigger${lessonSettings?' active':''}`} onClick={()=>setLessonSettings(v=>!v)} aria-label="Alphabet and lesson settings" aria-haspopup="dialog" aria-expanded={lessonSettings} aria-controls="lesson-display-settings"><span lang="ru">Аа</span></button>
         </div>:<>
         <div className="app-navigation"><a onClick={speech.stop} href="#demo-title" className="app-icon-button" aria-label="Leave the lesson preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m7 7 10 10M17 7 7 17"/></svg></a><div><span>{PRODUCT.name}</span><strong>{definition.title}</strong></div><button className={`app-icon-button ${lessonSettings?'active':''}`} onClick={()=>setLessonSettings(v=>!v)} aria-label="Lesson display settings" aria-expanded={lessonSettings} aria-controls="lesson-display-settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="2.5" fill="currentColor" stroke="none"/></svg></button></div>
         <div className="app-progress-track" aria-label={`Lesson progress: ${progress.complete?lesson.length:progress.index} of ${lesson.length} steps complete`}>{lesson.map((step,i)=><span key={step.id} className={i<(progress.complete?lesson.length:progress.index)?'done':i===progress.index?'current':''}/>)}</div>
         <div className="lesson-vitals"><span aria-label={controller.unlimitedHearts?'Unlimited hearts':`${progress.hearts} of ${MAX_HEARTS} hearts left`}>{controller.unlimitedHearts?<><span aria-hidden="true">♥</span> ∞ <small>Unlimited hearts</small></>:<><span className="lesson-heart" aria-hidden="true">♥{heartLosses>0&&<i key={heartLosses} className="lesson-heart-drop">♥</i>}</span> <b key={heartLosses} className={heartLosses>0?'lesson-vital-pop':undefined}>{progress.hearts}</b>/{MAX_HEARTS}</>}</span>{progress.combo>=2&&<span key={progress.combo} className="lesson-combo" aria-label={`${progress.combo} answer combo`}>✦ {progress.combo} combo</span>}</div></>}
         <div className="lesson-scroll" ref={lessonScroll} key={progress.complete?'complete':exercise.id}>
      {!native&&<div className="lesson-step-count">{progress.failed?'LESSON PAUSED':progress.complete?(review?'REVIEW COMPLETE':'LESSON COMPLETE'):`STEP ${progress.index+1} OF ${lesson.length}`}<span>{progress.failed?'No hearts left':progress.complete?'Nice work, you.':review?'REVIEW · NO HEARTS NEEDED':'BEGINNER · ABOUT 3 MIN'}</span></div>}
      {progress.failed?<div className="completion failure-screen"><span className="completion-mark" aria-hidden="true">♥</span><h3 ref={lessonHeading} tabIndex={-1}>Out of hearts</h3><p>Your robot believes in you.</p><button className="button teal" onClick={restart}>Try again from the start <span>↻</span></button>{onRefill&&<button className="button failure-secondary" disabled={gems<GEM_RULES.refill} onClick={onRefill}>{gems<GEM_RULES.refill?`Refill needs ${GEM_RULES.refill} gems · you have ${gems}`:`Refill with ${GEM_RULES.refill} gems`}</button>}{onUpgrade&&<button className="button failure-secondary" onClick={onUpgrade}>Unlimited hearts with Plus <span>∞</span></button>}</div>:progress.complete&&native?nativeCompletion():progress.complete?<div className="completion"><span className="completion-mark">✳</span><h3 ref={lessonHeading} tabIndex={-1}>{review?<>Review done.<br/>It sticks a little better now.</>:<>A small lesson.<br/>A real beginning.</>}</h3><p>You greeted someone, ordered tea, and said thank you.</p><div className="score"><strong>{progress.results.filter(Boolean).length}<span>/ {lesson.length}</span></strong><span>steps completed<br/>on your first try</span></div><div className="xp-breakdown" aria-label={`You earned ${lessonXp(progress,lesson.length)} XP: 10 lesson XP, ${progress.hearts} hearts bonus, ${comboXp(progress,lesson.length)} combo bonus`}><strong>{lessonXp(progress,lesson.length)} XP earned</strong><span>10 lesson + {Math.min(progress.hearts,MAX_HEARTS)} hearts + {comboXp(progress,lesson.length)} combo</span></div><div className="review-box"><strong>{progress.results.every(Boolean)?'Everything clicked!':'A little more practice'}</strong>{progress.results.every(Boolean)?<p>{displayText(definition.completionTip)}</p>:<ul>{lesson.filter((_,i)=>!progress.results[i]).map(item=><li key={item.id}>{displayText(item.review)}</li>)}</ul>}</div>{!review&&<button className="button teal" onClick={onReplay??restart}>Replay the lesson <span>↻</span></button>}<p className="local-note">Completion saved on this browser only.</p></div>:<>
       <h3 ref={lessonHeading} tabIndex={-1}>{exercise.title}</h3>{exercise.instruction&&<p className="exercise-instruction">{displayText(exercise.instruction)}</p>}

       <div className="exercise-content">
        {exercise.kind==='vocabulary'&&<div className="vocab-grid">{words.map((w,i)=><div className={`vocab-card ${revealed.includes(w.id)?'revealed':''}${onPrintWord&&revealed.includes(w.id)?' has-print':''}${speech.available?'':' no-audio'}`} key={w.id}><button className="vocab-reveal" aria-expanded={revealed.includes(w.id)} onClick={()=>{setRevealed(r=>r.includes(w.id)?r:r.concat(w.id));setVocabularyWord(w.text);onReveal?.(w.id);}}>{!native&&<span className="vocab-row-icon" aria-hidden="true">{["↗","♨","☕","Aa","♡","✦"][i%6]}</span>}<span className="vocab-row-text"><span lang="ru">{display(w.id)}</span>{preferences.pronunciation&&<small>{w.pronunciation}</small>}<span className="word-meaning">{revealed.includes(w.id)?w.meaning:'Tap to reveal'}</span></span><span className="vocab-row-check" aria-hidden="true">{revealed.includes(w.id)?'✓':'+'}</span></button>{onPrintWord&&revealed.includes(w.id)&&<button className="vocab-print" aria-label={`Print a card for ${w.meaning}`} onClick={()=>onPrintWord(w.id)}><PrintIcon/></button>}{speech.available&&<button className="word-audio" aria-label={`Listen to ${w.meaning}`} onClick={()=>listen(w.text)}><SoundIcon/></button>}</div>)}</div>}
        {hearing&&<HearContent exercise={stepExercise} playing={speech.speaking} audio={speech.available} showReading={preferences.pronunciation} reading={russianReading(stepExercise.exchange!.text,words)} display={displayText} onPlay={playExchange} note={speaking?.reason==='paused'?'Speaking is paused for a few minutes. Next time, say it yourself.':speaking?.reason==='off'?'Speaking is off in Settings, so the reply plays for you.':speaking?.reason==='denied'?'The microphone isn’t allowed, so the reply plays for you.':undefined}/>}
        {spokenStep&&<SpeakContent exercise={stepExercise} step={speakStep} feedback={progress.feedback} playing={speech.speaking} audio={speech.available} showReading={preferences.pronunciation} reading={stepExercise.exchange?russianReading(stepExercise.exchange.text,words):undefined} display={displayText} onPlay={playModel}/>}
        {!!questionWord&&exercise.kind!=='listen'&&exercise.kind!=='speak'&&<><div className="question-word"><span lang="ru">{display(questionWord!.id)}</span>{preferences.pronunciation&&<small>{questionWord!.pronunciation}</small>}{speech.available&&<button className="round-audio" aria-label={`Hear ${questionWord!.meaning} in Russian`} onClick={()=>listen(questionWord!.text)}><SoundIcon/></button>}</div></>}
        {exercise.kind==='choice'&&<>{exercise.exchange&&<div className="exchange"><span>{exercise.exchange.speaker}</span><p lang="ru">{displayText(exercise.exchange.text)} {definition.id==='cafe'&&<span aria-hidden="true">☕</span>}</p>{native&&preferences.pronunciation&&russianReading(exercise.exchange.text,words)&&<small className="native-russian-reading" lang="en">{russianReading(exercise.exchange.text,words)}</small>}<small>{exercise.exchange.meaning}</small></div>}{choiceList(preferences.pronunciation)}</>}
        {exercise.kind==='listen'&&questionWord&&<><div className="listen-prompt">{listenByEar?<><button className="listen-play" onClick={()=>listen(questionWord.text)} aria-label="Play the Russian audio"><SoundIcon/> Play</button><button className="listen-slow" onClick={()=>listen(questionWord.text,.3)}>Slower</button>{!progress.feedback&&<button className="listen-skip" onClick={()=>{speech.stop();setListenFallbackAt(progress.index);}}>Can’t listen now?</button>}</>:<div className="listen-fallback"><small>{speech.available&&speech.status!=='error'?'Read how it sounds:':'Audio isn’t available. Read how it sounds:'}</small><strong lang="en">{questionWord.pronunciation}</strong></div>}</div>{choiceList(preferences.pronunciation&&progress.feedback==='correct')}</>}
        {exercise.kind==='match'&&<div className="match-grid" role="group" aria-label="Match each Russian expression with its meaning"><div className="match-column">{exercise.pairs!.map(([ru])=>{const done=matches.includes(ru);return <button key={ru} lang="ru" className={`match-item ${done?'matched':''} ${pick.ru===ru?'selected':''} ${mismatch?.[0]===ru?'mismatch':''}`} aria-pressed={pick.ru===ru} disabled={done||!!progress.feedback} onClick={()=>choosePair('ru',ru)}><span>{displayText(ru)}</span>{native&&preferences.pronunciation&&russianReading(ru,words)&&<small className="native-russian-reading" lang="en">{russianReading(ru,words)}</small>}</button>;})}</div><div className="match-column">{matchOrder(exercise.pairs!).map(([ru,en])=><button key={en} className={`match-item ${matches.includes(ru)?'matched':''} ${pick.en===en?'selected':''} ${mismatch?.[1]===en?'mismatch':''}`} aria-pressed={pick.en===en} disabled={matches.includes(ru)||!!progress.feedback} onClick={()=>choosePair('en',en)}>{en}</button>)}</div></div>}
        {exercise.kind==='sentence'&&<><div className="sentence-prompt">“{exercise.translation}”</div><SentenceWords key={exercise.id} tokens={tokens} setTokens={setTokens} disabled={!!progress.feedback} displayToken={displayText}/><div className="word-bank">{sentenceBank(exercise.tokens!,tokens).map(({word,key,selected},index)=><button key={key} disabled={selected||!!progress.feedback} onClick={()=>{setTokens(ts=>selectSentenceWord(ts,exercise.tokens!,index));setThinkingAt(progress.index);}} lang="ru">{displayText(word)}</button>)}</div>{preferences.pronunciation&&(hintRequested||progress.feedback==='correct')&&<p className="pronunciation-guide">{definition.id==='cafe'?<>Я · ya &nbsp; / &nbsp; хочу́ · ha-CHU &nbsp; / &nbsp; чай · chai</>:exercise.pronunciationGuide}</p>}<p className="small-tip">Drag words to change their order. Tap a word to put it back.</p></>}
        {exercise.kind==='typed'&&<><label className="translation-label" htmlFor={letterTyping?undefined:'translation'}>“{exercise.translation}”</label>
         {letterTyping
          // The app's own answer box: letters come from the buttons below, so the iPhone keyboard never covers the exercise.
          ?<div id="translation" className={`translation-input translation-display translation-boxes${progress.feedback?` is-${progress.feedback}`:''}`} role="textbox" aria-readonly="true" aria-label={`Your answer in Russian, ${typedLetters} letters${selected?`: ${selected}`:', empty'}`}>
            {boxes(exercise.answer,selected).map((char,i)=><span key={i} lang="ru" className={`translation-box${i<given.length?' is-given':''}${!progress.feedback&&i===Array.from(selected).length?' is-next':''}`}>{char}</span>)}
           </div>
          :<input id="translation" ref={inputRef} className={`translation-input${progress.feedback?` is-${progress.feedback}`:''}`} value={selected} placeholder="Type in Russian…" lang="ru" autoFocus={native&&phoneKeyboard} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} disabled={!!progress.feedback} onKeyDown={e=>{if(e.key==='Enter')check();}} onChange={e=>{setSelected(e.target.value);setThinkingAt(progress.index);}}/>}
         {!(native&&phoneKeyboard)&&<div className="letter-bank" aria-label="Russian letter helpers">{exercise.letters!.map(letter=><button className={native&&preferences.pronunciation?'has-sound':undefined} disabled={!!progress.feedback||(letterTyping&&Array.from(selected).length>=typedLetters)} key={letter} onClick={()=>{setSelected(s=>s+letter);if(!native)inputRef.current?.focus();}} lang="ru">{letter}{native&&preferences.pronunciation&&<small lang="en">{letterSound(letter)}</small>}</button>)}<button aria-label="Delete last letter" disabled={!!progress.feedback||Array.from(selected).length<=(letterTyping?given.length:0)} onClick={()=>setSelected(s=>Array.from(s).slice(0,-1).join(''))}>⌫</button></div>}
         {native&&!progress.feedback&&<p className="keyboard-switch">{phoneKeyboard?<>Switch to Russian with 🌐 · <button className="native-text-button" onClick={()=>setPhoneKeyboard(false)}>Use letter buttons</button></>:<button className="native-text-button" onClick={()=>setPhoneKeyboard(true)}>{`Use ${DEVICE} keyboard`}</button>}</p>}
         {preferences.pronunciation&&(hintRequested||progress.feedback==='correct')&&<p className="pronunciation-guide">{exercise.pronunciationGuide}</p>}</>}
       </div>
       {exercise.hint&&progress.feedback!=='correct'&&<div className="lesson-hint"><button className="lesson-hint-button" onClick={showHint} aria-expanded={hintRequested} aria-controls="lesson-hint-text" disabled={hintRequested}>{hintRequested?'Hint shown':'Show a hint'} <span aria-hidden="true">?</span></button>{hintRequested&&<p id="lesson-hint-text" role="status">{displayText(exercise.hint)}</p>}</div>}
       {native?<div className="native-sr-only" aria-live="polite" aria-atomic="true">{progress.feedback?`${trayTitle}${heartLostNow?', one heart lost':''}. ${trayText}${spokenStep&&speakStep.heard?` I heard: ${speakStep.heard}`:''}`:''}</div>:<div className={`feedback ${progress.feedback||''}${!progress.feedback&&exercise.kind!=='vocabulary'?' is-idle':''}`} aria-live="polite" aria-atomic="true">{progress.feedback?<><strong>{(incorrect?'A little practice. You’ve got this.':'✓  That’s it!')}</strong><p>{displayText(incorrect?(exercise.retryFeedback??'Reveal each word and try again.'):exercise.success)}</p>{spokenStep&&speakStep.heard&&<span className="speak-heard-line">I heard: <b lang="ru">{speakStep.heard}</b></span>}</>:exercise.kind==='vocabulary'?<p>{`${revealed.length} of ${words.length} expressions explored. Reveal all ${['zero','one','two','three','four','five','six','seven','eight'][words.length]??words.length}, then check in.`}</p>:null}</div>}

      </>}
         </div>
         {native&&progress.feedback&&!progress.complete&&!progress.failed?<div className={`lesson-bottom lesson-tray is-${progress.feedback}${comboRun?' is-combo':''}`}>
          {nativeCompanion&&<div className="lesson-tray-robot"><NativeRobot companion={nativeCompanion} hold={incorrect?'oops':comboRun?'celebrating':'happy'}/>{!incorrect&&<span className="lesson-tray-sparkles"><Sparkle className="s1"/><Sparkle className="s2"/>{comboRun&&<><Sparkle className="s3"/><Sparkle className="s4"/></>}</span>}</div>}
          <div className="lesson-tray-copy" aria-hidden="true"><strong>{trayTitle}{heartLostNow&&<span className="lesson-tray-heart"><HeartIcon/>−1</span>}</strong><p>{trayText}</p>{spokenStep&&speakStep.heard&&<span className="speak-heard-line">I heard: <b lang="ru">{speakStep.heard}</b></span>}</div>
          <button className={`button lesson-tray-button${incorrect?'':' is-continue'}`} onClick={afterFeedback}>{incorrect?'Try again':'Continue'}</button>
         </div>:!progress.complete&&!progress.failed&&<div className="lesson-bottom"><span className="app-audio-note" role="status" aria-live="polite" aria-atomic="true">{speech.message?speech.message:speech.available?<><SoundIcon/> {native?'Device voice · optional':'Browser voice · optional'}</>:(native?'Russian audio unavailable · use text':'No Russian browser voice · use text')}</span>{progress.feedback?<button className={`button teal${incorrect?'':' is-continue'}`} onClick={afterFeedback}>{incorrect?'Try again':'Continue'} <span>→</span></button>:hearing?<button className="button teal is-continue" onClick={()=>{speech.stop();hearContinue.current=true;setThinkingAt(progress.index);dispatch({type:'check',value:stepExercise.answer});}}>Continue <span>→</span></button>:spokenStep?<>
          {speakStep.phase==='silence'&&<SpeakToast><MicIcon/><span>I didn’t catch anything. Try again a little closer to your {DEVICE}.</span></SpeakToast>}
          {speakStep.phase==='error'&&<SpeakToast><MicIcon/><span>The microphone didn’t start. Try again, or tap Can’t speak now.</span></SpeakToast>}
          <SpeakButton step={speakStep} onSpeak={speakNow} onRetry={()=>{speakStep.reset();playModel();}}/>
          {(speakStep.phase==='idle'||speakStep.phase==='silence'||speakStep.phase==='error')&&<button className="speak-cant" onClick={cantSpeak}>Can’t speak now</button>}
         </>:<>{speakNotice&&<SpeakToast><span>{speakNotice}</span></SpeakToast>}{native&&exercise.kind==='vocabulary'?revealed.length<words.length
          // Phrases first: the bar fills as each one is revealed, then Continue moves straight on (nothing to grade).
          ?<div className="lesson-reveal-progress" role="status" aria-live="polite"><span style={{width:`${revealed.length/words.length*100}%`}}/><b>Reveal all {words.length} · {revealed.length}/{words.length}</b></div>
          :<button className="button teal is-continue" onClick={()=>{hearContinue.current=true;check();}}>Continue <span>→</span></button>
         :<button className="button teal" disabled={!ready} onClick={check}>Check answer <span>→</span></button>}</>}</div>}
         {speakIntro&&<NativeSheet id="native-speak-intro" title="Say it out loud" onClose={()=>setSpeakIntro(false)}><div className="native-sheet-scroll speak-intro"><span className="speak-intro-mic"><MicIcon/></span><p>Some steps ask you to say Russian aloud. {PRODUCT.name} listens only while the speak button is moving, and checks your words on this {DEVICE}. Your voice is never sent anywhere.</p><ul><li>iOS asks twice next: microphone, then speech recognition.</li><li>You can turn speaking off any time in Settings.</li></ul><button className="button teal" onClick={()=>void allowSpeaking()}>Continue</button><button className="native-text-button" onClick={cantSpeak}>Not now</button></div></NativeSheet>}
         {!native&&<div className="ios-home-area" aria-hidden="true"><span/></div>}
        </div>
 );
}
