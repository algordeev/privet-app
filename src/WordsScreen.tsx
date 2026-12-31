import {useState} from 'react';
import {NativeSheet} from './NativeSheet';
import {SubpageHeader} from './SubpageHeader';
import {Icon,StrengthBar,displayDate,plural} from './ProfileParts';
import {STRENGTHS,STRENGTH_NAMES,knownWords,type Strength} from './knownWords';
import {localDay} from './days';
import type {ReviewItem} from './review';
import type {ReviewController} from './useReview';

// Every word met so far, by how well it is known. Tapping one shows its details.
// No onSpeak (no Russian voice on this iPhone): no Listen button, as in lessons.
export function WordsScreen({review,filter:first,onClose,onReview,onSpeak}:{review:ReviewController;filter?:Strength;onClose:()=>void;onReview:()=>void;onSpeak?:(text:string)=>void}){
 const [filter,setFilter]=useState<Strength|undefined>(first),[open,setOpen]=useState<string|null>(null);
 const words=knownWords(review.state),today=localDay(new Date()),shown=words.find(w=>w.key===open);
 const next=(item:ReviewItem)=>item.due<=today?'Today':displayDate(item.due,{weekday:'long',day:'numeric',month:'long'});
 return <><div className="native-profile-scroll pf-screen">
  <SubpageHeader title="Your words" titleId="native-words-title" backLabel="Back to profile" onBack={onClose}/>
  <div className="pf-body">
   <div className="pf-card pf-words"><div className="pf-words-top"><b>{plural(words.length,'word')}</b></div><StrengthBar words={words}/></div>
   {review.due>0&&<button className="button teal pf-wide" onClick={onReview}>Review {review.due} today</button>}
   <div className="pf-filter" role="group" aria-label="Show">{([undefined,...STRENGTHS] as const).map(s=><button key={s??'all'} aria-pressed={filter===s} onClick={()=>setFilter(s)}>{s?STRENGTH_NAMES[s]:'All'}</button>)}</div>
   {STRENGTHS.filter(s=>!filter||s===filter).map(s=>{const list=words.filter(w=>w.strength===s);return <section className="pf-section" key={s}><div className="pf-head"><h2><i data-s={s}/>{STRENGTH_NAMES[s]}</h2><span>{list.length}</span></div>
    {list.length?<ul className="pf-list pf-card">{list.map(w=><li key={w.key}><button onClick={()=>setOpen(w.key)}><span><b lang="ru">{w.word.text}</b><em>{w.word.meaning}</em></span>{w.item.due<=today&&<strong className="pf-due">Today</strong>}<Icon name="chev"/></button></li>)}</ul>:<p className="pf-note">No words here yet.</p>}</section>;})}
  </div></div>
  {shown&&<NativeSheet id="pf-word-sheet" title={shown.word.text} onClose={()=>setOpen(null)}><div className="native-sheet-scroll pf-sheet">
   <p className="pf-meaning">{shown.word.meaning}<em>{shown.word.pronunciation}</em></p>
   {onSpeak&&<button className="pf-listen" onClick={()=>onSpeak(shown.word.text)}><Icon name="play"/> Listen</button>}
   <ul className="pf-list"><li><span>How well you know it</span><strong>{STRENGTH_NAMES[shown.strength]}</strong></li><li><span>Next review</span><strong>{next(shown.item)}</strong></li><li><span>Reviewed</span><strong>{plural(shown.item.reviews,'time')}</strong></li><li><span>From the lesson</span><strong>{shown.lesson}</strong></li></ul>
  </div></NativeSheet>}</>;
}
