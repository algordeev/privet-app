import {reviewSource,type ReviewItem,type ReviewState} from './review.ts';
import type {Word} from './curriculum/types.ts';

// The words met so far and how well each is known, from its review box: new (not reviewed right yet),
// learning, and strong (box 4 and up: it comes back after five weeks or more).
export type Strength='new'|'learning'|'strong';
export const STRENGTHS:readonly Strength[]=['new','learning','strong'];
export const STRENGTH_NAMES:Record<Strength,string>={new:'New',learning:'Learning',strong:'Strong'};
export const wordStrength=(item:Pick<ReviewItem,'box'>):Strength=>item.box===0?'new':item.box<4?'learning':'strong';

export type KnownWord={key:string;word:Word;lesson:string;item:ReviewItem;strength:Strength};
// Review also schedules sentences and exercises; only words are listed here.
export function knownWords(state:ReviewState):KnownWord[]{
 return Object.entries(state.items).flatMap(([key,item])=>{
  const source=reviewSource(key);
  return source?.word?[{key,word:source.word,lesson:source.lesson.title,item,strength:wordStrength(item)}]:[];
 });
}
