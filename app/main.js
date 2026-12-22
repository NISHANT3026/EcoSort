'use strict';
const $ = sel => document.querySelector(sel);
const main=$('#main'), modal=$('#modal');
const items=Object.values(ITEMS);
const cities=[...new Set(CENTRES.map(c=>c.city))].sort();
const state={page:'scan',place:{city:'New Delhi'},filter:'',current:'',photo:'',scanId:0,from:'scan'};
const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lower=s=>s.toLowerCase().replace(/[-,\s]+/g,' ').trim();
const label=()=>state.place.coords?'Near me':state.place.city;
const link=(url,text,cls='')=>`<a class="${cls}" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${text}${icon('external')}</a>`;
const title=(name,desc)=>`<div class="page-title"><h1>${name}</h1><p>${desc}</p></div>`;
const thumb=a=>a.tile>=0?`<span class="thumb t${a.tile}" aria-hidden="true"></span>`:`<span class="placeholder">${icon('recycle')}</span>`;
const back=(text='Back',go='scan')=>`<button class="back" data-go="${go}">${icon('back')}${text}</button>`;
const safetyLink=`<button class="text" data-action="safety">Swollen or damaged battery? ${icon('right')}</button>`;
const sampleItems=items.filter(a=>a.tile>=0);
const options=(selected,all=false)=> (all?'<option value="">All electronics</option>':'')+
  items.map(a=>`<option value="${a.id}" ${a.id===selected?'selected':''}>${a.name}</option>`).join('');
