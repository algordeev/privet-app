import {useEffect,useId,useState,type CSSProperties} from 'react';
import {Capacitor} from '@capacitor/core';
import {appearancePlugin} from './useAppearance';
import {skyPeriod,skyStatusBar,type SkyPeriod} from './skyPeriod';

// The part of the day on this phone's clock. Checked every minute, and at once when the app returns.
// Over a dark sky or riverbank iOS's status bar turns white; leaving home hands it back to the theme.
export function useHomeSky(pastSky:boolean,ground:'bank'|'page'='bank'):SkyPeriod{
 const [period,setPeriod]=useState(()=>skyPeriod(new Date().getHours()));
 useEffect(()=>{
  const check=()=>setPeriod(skyPeriod(new Date().getHours()));
  const timer=setInterval(check,60_000);
  document.addEventListener('visibilitychange',check);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check);};
 },[]);
 const style=skyStatusBar(period,pastSky,ground);
 useEffect(()=>{
  if(style==='default'||!Capacitor.isNativePlatform()||!Capacitor.isPluginAvailable('PrivetAppearance'))return;
  const set=(next:'light'|'default')=>void appearancePlugin.setStatusBar({style:next}).catch(()=>{/* The clock follows the theme. */});
  set(style);
  return ()=>set('default');
 },[style]);
 return period;
}

// How far home scrolls before the riverbank is what's under the status bar.
export const PAST_SKY=200;
const paint=(name:string):CSSProperties=>({fill:`var(--sky-${name})`});
// The skyline is 390 wide and repeats, so it also fills wider iPhones and an iPad in landscape.
const REPEATS=[0,390,780,1170];
const WINDOWS=[[18,122],[30,122],[18,134],[42,134],[64,112],[64,124],[76,136],[150,130],[162,130],[174,138],[292,118],[304,118],[292,130],[316,130],[346,126],[358,138],[370,126]];
// Scattered evenly but fixed, so they never reshuffle; none behind the logo.
const STARS=Array.from({length:41},(_,i)=>({x:Math.round((i+1)*.618034%1*390),y:Math.round((i+1)*.754878%1*118),r:(i+1)%5===0?1.3:.8})).filter(star=>!(star.x<160&&star.y>22&&star.y<76));
// More stars above the picture: behind the status bar, and in the sky that shows when home is pulled down.
const scatter=(n:number)=>{const value=Math.sin(n*12.9898)*43758.5453;return value-Math.floor(value);};
const HIGH_STARS=Array.from({length:170},(_,i)=>({x:Math.round(scatter(i+1)*390),y:Math.round(scatter(i+301)*600),r:i%5===0?1.3:.8}));
// Low on the left or right at sunrise and sunset, high at noon and at night.
const DISC:Record<SkyPeriod,{x:number|string;y:number;glow:[number,number]}>={
 morning:{x:'85%',y:126,glow:[46,31]},day:{x:163,y:97,glow:[28,23]},evening:{x:'15%',y:118,glow:[46,31]},night:{x:163,y:97,glow:[28,23]},
};

// Decoration only: home's own content says everything VoiceOver needs. Drawn in points, up from the bank.
// river: how much water shows between the city and the bank (Profile's banner is lower than home's).
export function HomeSky({period,river=92}:{period:SkyPeriod;river?:number}){
 const id=useId(),disc=DISC[period];
 return <div className="home-sky" aria-hidden="true">
 <div className="home-sky-above"><svg><defs><g id={`${id}high`} fill="#fff">{HIGH_STARS.map((star,i)=><circle key={i} cx={star.x} cy={star.y} r={star.r}/>)}</g></defs>
  <g style={{opacity:'var(--sky-stars)'}}>{REPEATS.map(x=><use key={x} href={`#${id}high`} x={x}/>)}</g></svg></div>
 <svg>
  <defs>
   <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{stopColor:'var(--sky-top)'}}/><stop offset="1" style={{stopColor:'var(--sky-low)'}}/></linearGradient>
   <linearGradient id={`${id}river`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{stopColor:'var(--sky-water)'}}/><stop offset="1" style={{stopColor:'var(--sky-deep)'}}/></linearGradient>
   <g id={`${id}stars`} fill="#fff">{STARS.map(star=><circle key={star.x} cx={star.x} cy={star.y} r={star.r}/>)}</g>
   <g id={`${id}city`}>
    <path style={paint('far')} d="M0 152V128h22v-8h26v12h30v-9h34v7h28v-12h24v10h40v-8h30v12h34v-10h36v8h30v-12h28v10h28v24z"/>
    <path style={paint('city')} d="M0 152V114h54v-10h38v24h26v24zM136 152v-28h52v28zM280 152v-42h48v10h62v32zM203 152v-24h36v24zM208 128v-9h26v9zM209 119c-6-9 3-14 12-24 9 10 18 15 12 24z"/>
    <path style={{fill:'none',stroke:'var(--sky-gold)'}} strokeWidth="2" d="M221 96V84M217 88h8"/>
    <path style={paint('gold')} d="M213 116c-3-6 3-10 8-16 1 6-3 10-2 16zM107 128l3-46 3 46z"/>
    <g style={paint('window')}>{WINDOWS.map(([x,y])=><rect key={`${x}-${y}`} x={x} y={y} width="5" height="6" rx="1"/>)}</g>
   </g>
  </defs>
  <rect width="100%" height="152" fill={`url(#${id}sky)`}/>
  <g style={{opacity:'var(--sky-stars)'}}>{REPEATS.map(x=><use key={x} href={`#${id}stars`} x={x}/>)}</g>
  <g style={paint('disc')}><circle cx={disc.x} cy={disc.y} r={disc.glow[0]} opacity=".16"/><circle cx={disc.x} cy={disc.y} r={disc.glow[1]} opacity=".2"/><circle cx={disc.x} cy={disc.y} r="17"/></g>
  {REPEATS.map(x=><use key={x} href={`#${id}city`} x={x}/>)}
  <rect y="151" width="100%" height={river} fill={`url(#${id}river)`}/>
  <rect y={144+river} width="100%" height="56" style={paint('bank')}/><rect y={144+river} width="100%" height="5" style={paint('edge')}/>
 </svg></div>;
}
