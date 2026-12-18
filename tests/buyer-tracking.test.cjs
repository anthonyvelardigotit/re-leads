const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'buyer-representation.js'),'utf8');
async function exercise(market,success){
  const listeners={},events=[],status={textContent:''},button={disabled:false};
  let redirect='',request;
  const form={dataset:{market},action:'https://api.web3forms.com/submit',querySelector:()=>button,addEventListener:(type,fn)=>listeners[type]=fn};
  const context={document:{querySelector:()=>form,querySelectorAll:()=>[],getElementById:()=>status},window:{gtag:(...args)=>events.push(args),location:{assign:u=>redirect=u}},fetch:async (u,opts)=>{request={u,opts};return {ok:success,json:async()=>({success})}},FormData:class{constructor(f){assert.equal(f,form)}}};
  vm.runInNewContext(source,context);
  await listeners.submit({preventDefault(){}});
  assert.equal(request.u,form.action);
  assert.equal(request.opts.method,'POST');
  assert.equal(events.filter(e=>e[1]==='buyer_form_submit_attempt').length,1);
  assert.equal(events.filter(e=>e[1]==='generate_lead').length,success?1:0);
  if(success){assert.equal(redirect,'/thankyou.html?buyer_confirmation=1');assert.equal(events[1][2].buyer_market,market);assert.deepEqual(Object.keys(events[1][2]).sort(),['buyer_market','lead_type']);}
  else{assert.equal(redirect,'');assert.equal(button.disabled,false);assert(status.textContent.includes('could not confirm'));}
}
(async()=>{for(const market of ['swampscott','marblehead','north-shore']){await exercise(market,false);await exercise(market,true);console.log('PASS mocked conversion:',market)}})().catch(e=>{console.error(e);process.exitCode=1});
