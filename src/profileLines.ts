// What the robot says on Profile: about your progress, never the greeting home already gave.
// The most useful line comes first; tapping the robot goes on to the next one.
export type ProfileFacts={words:number;strong:number;due:number;streak:number;best:number;todayXp:number;weekXp:number;practisedToday:boolean;bonus:{earned:boolean;left:number;gems:number}};
const n=(count:number,one:string)=>`${count} ${one}${count===1?'':'s'}`;
export function profileLines(f:ProfileFacts):string[]{
 if(!f.words&&!f.streak&&!f.best)return ['Finish your first lesson and I’ll keep track of it here.'];
 const lines:string[]=[];
 if(!f.practisedToday&&f.streak>0)lines.push(f.bonus.left===1?`${n(f.streak,'day')} in a row! Practise today for ${f.bonus.gems} bonus gems.`:`${n(f.streak,'day')} in a row! Practise today to keep it going.`);
 if(f.practisedToday)lines.push(f.bonus.earned?`${n(f.streak,'day')} in a row! You earned ${f.bonus.gems} bonus gems.`:`${f.todayXp} XP today. Nice work!`);
 if(!f.practisedToday&&f.streak===0)lines.push(f.words?`You still know ${n(f.words,'word')}. Let’s start a new streak!`:'Ready to start a new streak?');
 if(f.strong)lines.push(`${n(f.strong,'word')} already ${f.strong===1?'feels':'feel'} easy for you.`);
 if(f.due)lines.push(`${f.due} to review today. It only takes a few minutes.`);
 if(f.weekXp)lines.push(`${f.weekXp} XP in seven days. Look at you go!`);
 return lines;
}
