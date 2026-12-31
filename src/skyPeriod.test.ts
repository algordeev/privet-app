import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {skyPeriod,skyStatusBar} from './skyPeriod.ts';

test('the sky changes at 5, 11, 17 and 21',()=>{
 const hours=Array.from({length:24},(_,hour)=>skyPeriod(hour));
 assert.deepEqual(hours,[...Array(5).fill('night'),...Array(6).fill('morning'),...Array(6).fill('day'),...Array(4).fill('evening'),...Array(3).fill('night')]);
});

test('the status bar turns white over the night sky, and over the evening riverbank',()=>{
 for(const pastSky of [false,true]){
  assert.equal(skyStatusBar('night',pastSky),'light');
  for(const period of ['morning','day'] as const)assert.equal(skyStatusBar(period,pastSky),'default');
 }
 assert.equal(skyStatusBar('evening',false),'default');assert.equal(skyStatusBar('evening',true),'light');
});

test('past Profile’s sky comes its page, so the status bar follows the theme',()=>{
 for(const period of ['morning','day','evening','night'] as const){
  assert.equal(skyStatusBar(period,true,'page'),'default');
  assert.equal(skyStatusBar(period,false,'page'),skyStatusBar(period,false));
 }
});

test('every sky has all its colours, in light and in dark',()=>{
 const css=readFileSync(new URL('./homeSky.css',import.meta.url),'utf8');
 const names=['top','low','far','city','window','water','deep','disc','gold','bank','edge'];
 for(const theme of ['','html[data-theme="dark"] '])for(const period of ['morning','day','evening','night']){
  const rule=css.split('\n').find(line=>line.startsWith(`${theme}[data-sky="${period}"] {`));
  assert.ok(rule,`${theme||'light '}${period}`);
  for(const name of names)assert.match(rule,new RegExp(`--sky-${name}:#[0-9a-f]{6};`),`${theme}${period}: ${name}`);
 }
});
