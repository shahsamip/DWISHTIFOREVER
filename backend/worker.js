const json=(data,status,origin)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store'}});
export default {
  async fetch(request,env){
    const origin=request.headers.get('Origin');
    const allowed=env.ALLOWED_ORIGIN;
    if(!allowed||!env.RATE_LIMIT_SALT)return json({error:'Service not configured'},503,allowed||'');
    if(origin&&origin!==allowed)return json({error:'Origin not allowed'},403,allowed);
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}});
    try{
      if(request.method==='GET'){
        const counts=await env.DB.prepare("SELECT COUNT(CASE WHEN wish <> '' THEN 1 END) AS blessingsCount, COALESCE(SUM(guests),0) AS attendingCount FROM rsvps").first();
        const {results}=await env.DB.prepare('SELECT first_name AS name,wish FROM rsvps WHERE publish=1 AND approved=1 AND wish <> \'\' ORDER BY created_at DESC LIMIT 30').all();
        return json({...counts,blessings:results},200,allowed);
      }
      if(request.method!=='POST')return json({error:'Method not allowed'},405,allowed);
      const raw=await request.text();
      if(raw.length>8000)return json({error:'Request too large'},413,allowed);
      let d;try{d=JSON.parse(raw);}catch{return json({error:'Invalid JSON'},400,allowed);}
      if(!d||typeof d!=='object')return json({error:'Invalid RSVP'},400,allowed);
      if(d.website)return json({error:'Invalid RSVP'},400,allowed);
      if(typeof d.id!=='string'||!/^[a-f0-9-]{36}$/i.test(d.id)||typeof d.name!=='string'||!d.name.trim()||d.name.length>100||typeof d.wish!=='string'||d.wish.length>1000||!['yes','no'].includes(d.attendance)||!Number.isInteger(d.guests)||(d.attendance==='yes'?(d.guests<1||d.guests>20):d.guests!==0)||typeof d.publish!=='boolean')return json({error:'Invalid RSVP'},400,allowed);
      const previous=await env.DB.prepare('SELECT id FROM rsvps WHERE id=?').bind(d.id).first();
      if(previous)return json({success:true},200,allowed);
      const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(env.RATE_LIMIT_SALT+(request.headers.get('CF-Connecting-IP')||'unknown')+new Date().toISOString().slice(0,10)));
      const ipHash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
      const recent=await env.DB.prepare("SELECT COUNT(*) AS total FROM rsvps WHERE ip_hash=? AND created_at>datetime('now','-1 hour')").bind(ipHash).first();
      if(recent.total>=10)return json({error:'Please try again later'},429,allowed);
      await env.DB.prepare('INSERT INTO rsvps(id,name,first_name,attendance,guests,wish,publish,ip_hash) VALUES(?,?,?,?,?,?,?,?)').bind(d.id,d.name.trim(),d.name.trim().split(/\s+/)[0],d.attendance,d.guests,d.wish.trim(),d.publish?1:0,ipHash).run();
      return json({success:true},201,allowed);
    }catch{return json({error:'Unable to process request'},500,allowed);}
  }
};
