import type {CyrillicLetter} from './cyrillic';
import type {SpeakingController} from './useSpeaking';
import type {Word} from './curriculum/types';
import {useEffect} from 'react';
import {LessonPanel} from './LessonPanel';
import {useLesson,type LessonController} from './useLesson';
import {REVIEW_SESSION_PREFIX} from './nativeStats';
import type {NativeStatsController} from './useNativeStats';
import type {ReviewSession} from './review';
import type {ReviewController} from './useReview';
import type {NativeCompanionController} from './useNativeCompanion';
import {reviewActivityTitle,useLessonActivity} from './useLessonActivity';
import type {PhysicalCompanionController} from './usePhysicalCompanion';

// Home: a slim one-line bar while words are due for review; nothing otherwise.
export function ReviewBar({review,onStart}:{review:ReviewController;onStart:()=>void}){
 const {due,onMini}=review;
 if(!due)return null;
 return <button id="native-review-open" className="native-review-bar" aria-label={`Start review, ${due} due`} onClick={onStart}>
  <span className="native-review-bar-icon" aria-hidden="true">↻</span>
  <span className="native-review-bar-text">{due} {due===1?'word':'words'} to review{onMini>0&&<small>{onMini===due?(due===1?'Also on your Mini':'All on your Mini too'):`${onMini} on your Mini too`}</small>}</span>
  <span className="native-review-bar-go">Start <span aria-hidden="true">→</span></span>
 </button>;
}

// One mounted session per started review; hearts are unlimited so review never costs or refills them.
// onPrint: print a strip from this review, with each item's first-try result (only while a printer is connected).
export function NativeReviewSession({speaking,session,sessionId,shared,review,companion,physical,activity,onClose,onPrint,onPrintLetter,closeLabel}:{closeLabel?:string;speaking?:SpeakingController;onPrintLetter?:(letter:CyrillicLetter,words:readonly Word[])=>void;onPrint?:(session:ReviewSession,results:readonly boolean[])=>void;session:ReviewSession;sessionId:string;shared:LessonController;review:ReviewController;companion:NativeCompanionController;physical:PhysicalCompanionController;activity:NativeStatsController;onClose:()=>void}){
 const controller=useLesson({definition:session.definition,persistSession:false,saveResults:false,unlimitedHearts:true,sharedSpeech:shared.speech,sharedPreferences:{value:shared.preferences,set:shared.setPreferences},onTransition:(previous,next,action)=>{
  companion.onTransition(previous,next,action);
  physical.onTransition(previous,next,action,session.definition.id);
  activity.onTransition(previous,next,action,`${REVIEW_SESSION_PREFIX}${sessionId}`);
  if(action.type==='continue'&&!previous.complete&&next.complete&&!next.failed)review.finish(session,next.results);
 }});
 useEffect(()=>{controller.lessonHeading.current?.focus({preventScroll:true});},[]);
 // The same island as a lesson, while you're away mid-review: reviews keep the streak too.
 useLessonActivity({lesson:{id:'review',title:reviewActivityTitle(session.items.length)},active:true,
  finished:controller.progress.complete||!!controller.progress.failed,done:controller.progress.index,total:session.definition.exercises.length});
 return <div className="native-lesson-view"><LessonPanel controller={controller} native review speaking={speaking} onListen={physical.onListen} onListenEnd={physical.onListenEnd} onHint={physical.onHint} onReveal={physical.onReveal} onMatchPair={physical.onMatchPair} nativeCompanion={companion} onPrintLetter={onPrintLetter} onPrintPractice={onPrint&&controller.progress.complete?()=>onPrint(session,controller.progress.results):undefined} onClose={onClose} closeLabel={closeLabel}/></div>;
}
