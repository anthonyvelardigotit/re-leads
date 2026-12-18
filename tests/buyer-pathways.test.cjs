const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const source = fs.readFileSync(path.join(root,'buyer-representation.js'),'utf8');
for(const market of ['swampscott','marblehead','north-shore']){
  const html=fs.readFileSync(path.join(root,market+'-buyers-agent.html'),'utf8');
  const events=[],request={value:'Consultation'},listeners={};
  const choices=[['personalized_search','Personalized MLS search'],['listing_review','Specific listing review'],['consultation','Consultation'],['mls',undefined],['bad','Unexpected value']].map(([buyerAction,requestType])=>({dataset:{buyerAction,requestType},addEventListener:(event,fn)=>listeners[buyerAction]=fn}));
  const form={dataset:{market},querySelector:selector=>selector==='#buyer-request'?request:null,addEventListener(){}};
  vm.runInNewContext(source,{document:{querySelector:()=>form,querySelectorAll:()=>choices},window:{gtag:(...args)=>events.push(args)}});
  listeners.personalized_search();assert.equal(request.value,'Personalized MLS search');
  listeners.listing_review();assert.equal(request.value,'Specific listing review');
  listeners.mls();assert.equal(request.value,'Specific listing review');
  listeners.bad();assert.equal(request.value,'Specific listing review');
  listeners.consultation();assert.equal(request.value,'Consultation');
  assert.equal(events[0][2].cta_type,'personalized_search');
  assert.equal(events[0][2].buyer_market,market);
  for(const type of ['Personalized MLS search','Specific listing review','Consultation']){
    assert(html.includes('data-request-type="'+type+'"'));
    assert(html.includes('<option>'+type+'</option>'));
  }
  assert.equal((html.match(/id="buyer-request"/g)||[]).length,1);
  console.log('PASS buyer pathway choices:',market);
}
