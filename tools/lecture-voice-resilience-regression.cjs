'use strict';
const assert=require('node:assert/strict');
const {inventory,partitionItems,alternateMatrix,narrators}=require('./lecture-voice-build.cjs');
const {runPartition}=require('./lecture-voice-run.cjs');
const all=inventory(),expected=Object.values(narrators).filter(n=>n.id!=='zundamon'&&!n.reviewRequired);
const matrix=alternateMatrix('').include;
assert.equal(matrix.length,expected.length*2);
assert.deepEqual([...new Set(matrix.map(x=>x.narrator))].sort(),expected.map(n=>n.id).sort());
assert.equal(alternateMatrix('vv-23').include.length,2);
assert.throws(()=>alternateMatrix('vv-20'));
assert.equal(matrix[0].narrator,'vv-23');
const rows=Array.from({length:11},(_,i)=>({key:'castle-'+(i+1),texts:['sample']}));
const seen=new Set(),fail='castle-3',good='castle-4',count={[good]:0};
const report=runPartition({all:rows,part:0,total:1,batchSize:3,log:{warn(){}},run:(kind,s)=>{
 const items=partitionItems(rows,0,1,s);
 if(kind==='build'){
  if(items.some(i=>i.key===fail))throw Error('fixture permanent failure');
  if(items.some(i=>i.key===good)&&s.onlyKey===good&&count[good]++===0)throw Error('fixture transient failure');
 }else{for(const item of items)seen.add(item.key)}
}});
assert.equal(report.expected,11);
assert.deepEqual(report.failed.map(x=>x.key),[fail]);
assert.equal(seen.size,10);
assert(!seen.has(fail));assert(seen.has('castle-11'));assert.equal(count[good],2);
for(let p=0;p<2;p++){const items=partitionItems(all,p,2,{batchSize:0,onlyKey:''});const covered=[];for(let i=0;i<Math.ceil(items.length/6);i++)covered.push(...partitionItems(all,p,2,{batchSize:6,batchIndex:i,onlyKey:''}));assert.deepEqual(covered.map(x=>x.key).sort(),items.map(x=>x.key).sort());}
const reused=runPartition({all:rows,part:0,total:1,batchSize:3,previous:'/mock',missing:()=>0,run:()=>{throw Error('must skip saved audio')},log:{warn(){}}});
assert.equal(reused.reused,11);assert.equal(reused.failed.length,0);
console.log('PASS: every approved voice planned; exact partition coverage; failing lecture isolated; valid prior work skipped');
