import {profileLines} from './profileLines';
import {weeklyBonusProgress} from './streak';
import {localDay} from './days';
import {useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {PrintIcon,GearIcon} from './Icons';
import {lessonById} from './lessons';
import {CountedNumber} from './CountedNumber';
import {GEM_RULES} from './gems';
import {HomeSky,useHomeSky} from './HomeSky';
import {NativeRobot} from './NativeRobot';
import {NativeSheet} from './NativeSheet';
import {Icon,StrengthBar,displayDate,plural} from './ProfileParts';
import {STRENGTHS,STRENGTH_NAMES,knownWords,type Strength} from './knownWords';
import type {FirstRun} from './firstRun';
import type {ReviewController} from './useReview';
import type {LessonController} from './useLesson';
import type {NativeCompanionController} from './useNativeCompanion';
import type {NativeStatsController} from './useNativeStats';
import type {SubscriptionController} from './useSubscription';
import {DEVICE} from './device';
import './profileSky.css';

export function ProfileIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>;}
export function StreakIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 3c1 5-4 6-3 10 1-1 2-2 2-4 4 2 6 5 5 8a6 6 0 0 1-11-4c0-4 4-6 7-10Z"/></svg>;}
// What they chose on the welcome screens.
const PURPOSE:Record<NonNullable<FirstRun['reason']>,string>={Travel:'Russian for travel',Conversations:'Russian for conversations',Studies:'Russian for your studies',Culture:'Russian for exploring culture'};
// Where Profile was scrolled when you opened something from it; home resets it.
export const profileMemory={scroll:0};
// How far Profile scrolls before its page, not the sky, is under the status bar.
const PAST_PROFILE_SKY=175;
function Tile({id,tone,icon,value,unit,label,onClick}:{id?:string;tone:string;icon:ReactNode;value:number;unit:string;label:string;onClick:()=>void}){
 return <button id={id} className="pf-tile" data-tone={tone} onClick={onClick}>{icon}<span><b><CountedNumber value={value} delay={300}/> <small>{unit}</small></b><em>{label}</em></span></button>;
}

