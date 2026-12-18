const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = fs.readFileSync(require('node:path').join(__dirname,'../swampscott-buyer-costs.js'),'utf8');
function exercise(kind, values, keys) {
  const outputs=keys.map(result=>({dataset:{result},textContent:''}));
  const error={textContent:''}, listeners={};
  let valid=true;
  const form={dataset:{costTool:kind},checkValidity:()=>valid,querySelectorAll:()=>outputs,querySelector:()=>error,addEventListener:(event,fn)=>listeners[event]=fn};
  vm.runInNewContext(src,{document:{querySelector:()=>form},FormData:class{*[Symbol.iterator](){yield* Object.entries(values)}},Intl});
  return {outputs,error,change(next){Object.assign(values,next);listeners.input();},invalid(){valid=false;listeners.input();},submit(){let prevented=false;listeners.submit({preventDefault(){prevented=true}});assert(prevented)}};
}
const c=exercise('closing',{price:700000,down:10,costs:14000,deposits:15000,credits:5000,reserve:10000},['downAmount','cash','withReserve']);
assert.deepEqual(c.outputs.map(o=>o.textContent),['$70,000','$64,000','$74,000']);
c.change({credits:15000});assert(c.error.textContent);assert(c.outputs.every(o=>o.textContent==='—'));
c.change({credits:0,deposits:100000});assert(c.error.textContent);
c.change({deposits:0});assert.equal(c.outputs[1].textContent,'$84,000');
c.submit();c.invalid();assert(c.error.textContent);
const r=exercise('rent',{rent:3000,price:650000,down:20,rate:6,years:30,tax:7200,insurance:2400,hoa:0,mi:0,maintenance:350,other:0},['payment','own','difference']);
assert.deepEqual(r.outputs.map(o=>o.textContent),['$3,118','$4,268','$1,268']);
r.change({rate:0});assert.deepEqual(r.outputs.map(o=>o.textContent),['$1,444','$2,594','-$406']);
r.change({down:100});assert.deepEqual(r.outputs.map(o=>o.textContent),['$0','$1,150','-$1,850']);r.submit();r.invalid();assert(r.error.textContent);
console.log('PASS closing and rent calculators: normal, zero interest, cash purchase, excess credits/deposits, invalid fields and prevented navigation');
