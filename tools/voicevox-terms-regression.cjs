'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {narrators}=require('./lecture-voice-build.cjs');
const rows=require('./voicevox-terms-review-20261210.json');
assert.equal(rows.length,30);
for(const r of rows){const n=narrators[r.id];assert.ok(n);assert.equal(n.reviewStatus,r.status);assert.equal(n.terms,r.terms);assert.equal(n.credit,r.credit);assert.equal(n.termsNote,r.note);assert.equal(n.reviewRequired,r.status!=='personal-noncommercial-approved');if(!n.reviewRequired)assert.equal(n.personalNoncommercialOnly,true)}
assert.equal(Object.keys(narrators).length,128);
assert.equal(Object.values(narrators).filter(n=>!n.reviewRequired).length,117);
assert.equal(Object.values(narrators).filter(n=>n.reviewRequired).length,11);
console.log('VOICEVOX terms review: 30 checked records; 117 generation targets; 11 held.');
