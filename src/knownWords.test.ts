import test from 'node:test';
import assert from 'node:assert/strict';
import {knownWords,wordStrength} from './knownWords.ts';
import {emptyReview,INTERVALS,MAX_BOX,recordLesson} from './review.ts';
import {nativeLessons} from './lessons.ts';

test('a word is new until reviewed right, and strong once it waits five weeks or more',()=>{
 assert.deepEqual(INTERVALS.map((_,box)=>wordStrength({box})),['new','learning','learning','learning','strong','strong']);
 for(let box=0;box<=MAX_BOX;box++)assert.equal(wordStrength({box})==='strong',INTERVALS[box]>=35);
});

test('only words are listed, each with its lesson; sentences and exercises are not',()=>{
 assert.deepEqual(knownWords(emptyReview()),[]);
 const cafe=nativeLessons[0],state=recordLesson(emptyReview(),cafe.id,cafe.exercises.map(()=>true),'2026-12-01');
 const words=knownWords(state);
 assert.deepEqual(words.map(w=>w.word.id).sort(),cafe.words.map(w=>w.id).sort());
 assert.ok(Object.keys(state.items).length>words.length,'The lesson also schedules exercises');
 assert.ok(words.every(w=>w.lesson===cafe.title&&w.strength==='new'));
});
