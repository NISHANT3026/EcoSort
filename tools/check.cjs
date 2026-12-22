// Requires only Node.js built-ins. Run with node tools/check.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'../app');
const source=name=>fs.readFileSync(path.join(root,name+'.js'),'utf8');
const context=vm.createContext({});
for(const script of ['centres','guide','ai/labels','recognition'])vm.runInContext(source(script),context);
const {ITEMS,CENTRES,SOURCES,LABELS,localCentres,distanceKm,programs,Vision}=vm.runInContext(
  '({ITEMS,CENTRES,SOURCES,LABELS,localCentres,distanceKm,programs,Vision})',context);
assert.deepEqual(Object.keys(ITEMS).sort(),Object.keys(LABELS).filter(k=>k[0]!=='_').sort());
for(const [key,vec] of Object.entries(LABELS)){
  assert.equal(vec.length,512);
  assert.ok(Math.abs(1-Math.hypot(...vec))<.001);
  const result=Vision.rank(vec,LABELS);
  if(key.startsWith('_'))assert.ok(result.unknown);
  else assert.equal(result.choices[0].key,key);
}
for(const item of Object.values(ITEMS)){
  for(const f of ['name','category','caution','first','second','last'])assert.ok(item[f],item.id+' '+f);
  const opts=programs(item.id);
  assert.ok(opts.length);
  for(const [key] of opts)assert.match(SOURCES[key],/^https:\/\//);
}
for(const c of CENTRES){
  assert.match(c.source,/^https:\/\/store\.croma\.com\//);
  assert.match(c.phone,/^\+91\d{10}$/);
  assert.match(c.address,/\d{6}$/);
  assert.ok(c.lat>6&&c.lat<38&&c.lng>67&&c.lng<98);
  assert.ok(c.city&&c.branch);
}
assert.equal(new Set(CENTRES.map(c=>c.phone)).size,CENTRES.length);
const delhi={coords:{lat:28.63,lng:77.218}};
const near=localCentres('phone',delhi);
assert.equal(near[0].branch,'Odeon CP');
assert.ok(near[0].km<1&&near.every((c,i)=>c.km<=50&&(!i||near[i-1].km<=c.km)));
assert.equal(localCentres('phone',{coords:{lat:0,lng:0}}).length,0);
assert.ok(Math.abs(distanceKm({lat:0,lng:0},{lat:0,lng:1})-111.19)<.1);
for(const id of ['battery','powerbank','fridge','ac','washer','screen']){
  assert.equal(localCentres(id,delhi).length,0);
  assert.equal(localCentres(id,{city:'New Delhi'}).length,0);
}
for(const [lum,dims,pattern] of [[0,500,/dark/],[255,500,/bright/],[128,500,/detail/],[100,64,/small/]]){
  assert.match(Vision.quality(new Uint8ClampedArray(224*224*4).fill(lum),dims,dims),pattern);
}
for(const [file,digest] of Object.entries({
  vision:'583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299',
  wasm:'6783fcd6647ce1b426a527c31412a9c40894552faa609e9c931b3239a3438071'
})){
  const hash=createHash('sha256');
  for(const m of (file === 'vision' ? [0,1,2,3].map(i=>source('ai/vision-'+i)).join('') : source('ai/'+file)).matchAll(/acceptChunk\("([^"]+)"\);/g))hash.update(Buffer.from(m[1],'base64'));
  assert.equal(hash.digest('hex'),digest);
}
console.log('PASS. Model, quality checks, handling rules, location sorting and routing.');
console.log(Object.keys(ITEMS).length,'devices,',CENTRES.length,'listings,',new Set(CENTRES.map(c=>c.city)).size,'cities.');