export function NativeProfile({activity,subscription,companion,review,controllers,reason,onPlus,onClose,onPrint,onSettings,onStreak,onGems,onWords,onReview,onLesson}:{
 activity:NativeStatsController;subscription:SubscriptionController;companion:NativeCompanionController;review:ReviewController;controllers:LessonController[];reason:FirstRun['reason'];
 onPlus:()=>void;onClose:()=>void;onPrint?:()=>void;onSettings:()=>void;onStreak:()=>void;onGems:()=>void;onWords:(filter?:Strength)=>void;onReview:()=>void;onLesson:(id:string)=>void}){
 const {stats,summary,persistent}=activity,[pastSky,setPastSky]=useState(false),[atTop,setAtTop]=useState(true),sky=useHomeSky(pastSky,'page');
 const scroller=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{if(scroller.current)scroller.current.scrollTop=profileMemory.scroll;},[]);
 const [sheet,setSheet]=useState<'xp'|'result'|null>(null);
 const [picked,setPicked]=useState<string|null>(null);
 const close=()=>setSheet(null);
 const words=knownWords(review.state);
 const weekXp=summary.week.reduce((sum,day)=>sum+day.xp,0),top=Math.max(1,...summary.week.map(day=>day.xp));
 const since=Object.keys(stats.days).sort()[0],day=summary.week.find(item=>item.day===picked);
 const [line,setLine]=useState(0);
 const lines=profileLines({words:words.length,strong:words.filter(w=>w.strength==='strong').length,due:review.due,streak:summary.current,best:summary.best,todayXp:summary.todayXp,weekXp,practisedToday:summary.week.some(day=>day.today&&day.finishes>0),bonus:weeklyBonusProgress(stats,localDay(new Date()),summary.current)});
 const latest=stats.latest,lesson=latest?lessonById(latest.lessonId):null;
 const saved=lesson?controllers.find(item=>item.definition.id===lesson.id)?.saved.completion:undefined;
 // The steps are listed only when the saved lesson result is this same attempt.
 const attempt=saved&&saved.results.filter(Boolean).length===latest?.firstTry?saved:undefined;
 return <><div className="pf-behind" data-sky={sky} aria-hidden="true"/><div className="pf-strip" data-sky={sky} data-past={pastSky} data-top={atTop} aria-hidden="true"/><div className="native-profile-scroll pf" data-sky={sky} ref={scroller} onScroll={event=>{profileMemory.scroll=event.currentTarget.scrollTop;setPastSky(event.currentTarget.scrollTop>=PAST_PROFILE_SKY);setAtTop(event.currentTarget.scrollTop<4);}}>
  <div className="pf-top"><HomeSky period={sky} river={62}/>
   <header className="native-profile-navigation"><button className="app-icon-button" onClick={onClose} aria-label="Back to home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><h1 id="native-profile-title" className="native-sr-only" tabIndex={-1}>Profile</h1><button id="native-profile-settings" className="app-icon-button" aria-label="Settings" onClick={onSettings}><GearIcon/></button></header>
   <div className="pf-robot"><NativeRobot companion={{...companion,tap:()=>{companion.tap();setLine(line+1);}}}/><div className="native-companion-bubble"><p role="status" key={line}>{lines[line%lines.length]}</p></div></div>
  </div>
  <div className="pf-body">
   <div className="pf-who"><h2>Your learning{subscription.plus&&<span className="pf-plus-tag">Plus</span>}</h2><p>{(reason&&PURPOSE[reason])??'Beginner Russian'}{since&&` · since ${displayDate(since,{month:'long',year:'numeric'})}`}</p></div>
   <div className="pf-tiles">
    <Tile id="native-profile-streak" tone="streak" icon={<StreakIcon/>} value={summary.current} unit={summary.current===1?'day':'days'} label={`Streak · best ${summary.best}`} onClick={onStreak}/>
    <Tile tone="xp" icon={<Icon name="bolt"/>} value={summary.totalXp} unit="XP" label="Total earned" onClick={()=>setSheet('xp')}/>
    <button id="native-profile-gems" className="pf-tile pf-wallet" onClick={onGems} aria-label={`${plural(summary.gems,'gem')}, ${summary.freezes} of ${GEM_RULES.maxFreezes} streak freezes; open gems`}>
     <Icon name="gem"/><span><b><CountedNumber value={summary.gems} delay={300}/> <small>{summary.gems===1?'gem':'gems'}</small></b><em>{summary.freezes<GEM_RULES.maxFreezes?`A freeze costs ${GEM_RULES.freeze}`:'To spend'}</em></span>
     <span className="pf-freezes"><span>{Array.from({length:GEM_RULES.maxFreezes},(_,i)=><i key={i} data-on={i<summary.freezes}><Icon name="snow"/></i>)}</span><em>{summary.freezes} of {GEM_RULES.maxFreezes} freezes</em></span>
    </button>
   </div>
   <section className="pf-section" aria-labelledby="pf-words"><h2 id="pf-words">Your words</h2>{words.length?<div className="pf-card pf-words">
    <div className="pf-words-top"><button id="native-profile-words" onClick={()=>onWords()}><b>{plural(words.length,'word')}</b><Icon name="chev"/></button>{review.due>0?<button className="pf-link" onClick={onReview}>{review.due} to review today</button>:<span>Nothing to review today</span>}</div>
    <StrengthBar words={words}/>
    <div className="pf-legend">{STRENGTHS.map(s=><button key={s} onClick={()=>onWords(s)}><i data-s={s}/><span><b>{words.filter(w=>w.strength===s).length}</b> {STRENGTH_NAMES[s].toLowerCase()}</span></button>)}</div>
   </div>:<p className="pf-card pf-empty">Finish a lesson and its words appear here.</p>}</section>
   <section className="pf-section" aria-labelledby="pf-week"><div className="pf-head"><h2 id="pf-week">Last seven days</h2><button className="pf-link" onClick={()=>setSheet('xp')}>{weekXp} XP</button></div><div className="pf-card pf-week">
    <div className="pf-days">{summary.week.map(item=><button key={item.day} aria-pressed={picked===item.day} data-today={item.today} aria-label={`${displayDate(item.day,{weekday:'long',day:'numeric',month:'long'})}: ${item.xp} XP`} onClick={()=>setPicked(picked===item.day?null:item.day)}><small>{item.xp}</small><i data-on={item.xp>0} style={{height:Math.max(6,84*item.xp/top)}}/><span>{item.today?'Today':displayDate(item.day,{weekday:'short'})}</span></button>)}</div>
    {day&&<p className="pf-day" role="status"><b>{day.today?'Today':displayDate(day.day,{weekday:'long',day:'numeric',month:'long'})}</b><span>{day.finishes?`${plural(day.finishes,'practice session')}, ${day.xp} XP`:day.today?'No practice yet':'No practice'}</span></p>}
   </div></section>
   {latest&&lesson&&<button id="native-profile-last" className="pf-card pf-last" onClick={()=>setSheet('result')}><Icon name="check"/><span><b>{lesson.title}</b><em>Last lesson{latest.day?` · ${displayDate(latest.day,{day:'numeric',month:'long'})}`:''}</em></span><strong>{latest.firstTry}/{lesson.exercises.length}</strong><Icon name="chev"/></button>}
   <section className="pf-card pf-plus"><Icon name="inf"/><div><b>Privet Plus</b><p>{subscription.plus?'Every lesson and unlimited hearts are yours':'Every lesson and unlimited hearts'}</p></div><button id="native-profile-plus-open" className="button teal" onClick={onPlus}>{subscription.plus?'Manage Plus':'Get Plus'}</button></section>
   <footer className="pf-foot">{onPrint&&<button className="pf-link" id="native-profile-print" onClick={onPrint}><PrintIcon/> Print today’s receipt</button>}<p>{persistent?`Your statistics stay on this ${DEVICE}. No account needed.`:'Local saving is unavailable. These statistics last for this session.'}</p></footer>
  </div>
 </div>
 {sheet==='xp'&&<NativeSheet id="pf-xp-sheet" title="Your XP" onClose={close}><div className="native-sheet-scroll pf-sheet">
  <div className="pf-trio"><p><b>{summary.todayXp}</b>Today</p><p><b>{weekXp}</b>Seven days</p><p><b>{summary.totalXp}</b>In total</p></div>
  <h3>How you earn it</h3>
  <ul className="pf-list"><li><span>Finish a lesson</span><strong>10 XP</strong></li><li><span>Each heart you have left</span><strong>+1 XP</strong></li><li><span>Each answer in your best run without a mistake</span><strong>+1 XP</strong></li></ul>
 </div></NativeSheet>}
 {sheet==='result'&&lesson&&latest&&<NativeSheet id="pf-result-sheet" title={lesson.title} onClose={close}><div className="native-sheet-scroll pf-sheet">
  <p className="pf-note">{latest.firstTry} of {lesson.exercises.length} right on the first try{latest.day?`, ${displayDate(latest.day,{day:'numeric',month:'long',year:'numeric'})}`:''}</p>
  {attempt&&<ul className="pf-list pf-steps">{lesson.exercises.map((exercise,i)=><li key={exercise.id} data-ok={attempt.results[i]}><Icon name={attempt.results[i]?'check':'cross'}/><span>{exercise.title}{!attempt.results[i]&&<em>Not right on the first try</em>}</span></li>)}</ul>}
  <button className="button teal" onClick={()=>onLesson(lesson.id)}>Open this lesson</button>
 </div></NativeSheet>}</>;
}

