const base='http://localhost:3002';
const scenarios=[
 ['1 Supplier A cheaper','a-cheaper',d=>d.best?.supplier==='Supplier A'],
 ['2 Supplier B cheaper','b-cheaper',d=>d.best?.supplier==='Supplier B'],
 ['3 Equal prices prefer A','equal',d=>d.best?.supplier==='Supplier A'&&d.offers.every(o=>o.price===d.offers[0].price)],
 ['4 A fails, B succeeds','a-fails',d=>d.best?.supplier==='Supplier B'&&d.suppliers.A.status==='failed'],
 ['5 Both fail reports error','both-fail',d=>d.best===null&&d.error==='Both hotel suppliers are unavailable.'],
 ['6 One empty uses remaining supplier','a-empty',d=>d.best?.supplier==='Supplier B'],
 ['7 Both empty says no hotels','both-empty',d=>d.best===null&&d.error==='No hotels found.'],
 ['8 Slow A times out, B survives','slow-a',d=>d.best?.supplier==='Supplier B'&&d.suppliers.A.status==='timed_out'],
 ['9 A recovers on third attempt','retry-a',d=>d.suppliers.A.attempts===3&&d.suppliers.A.status==='completed']
];
async function start(scenario){const r=await fetch(base+'/api/search-hotels',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({city:'Mumbai',checkIn:'2026-12-14',checkOut:'2026-12-16',scenario})});const j=await r.json();if(!r.ok)throw Error(JSON.stringify(j));return j.workflowId}
async function poll(id,limit=120){let d;for(let i=0;i<limit;i++){d=await(await fetch(base+'/api/search-hotels/'+id)).json();if(d.status!=='running')return d;await new Promise(r=>setTimeout(r,100))}throw Error('Timed out polling workflow '+id)}
(async()=>{const health=await(await fetch(base+'/api/health')).json();console.log('Temporal connected:',health.temporal);let failures=0;for(const [name,key,assert] of scenarios){try{const id=await start(key),d=await poll(id),pass=assert(d);console.log(`${pass?'PASS':'FAIL'} ${name} — ${JSON.stringify({status:d.status,best:d.best?.supplier??null,error:d.error??null,suppliers:d.suppliers})}`);if(!pass)failures++}catch(e){failures++;console.log('FAIL',name,String(e))}}
try{const id=await start('slow-a');let running=false;for(let i=0;i<50;i++){const d=await(await fetch(base+'/api/search-hotels/'+id)).json();if(d.status==='running'){running=true;break}await new Promise(r=>setTimeout(r,50))}if(!running)throw Error('workflow never became active');const c=await fetch(base+`/api/search-hotels/${id}/cancel`,{method:'POST'});if(!c.ok)throw Error('cancel endpoint returned '+c.status);const d=await poll(id);const pass=d.status==='cancelled';console.log(`${pass?'PASS':'FAIL'} 10 User cancellation — ${d.status}`);if(!pass)failures++}catch(e){failures++;console.log('FAIL 10 User cancellation',String(e))}
console.log(`Assessment summary: ${10-failures}/10 PASS`);if(failures)process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});
