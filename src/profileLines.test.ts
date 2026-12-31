import test from 'node:test';
import assert from 'node:assert/strict';
import {profileLines,type ProfileFacts} from './profileLines.ts';

const facts=(over:Partial<ProfileFacts>={}):ProfileFacts=>({words:10,strong:0,due:0,streak:3,best:6,todayXp:0,weekXp:0,practisedToday:false,bonus:{earned:false,left:4,gems:10},...over});
const first=(over:Partial<ProfileFacts>={})=>profileLines(facts(over))[0];

test('the robot’s first line on Profile fits the day',()=>{
 assert.equal(first(),'3 days in a row! Practise today to keep it going.');
 assert.equal(first({streak:6,bonus:{earned:false,left:1,gems:10}}),'6 days in a row! Practise today for 10 bonus gems.');
 assert.equal(first({practisedToday:true,todayXp:24}),'24 XP today. Nice work!');
 assert.equal(first({streak:7,practisedToday:true,todayXp:24,bonus:{earned:true,left:0,gems:10}}),'7 days in a row! You earned 10 bonus gems.');
 assert.equal(first({streak:0}),'You still know 10 words. Let’s start a new streak!');
 assert.equal(first({streak:0,words:0}),'Ready to start a new streak?');
});

test('a newcomer gets one line, and there is always one to say',()=>{
 assert.deepEqual(profileLines(facts({words:0,streak:0,best:0})),['Finish your first lesson and I’ll keep track of it here.']);
 for(const practisedToday of [false,true])for(const streak of [0,1])for(const words of [0,1])assert.ok(profileLines(facts({practisedToday,streak,words,best:1})).length>0);
});

test('tapping goes on to strong words, today’s review and the week; one is singular',()=>{
 assert.deepEqual(profileLines(facts({strong:2,due:4,weekXp:96})).slice(1),['2 words already feel easy for you.','4 to review today. It only takes a few minutes.','96 XP in seven days. Look at you go!']);
 assert.ok(profileLines(facts({strong:1})).includes('1 word already feels easy for you.'));
 assert.equal(first({streak:1}),'1 day in a row! Practise today to keep it going.');
});
