'use strict';
const config = window.INVITATION_CONFIG || {};
const emailKey = config.web3formsAccessKey || '';
const endpoint = (config.rsvpEndpoint || '').replace(/\/$/, '');
const venueAddress = 'Ocean Hall, Waves Club, Bhayli, Vadodara';
const share = document.getElementById('whatsappShare');
const shareUrl = new URL(config.publicUrl || location.href);
shareUrl.hash = '';
shareUrl.search = '';
share.href = 'https://wa.me/?text=' + encodeURIComponent(`You’re invited to Dwij & Pushti’s engagement!\n24 January 2027 · 6:30 PM onwards\n${venueAddress}\n${shareUrl.href}`);
share.addEventListener('click', event => {
  if (['localhost','127.0.0.1'].includes(shareUrl.hostname) || shareUrl.protocol === 'file:') {
    event.preventDefault();
    alert('Sharing will be ready once this invitation has its public website address.');
  }
});
document.getElementById('copyVenue').addEventListener('click', async () => {
  const status = document.getElementById('venueCopyStatus');
  try {
    await navigator.clipboard.writeText(venueAddress);
    status.textContent = 'Venue address copied.';
  } catch {
    status.textContent = 'Copy this address: ' + venueAddress;
  }
});

// A small canvas keeps scratch sampling inexpensive on phones.
const canvas = document.getElementById('scratchCanvas');
const card = document.getElementById('scratchCard');
const ctx = canvas.getContext('2d', {willReadFrequently:true});
const revealButton = document.getElementById('revealCard');
let revealed = false, scratching = false, lastPoint, strokes = 0;
function revealDate() {
  if (revealed) return;
  revealed = true;
  canvas.classList.add('revealed');
  revealButton.hidden = true;
  document.getElementById('scratchHint').hidden = true;
  document.getElementById('scratchStatus').textContent = 'Dwij & Pushti — two hearts, one forever.';
}
revealButton.addEventListener('click', revealDate);
if (ctx) {
  const foilWidth=432, foilHeight=576;
  canvas.width = foilWidth; canvas.height = foilHeight;
  const gold = ctx.createLinearGradient(0,0,foilWidth,foilHeight);
  gold.addColorStop(0,'#b79248'); gold.addColorStop(.35,'#f6df9f'); gold.addColorStop(.65,'#c6a45c'); gold.addColorStop(1,'#ead199');
  ctx.fillStyle = gold; ctx.fillRect(0,0,foilWidth,foilHeight);
  ctx.textAlign='center'; ctx.fillStyle='#493b20';
  ctx.strokeStyle='#6b512647';ctx.lineWidth=1;ctx.strokeRect(24,200,384,176);
  ctx.font='italic 42px Georgia, serif';ctx.fillText('D & P',216,264);
  ctx.font='20px Georgia, serif';ctx.fillText('A golden secret',216,310);
  ctx.font='13px sans-serif';ctx.fillText('Rub the foil to reveal us',216,343);
  const point = e => { const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*foilWidth/r.width,y:(e.clientY-r.top)*foilHeight/r.height}; };
  function scratch(e) {
    if (!scratching || revealed) return;
    const p=point(e);
    ctx.globalCompositeOperation='destination-out';ctx.lineWidth=60;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineTo(p.x,p.y);ctx.stroke();lastPoint=p;
    if (++strokes % 8 === 0) {
      const data=ctx.getImageData(0,0,foilWidth,foilHeight).data;
      let erased=0,total=0;
      for(let i=3;i<data.length;i+=64){total++;if(data[i]<128)erased++;}
      if(erased/total>.38)revealDate();
    }
  }
  canvas.addEventListener('pointerdown',e=>{if(revealed)return;scratching=true;lastPoint=point(e);canvas.setPointerCapture(e.pointerId);scratch(e);});
  canvas.addEventListener('pointermove',scratch);
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{scratching=false;});
  canvas.addEventListener('dblclick',revealDate);
} else revealDate();

const form=document.getElementById('rsvpForm');
const submit=document.getElementById('rsvpSubmit');
const status=document.getElementById('rsvpStatus');
const countStatus=document.getElementById('countsStatus');
const partySize=document.getElementById('partySize');
function syncAttendance(){const attending=form.elements.attendance.value==='yes';document.getElementById('partySizeLabel').hidden=!attending;partySize.disabled=!attending;}
form.addEventListener('change',syncAttendance);
syncAttendance();
async function refreshResponses(){
  try {
    const response=await fetch(endpoint,{headers:{Accept:'application/json'}});
    if(!response.ok)throw new Error();
    const data=await response.json();
    if(!Number.isSafeInteger(data.blessingsCount)||data.blessingsCount<0||!Number.isSafeInteger(data.attendingCount)||data.attendingCount<0||!Array.isArray(data.blessings))throw new Error();
    document.getElementById('blessingCount').textContent=data.blessingsCount;
    document.getElementById('attendingCount').textContent=data.attendingCount;
    countStatus.textContent=data.blessingsCount ? 'With love from our family and friends.' : 'Be the first to send your blessings.';
    const list=document.getElementById('blessingsList');list.replaceChildren();
    for(const blessing of data.blessings.slice(0,30)){
      const article=document.createElement('article');article.className='blessing';
      const name=document.createElement('strong');name.textContent=blessing.name;
      const wish=document.createElement('p');wish.textContent=blessing.wish;
      article.append(name,wish);list.append(article);
    }
  }catch{countStatus.textContent='Response totals are temporarily unavailable.';}
}
let requestId='';
form.addEventListener('input',()=>{requestId='';});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!emailKey){status.textContent='RSVP is not open yet. Please check back soon.';return;}
  if(!form.reportValidity()||submit.disabled)return;
  requestId ||= crypto.randomUUID();
  const fields=new FormData(form);
  const payload={id:requestId,name:String(fields.get('name')||'').trim(),attendance:fields.get('attendance'),guests:fields.get('attendance')==='yes'?Number(fields.get('guests')):0,wish:String(fields.get('wish')||'').trim(),publish:fields.get('publish')==='yes',website:fields.get('website')};
  submit.disabled=true;status.textContent='Sending your RSVP…';
  let stored=false;
  try{
    if(endpoint){
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const result=await response.json();
      if(!response.ok||result.success!==true)throw new Error();
      stored=true;
    }
    // Web3Forms' free service accepts submissions directly from the browser.
    const mail=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({access_key:emailKey,subject:(config.formName || 'Pushti&Dwij') + ' — new RSVP',from_name:config.formName || 'Pushti&Dwij',name:payload.name,attendance:payload.attendance==='yes'?'Attending':'Wishes from afar',guests:payload.guests,message:payload.wish||'(No blessing entered)',public_blessing_permission:payload.publish?'Yes — awaiting approval':'No',rsvp_id:payload.id}),signal:AbortSignal.timeout(15000)});
    const result=await mail.json();
    if(!mail.ok||result.success!==true)throw new Error();
    status.textContent='Thank you! Your RSVP has been received with love.';
    form.reset();syncAttendance();requestId='';
  }catch{
    if(stored){status.textContent='Thank you! Your RSVP has been saved for the hosts.';form.reset();syncAttendance();requestId='';}
    else status.textContent='Your RSVP could not be confirmed. Please try again.';
  }
  finally{if(endpoint)await refreshResponses();submit.disabled=false;}

});
if(endpoint)void refreshResponses();
if(!emailKey){status.textContent='RSVP opens soon. Please check back here.';submit.disabled=true;}
else if(!endpoint)countStatus.textContent='Send your RSVP privately to the hosts. Shared response totals are not available yet.';
