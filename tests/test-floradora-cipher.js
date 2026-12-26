'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const candidate=path.join(__dirname,'..','js','floradora-cipher.js');
const F=require(fs.existsSync(candidate)?candidate:'./floradora-cipher.js');
let checks=0;
function eq(a,b){assert.deepEqual(a,b);checks++;}
function rejects(fn,pattern){assert.throws(fn,pattern);checks++;}

// Published Appendix p.170: these expectations are fixed independently of code.
const out=F.encrypt(F.sample,F.rowA,F.rowB);
eq(out.output,'21271 31085 05031 56839');
eq(out.trace.map(x=>x.firstSum),['52035','40580','28844','55055']);
eq(out.trace.map(x=>x.removeB),['52035','40580','28844','55055']);
eq(out.trace.map(x=>x.recoveredCode),['72731','29550','36139','88421']);
eq(F.decrypt('21271 31085 05031 56839',F.rowA,F.rowB).output,F.sample);
eq(F.encrypt('  spain\npropose attack\tgibraltar  ',F.rowA,F.rowB).normalized,F.sample);
eq(F.subtract('91254','18846'),'83418');
eq(F.complement('18846'),'92264');
eq(F.add('91254','92264'),'83418');
eq(F.complement('00000'),'00000');
eq(F.add('99999','11111'),'00000');
eq(F.subtract('00000','11111'),'99999');
eq(F.add('00009','00001'),'00000'); // A carry must not enter the tens place.
eq(F.indicators(),[{key:'3915',bigram:'QG',lookup:'7441',row:'0356'},{key:'2280',bigram:'HA',lookup:'2690',row:'4870'}]);
for(let a=0;a<10;a++) for(let b=0;b<10;b++){
  const x=String(a).repeat(5),y=String(b).repeat(5);
  eq(F.add(x,y),String((a+b)%10).repeat(5));
  eq(F.subtract(x,y),String((a-b+10)%10).repeat(5));
  eq(F.subtract(F.add(x,y),y),x);
}
for(const word of Object.keys(F.codebook)){
  const r=F.encrypt(word,'99999','11111');
  eq(F.decrypt(r.output,'99999','11111').output,word);
}
const numeric=F.encrypt('00000 99999 01234','12345 00001 98765','67890 11111 00100','groups');
eq(F.decrypt(numeric.output,'12345 00001 98765','67890 11111 00100','groups').output,'00000 99999 01234');
eq(F.parseGroups('00001\n00002'),['00001','00002']);
rejects(()=>F.encrypt('HELLO', '00000','00000'),/not in this four-entry excerpt/);
rejects(()=>F.encrypt('SPAIN,','00000','00000'),/not in this four-entry excerpt/);
rejects(()=>F.encrypt('',[],[]),/Enter words/);
rejects(()=>F.encrypt(F.sample,F.rowA.slice(0,2),F.rowB),/exactly 4/);
rejects(()=>F.encrypt('SPAIN',F.rowA,F.rowB),/exactly 1/);
rejects(()=>F.encrypt('SPAIN','0000','00000'),/exactly 5/);
rejects(()=>F.encrypt('SPAIN','0000x','00000'),/exactly 5/);
rejects(()=>F.encrypt('SPAIN',[0],['00000']),/exactly 5/);
rejects(()=>F.encrypt('SPAIN','-0001','00000'),/exactly 5/);
rejects(()=>F.decrypt('12345','00000','00000'),/Recovered group 12345/);
eq(F.decrypt('12345','00000','00000','groups').output,'12345');
rejects(()=>F.decrypt('21271 31085 05031 56839',F.rowA,F.rowB.slice(0,3)),/exactly 4/);
rejects(()=>F.encrypt('1234 05678','00000 00000','00000 00000','groups'),/exactly 5/);
rejects(()=>F.encrypt('SPAIN','00000','00000','unknown'),/Choose/);
rejects(()=>F.add('00001','1'),/exactly 5/);
rejects(()=>F.subtract('001','00001'),/exactly 5/);
rejects(()=>F.parseGroups(new Array(1)),/exactly 5/);
console.log('Floradora encoding checks passed: '+checks);