function render(html,page){
  state.page=page;
  main.innerHTML=html;
  document.querySelectorAll('nav button').forEach(b=>{
    const active=page==='result'?state.from:page==='review'?'scan':page;
    if(b.dataset.go===active)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
function go(page){
  closeModal();
  state.scanId++;
  state.photo='';
  if(page==='guide') guide();
  else if(page==='centres') centres();
  else if(page==='result' && state.current) result(state.current,state.from);
  else home();
}

function home(){
  render(`<section class="hero">
    <div class="intro">
      <div class="eyebrow">${icon('scan')} AI e-waste scanner</div>
      <h1>Recycle old tech<br><span>the right way.</span></h1>
      <p>Upload a photo to identify your device, get safe disposal tips and find nearby recycling centres.</p>
      <div class="actions">
        <button class="btn primary" data-action="upload">${icon('upload')}Upload photo</button>
        <button class="btn secondary" data-action="camera">${icon('camera')}Use camera</button>
      </div>
      <div class="hint">${icon('shield')} Photos stay on your device</div>
    </div>
    <div class="hero-art" aria-hidden="true"><div class="orbit"></div>
      <img src="app/assets/devices.png" alt="" fetchpriority="high">
    </div>
  </section>
  <section class="popular">
    <div class="section-title"><h2>Browse by device</h2>
      <button data-go="guide" class="text">View all devices ${icon('arrow')}</button>
    </div>
    <div class="tiles">${sampleItems.map(a=>`<button class="tile" data-item="${a.id}">${thumb(a)}<span>${a.short}</span></button>`).join('')}</div>
  </section>
  <div class="try-panel">
    <div class="round-icon">${icon('image')}</div>
    <div><h3>No photo handy?</h3><p>Try the scanner with a sample image.</p></div>
    <button class="btn secondary small" data-action="samples">Try a sample ${icon('arrow')}</button>
  </div>`,'scan');
}

function guide(){
  render(`${title('Disposal guide','Choose a device for preparation steps, safety advice and recycling options.')}
    <div class="controls">
      <label class="search">${icon('search')}<input type="search" id="query" aria-label="Search devices" placeholder="Search phones, cables, batteries…"></label>
      ${safetyLink}
    </div><div id="guideList" class="grid"></div>`,'guide');
  const filter=()=>{
    const q=lower($('#query').value);
    const found=items.filter(a=>lower([a.name,a.short,a.category,a.search].join(' ')).includes(q));
    $('#guideList').innerHTML=found.map(a=>`<button class="guide-row panel" data-item="${a.id}">${thumb(a)}<span><strong>${a.name}</strong><small>${a.category}</small></span>${icon('right')}</button>`).join('') ||
      `<p class="empty">No device matched. Try a shorter search or contact the manufacturer for an unlisted item.</p>`;
  };
  $('#query').oninput=filter; filter();
}
function result(id,from='scan'){
  const a=ITEMS[id];
  state.current=id; state.filter=id; state.from=from;
  render(`${back(from==='guide'?'All devices':'New scan',from)}
    <div class="result-layout">
      <div class="panel identity">
        ${state.photo?`<img class="preview" src="${state.photo}" alt="Your selected device">`:thumb(a)}
        <div class="eyebrow">${icon('recycle')} Recycling guide</div>
        <h1>${a.name}</h1><p>${a.category}</p>
        <button class="text" data-action="change">Change device ${icon('chevron')}</button>
      </div>
      <section class="panel steps"><h2>How to recycle it</h2>
        <ol>${[a.first,a.second,a.last].map(x=>`<li>${x}</li>`).join('')}</ol>
        <div class="warning">${icon('warning')}<div><h3>Handle with care</h3>
          <p>${a.caution} Keep electronics and batteries out of household bins.</p>
          ${safetyLink}
        </div></div>
        <button class="btn primary" data-action="route">${icon('pin')}Find recycling options ${icon('arrow')}</button>
      </section>
    </div>`,'result');
}

let fromResult=false;
function centres(returnToResult=false){
  fromResult=returnToResult;
  render(`${fromResult?`<button class="back" data-action="return">${icon('back')}Back to instructions</button>`:''}
    ${title('Find recycling centres','Choose a location and a device to see local contacts and take-back programmes.')}
    <div class="filterbar panel">
      <label>Location<button class="field" data-action="location">${icon('pin')}${safe(label())}${icon('chevron')}</button></label>
      <label>Device<select id="deviceSelect">${options(state.filter,true)}</select></label>
      <button class="btn primary" data-action="geo">${icon('target')}Use my location</button>
    </div>
    <div id="places" aria-live="polite"></div>`,'centres');
  $('#deviceSelect').onchange=e=>{state.filter=e.target.value;showPlaces()};
  showPlaces();
}
function showPlaces(){
  const id=state.filter, a=ITEMS[id], place=state.place;
  const list=localCentres(id,place);
  const specialist=['battery','cooling','large','display'].includes(a?.group);
  const battery=a?.group==='battery';
  const search=encodeURIComponent((battery?'portable battery recycling':(a?a.name+' ':'')+'authorised e-waste recycling')+' '+(place.coords?'near me':place.city+' India'));
  const mapURL='https://www.google.com/maps/search/?api=1&query='+search;
  const note=battery?'A general e-waste bin may not accept loose cells or power banks. Confirm the chemistry and condition with a battery service first.':
    specialist?'Arrange specialist collection for this item. General store bins are not suitable for large appliances or screens.':
    'These stores are general e-waste collection points. Call before visiting to confirm the item, size and current hours.';
  const localTitle=place.coords?'Within 50 km':'In '+safe(place.city);
  $('#places').innerHTML=`<div class="notice">${icon('info')}<div>${note} ${battery?safetyLink:''}</div></div>
    <div class="places-layout ${specialist?'specialist':''}">
      <section>
        <div class="section-title"><h2>${specialist?'Collection programmes':localTitle+' <span class="count">'+list.length+'</span>'}</h2></div>
        ${specialist?programCards(id):`<div class="branch-list"></div>`}
        ${!specialist&&!list.length?`<p class="empty">No listed store in this area. Try a take-back programme or search Maps for more providers.</p>`:''}
        ${list.length>6?'<button class="btn secondary more" data-action="more">Show more centres</button>':''}
      </section>
      <aside>${specialist?'':`<h2>Take-back programmes</h2>${programCards(id)}`}
        <div class="panel mapcard"><h3>${icon('map')}Explore other providers</h3>
          <p>Check the provider’s authorisation and acceptance before handing over your item.</p>
          ${link(mapURL,'Search Google Maps','text')}
        </div>
        <p class="fine">${specialist?'Programme coverage varies by PIN code. Confirm eligibility first.':link(SOURCES.croma,'Croma collection policy')+'<br>Store information can change. Distances use approximate straight lines, including some neighbourhood estimates.'} Maps opens separately.</p>
      </aside>
    </div>`;
  let shown=0;
  function addBatch(){
    $('.branch-list').insertAdjacentHTML('beforeend',list.slice(shown,shown+6).map(branchCard).join(''));
    shown+=6;
    if(shown>=list.length) $('.more')?.remove();
  }
  if(list.length) { addBatch(); if($('.more'))$('.more').onclick=addBatch; }
}
function programCards(id){
  return programs(id).map(([key,name,desc])=>`<article class="panel program">
    <h3>${name}</h3><p>${desc}</p>${link(SOURCES[key],'Programme details','text')}</article>`).join('');
}
function branchCard(c){
  const url='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent('Croma '+c.branch+', '+c.address+', India');
  return `<article class="panel branch">
    <div class="round-icon">${icon('pin')}</div><div>
    <div class="branch-title"><h3>Croma · ${safe(c.branch)}</h3>${c.km!==undefined?`<small>~${c.km.toFixed(1)} km</small>`:''}</div>
    <p>${safe(c.address)}</p>
    <div class="branch-links"><a href="tel:${c.phone}">${icon('call')}${c.phone}</a>
    ${link(url,'Directions')}${link(c.source,'Store listing')}</div></div>
  </article>`;
}

let cameraStream;
function stopCamera(){
  cameraStream?.getTracks().forEach(t=>t.stop());
  cameraStream=null;
}
function closeModal(){
  stopCamera();
  if(modal.open)modal.close();
  modal.replaceChildren();
}
function popup(heading,html){
  stopCamera();
  modal.innerHTML=`<div class="modal-title"><h2 id="modalTitle">${heading}</h2>
    <button class="close" data-action="close" aria-label="Close">${icon('close')}</button></div>${html}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
modal.addEventListener('cancel',()=>stopCamera());
modal.addEventListener('click',e=>{
  if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
  }
});
function applyPlace(place){
  state.place=place;
  $('#city').textContent=label();
  closeModal();
  if(state.page==='centres')centres(fromResult);
  $('#announce').textContent='Location updated to '+label();
}
const aliases={Bengaluru:'bangalore',Gurugram:'gurgaon',Mumbai:'bombay',Kolkata:'calcutta',Chennai:'madras','New Delhi':'delhi ncr'};
function locationDialog(message=''){
  popup('Choose your location',`<button class="btn secondary expand" data-action="geo">${icon('target')}Use my location</button>
    <p class="fine">Coordinates are used only in this tab to sort nearby stores.</p>
    ${message?`<p class="error" role="alert">${message}</p>`:''}
    <label class="search">${icon('search')}<input type="search" id="cityQuery" maxlength="70" placeholder="City, listed area or PIN code" aria-label="City, listed area or PIN code"></label>
    <div class="cities"></div>`);
  const search=()=>{
    const term=lower($('#cityQuery').value);
    let sorted=['New Delhi','Gurugram','Noida','Greater Noida','Ghaziabad','Faridabad'];
    sorted=sorted.concat(cities.filter(c=>!sorted.includes(c)));
    const match=sorted.filter(c=>lower(c+' '+(aliases[c]||'')).includes(term)||CENTRES.some(s=>s.city===c&&lower(s.address+' '+s.branch).includes(term)));
    $('.cities').innerHTML=match.map(c=>`<button data-city="${safe(c)}">${safe(c)}${icon(state.place.city===c?'check':'right')}</button>`).join('') ||
      `<p class="fine">No branch listed here. Choose your city for a wider search, or use the programme links in Find centres.</p>`;
  };
  $('#cityQuery').oninput=search;search();$('#cityQuery').focus();
}
function geo(){
  if(!navigator.geolocation)return locationDialog('Location is unavailable here. Please choose a city.');
  popup('Finding nearby centres',`<div id="locating"><div class="spinner"></div><p>Allow location access in your browser, or choose a city.</p><button class="text" data-action="location">Choose a city</button></div>`);
  const request=$('#locating');
  navigator.geolocation.getCurrentPosition(position=>{
    if(!modal.open||!request.isConnected)return;
    const {latitude:lat,longitude:lng}=position.coords;
    applyPlace({coords:{lat,lng}});
  },()=>{
    if(modal.open&&request.isConnected) locationDialog('Could not get your location. Choose a city or allow location access and try again.');
  },{timeout:9000,maximumAge:120000,enableHighAccuracy:false});
}
function safety(){
  popup('Damaged battery safety',`<div class="warning">${icon('warning')}<div><h3>Smoke, hissing or fire?</h3><p>Move away, alert others and call <a href="tel:112">112 in India</a> from a safe place. Avoid fumes. Do not handle or transport the device.</p></div></div>
    <p>Stop using or charging a swollen, leaking or damaged battery. Do not open, press, puncture or place it in a collection bin.</p>
    <p>If there is no immediate danger, contact the manufacturer or a specialist battery recycler for handling and collection instructions. Tell them about the damage before arranging transport.</p>
    <p class="fine">A photo cannot determine whether a battery is safe.</p>
    <div class="source-links">${link(SOURCES.battery,'US EPA battery guidance')+link(SOURCES.fire,'Fire and Rescue NSW')+link(SOURCES.emergency,'Emergency services in India')}</div>`);
}
function sources(){
  popup('Sources &amp; privacy',`<div class="prose"><h3>What stays on your device</h3>
    <p>Photos are processed locally in this browser. EcoSort has no analytics or upload server. A new scan or page refresh clears the previous preview. Location is optional and held only in this tab. Your browser or operating system may use its location service.</p>
    <h3>How suggestions work</h3>
    <p>A compact CLIP model compares your photo with descriptions of ${items.length} device types and some unrelated objects. It can make mistakes. Confirm the item yourself. It cannot assess damage or battery chemistry.</p>
    <h3>Collection information</h3>
    <p>The local directory includes ${CENTRES.length} public Croma listings across ${cities.length} Indian cities. It is a snapshot, not a live inventory. Check individual branch links and call first. Opening an external link shares its query or destination with that provider.</p>
    <div class="source-links">${[['croma','Croma collection programme'],['xiaomi','Xiaomi India take-back'],['samsung','Samsung Care for Clean India'],['ecoreco','Ecoreco battery recycling'],['battery','US EPA battery handling'],['data','US EPA electronics recycling'],['cooling','US EPA appliance disposal']].map(([key,x])=>link(SOURCES[key],x)).join('')}
    ${link('https://huggingface.co/Xenova/clip-vit-base-patch32','CLIP model and weights')}</div></div>`);
}
async function camera(){
  if(!navigator.mediaDevices?.getUserMedia){ $('#capture').click(); return; }
  popup('Take a photo',`<video id="cameraStream" autoplay muted playsinline></video>
    <p>Centre one device in good light. Keep labels with personal details out of view.</p>
    <div class="actions"><button class="btn primary" disabled id="shutter">${icon('camera')}Take photo</button>
    <button class="btn secondary" data-action="upload">Upload instead</button></div>`);
  const video=$('#cameraStream');
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1440}}});
    if(!modal.open||!video.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
    cameraStream=stream; video.srcObject=stream;
    await video.play();
    if(!modal.open||!video.isConnected)return;
    $('#shutter').disabled=false;
    $('#shutter').onclick=()=>{
      const c=document.createElement('canvas');
      c.width=video.videoWidth; c.height=video.videoHeight;
      c.getContext('2d').drawImage(video,0,0);
      closeModal();
      c.toBlob(file=>scan(file),'image/jpeg',0.92);
    };
  }catch{
    if(modal.open&&video.isConnected)popup('Camera unavailable',`<p>No camera was found, or access was blocked. Allow camera access in your browser or choose an existing photo.</p><div class="actions"><button class="btn primary" data-action="upload">Upload photo</button><button class="btn secondary" data-action="samples">Try a sample</button></div>`);
  }
}
window.addEventListener('pagehide',stopCamera);

function samples(){
  popup('Try a sample photo',`<p>Pick an example to run the same scanner used for your own photos. These are illustrations.</p>
    <div class="sample-grid">${sampleItems.map(a=>`<button class="tile" data-sample="${a.id}">${thumb(a)}<span>${a.short}</span></button>`).join('')}</div>`);
}
let sampleLoading;
async function demo(id){
  const tile=ITEMS[id].tile;
  try{
    sampleLoading ||= new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src='app/assets/samples.js';
      s.onload=resolve; s.onerror=reject;document.head.append(s);
    });
    const current=modal.querySelector('.sample-grid');
    await sampleLoading;
    const img=new Image();img.src=SAMPLE_DATA;await img.decode();
    const c=document.createElement('canvas'); c.width=c.height=512;
    c.getContext('2d').drawImage(img,(tile%3)*512,Math.floor(tile/3)*512,512,512,0,0,512,512);
    c.toBlob(file=>{if(current.isConnected&&modal.open)scan(file,true)},'image/jpeg',0.96);
  }catch{popup('Sample unavailable','<p>Extract the whole project folder before opening the app.</p>')}
}
function screenMessage(heading,message,preview=''){
  render(`${back('Back to scanner')}<section class="panel review">
    ${preview?`<img class="preview" src="${preview}" alt="Selected photo">`:''}
    <div><div class="eyebrow">${icon('info')} Scan check</div><h1>${heading}</h1><p>${safe(message)}</p>
    <div class="actions"><button class="btn primary" data-action="upload">Choose photo</button>
    <button class="btn secondary" data-go="guide">Choose manually</button></div></div></section>`,'review');
}
async function scan(file,sample=false){
  closeModal();
  const current=++state.scanId;
  state.photo='';
  render(`${back('Cancel scan')}<div class="panel pending" role="status"><div class="spinner"></div><h2>Checking your photo…</h2><p>Analysis runs on this device.</p></div>`,'review');
  let data;
  try { data=await Vision.decode(file); }
  catch(e){ if(current===state.scanId)screenMessage('Try a different photo',e.message);return; }
  if(current!==state.scanId)return;
  if(data.warning)return screenMessage('Retake your photo',data.warning,data.preview);
  state.photo=data.preview;
  $('.pending h2').textContent='Identifying your item…';
  $('.pending p').textContent='The first scan loads the local AI model. This may take a few seconds.';
  let prediction;
  try{ prediction=await Vision.classify(data.input); }
  catch(e){
    console.warn('Local scanner:',String(e));
    if(current===state.scanId)screenMessage('Scanner unavailable','Open the extracted project in a recent version of Chrome or Edge with enough free memory, or choose a device manually.',state.photo);
    return;
  }
  if(current!==state.scanId)return;
  const {unknown,uncertain,choices}=prediction;
  const first=ITEMS[choices[0].key];
  render(`${back('New scan')}<section class="panel review">
    <img class="preview" src="${state.photo}" alt="Photo being classified">
    <div class="match">
      <div class="eyebrow">${icon('spark')}${sample?'Sample scan':'Scan result'}</div>
      <h1>${unknown?'No clear match':uncertain?'Check the item':first.name}</h1>
      <p>${unknown?'This may be outside the device list. Try one whole device on a plain background or choose manually.':uncertain?'Several items look similar. Select yours before continuing.':'Is this your device? Confirm the match to get disposal instructions.'}</p>
      ${unknown?'':`<div class="predictions">${choices.map(({key},i)=>`<button class="choice ${i===0?'best':''}" data-confirm="${key}"><span>${ITEMS[key].name}${i===0?'<small>Closest match</small>':''}</span>${icon('right')}</button>`).join('')}</div>`}
      <div class="actions"><button class="text" data-action="change">Choose manually ${icon('chevron')}</button><button class="text" data-action="upload">Try another photo</button></div>
      <p class="fine">The scanner cannot detect battery damage.</p>
    </div>
  </section>`,'review');
}
function change(){
  popup('Choose your device',`<label class="field-label">Device type<select id="correction">${options(state.page==='result'?state.current:'phone')}</select></label>
    <button data-action="correct" class="btn primary expand">Show disposal guide ${icon('arrow')}</button>`);
}
const actions={
  location:()=>locationDialog(),geo,close:closeModal,safety,sources,camera,samples,change,
  correct:()=>{const id=$('#correction').value;closeModal();result(id,state.page==='result'?state.from:'scan')},
  upload:()=>{closeModal();$('#upload').click()},
  route:()=>{state.filter=state.current;centres(true)},
  return:()=>result(state.current,state.from)
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.go)go(d.go);
  else if(d.item){state.photo='';result(d.item,state.page)}
  else if(d.confirm)result(d.confirm);
  else if(d.city){
    const term=lower($('#cityQuery').value);
    const preferred=term ? CENTRES.filter(c=>c.city===d.city&&lower(c.address+' '+c.branch).includes(term)).map(c=>c.phone):[];
    applyPlace({city:d.city,preferred});
  }
  else if(d.sample)demo(d.sample);
  else if(d.action)actions[d.action]?.();
});
for(const input of [$('#upload'),$('#capture')])input.onchange=()=>{
  const file=input.files[0];input.value='';if(file)scan(file);
};
const overlay=$('.drag-layer');
document.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return;
  e.preventDefault();
  if(!modal.open)overlay.hidden=false;
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)overlay.hidden=true});
document.addEventListener('drop',e=>{
  e.preventDefault();overlay.hidden=true;
  if(!modal.open&&e.dataTransfer.files.length)scan(e.dataTransfer.files[0]);
});
home();

