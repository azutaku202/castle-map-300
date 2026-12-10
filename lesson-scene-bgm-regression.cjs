'use strict';
const assert=require('node:assert/strict'),m=require('./castle-bgm.js');
const cases=[["戦いの背景","castle-opening"],["縄張りと構造","castle-structure"],["前哨戦","castle-tension"],["長久手での戦闘","castle-battle"],["勝家の最期","castle-reflect"],["戦いの後の和睦","castle-outcome"],["現地で学ぶ","castle-visit"]];
for(const [title,id] of cases)assert.equal(m.lessonTheme({title},1,6),id,title);
for(const id of Object.keys(m.LESSON_THEMES)){const b=m.originalStudySamples(4000,id);assert(b.length&&b.every(Number.isFinite)&&b.some(v=>v!==0),id);assert.equal(m.selectMusic(id,new Map(),'auto',{active:true,playing:true,track:id},'pending'),id);assert.equal(m.selectMusic(id,new Map(),'auto',{active:true,playing:false,track:id},'pending'),null);assert.equal(m.selectMusic(id,new Map(),'auto',{active:true,playing:true,track:id},'declined'),null)}
console.log('Scene music classification and offline loop selection OK');
