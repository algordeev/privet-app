import {STRENGTHS,type KnownWord} from './knownWords';

// Small pieces shared by Profile and its words screen.
const paths={
 bolt:'M13 3 5 13.5h6L10 21l8-10.5h-6z',chat:'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5zM8 8.5h8M8 11.8h5',
 gem:'M7 4h10l4 5.5L12 21 3 9.5zM3 9.5h18M9.5 9.5 12 21l2.5-11.5',
 snow:'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5',inf:'M12 12c-2-3-3.6-4.2-5.5-4.2a4.2 4.2 0 0 0 0 8.4C8.4 16.2 10 15 12 12s3.6-4.2 5.5-4.2a4.2 4.2 0 0 1 0 8.4C15.6 16.2 14 15 12 12z',
 check:'m5 12.5 4.5 4.5L19 7.5',cross:'m7 7 10 10M17 7 7 17',chev:'m9 6 6 6-6 6',play:'M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
};
export const Icon=({name}:{name:keyof typeof paths})=><svg className="pf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;

// Building a formatter is slow, so each options set gets one.
const formatters=new Map<string,Intl.DateTimeFormat>();
export function displayDate(day:string,options:Intl.DateTimeFormatOptions){
 const key=JSON.stringify(options);let format=formatters.get(key);
 if(!format){format=new Intl.DateTimeFormat('en-GB',options);formatters.set(key,format);}
 return format.format(new Date(`${day}T12:00:00`));
}
export const plural=(n:number,one:string)=>`${n} ${one}${n===1?'':'s'}`;
// Decoration: the numbers beside it say the same.
export function StrengthBar({words}:{words:KnownWord[]}){return <span className="pf-bar" aria-hidden="true">{STRENGTHS.map(s=>{const n=words.filter(w=>w.strength===s).length;return n?<i key={s} data-s={s} style={{flex:n}}/>:null;})}</span>;}
