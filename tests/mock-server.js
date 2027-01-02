
// Test-only stand-in for the Apps Script back end. All names, numbers and data here are made up.
(function(){
  try{ localStorage.setItem("rt_token","preview"); }catch(_){}
  const CUR = (()=>{ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); })();
  const PREV = (()=>{ const d=new Date(); d.setMonth(d.getMonth()-1); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); })();
  const names = ["Rahul Verma","Pooja Sahu","Amit Dewangan","Neha Gupta","Suresh Patel","Kiran Yadav","Manoj Sharma","Ritu Soni","Deepak Kaushik","Anjali Tiwari","Vikas Jain","Sunita Rao","Rohit Kurre","Priya Thakur","Ajay Nishad","Meena Chandra","Arun Mishra","Kavita Dubey"];
  const B = [{k:"lp",name:"Green Court",place:"Sector 1",color:"#2448C6",n:8,rent:6500,cycleDay:5},{k:"osb",name:"Lake View",place:"Sector 2",color:"#0B7A63",n:7,rent:5200,subMeter:true},{k:"hd",name:"Hill Home",place:"Sector 3",color:"#B4531A",n:5,rent:4800}];
  const units=[], tenants=[], payments=[]; let i=0;
  const plan = ["paid","paid","overdue","paid","partial","paid","upcoming","vacant","paid","overdue","paid","paid","partial","paid","vacant","paid","paid","overdue","upcoming","paid"];
  B.forEach(b=>{ for(let f=1;f<=b.n;f++){ const st=plan[i%plan.length]; const id="u"+i, tid="t"+i, nm=(f<=4?"10":"20")+((f-1)%4+1);
      const u={id,b:b.k,name:"Flat "+nm,roomType:(b.k==="hd"&&nm==="201")?"1 BHK":"",floor:nm[0]==="1"?"Ground":(b.k==="hd"&&nm==="201"?"Top":"1st"),startMonth:"2026-04",moveIn:"2026-04-01",stdRentHist:[{from:"2026-04",rent:b.rent}],dueDay:st==="upcoming"?28:5,bijli:{}};
      if(st==="vacant"){ u.vacant=true; } else { u.tenant=names[i%names.length]; u.tenantId=tid; u.phone="98"+String(10000000+i*7919).slice(0,8); u.deposit=b.rent*2; tenants.push({id:tid,name:u.tenant,phone:u.phone,email:"",members:2});
        const direct=b.k==="lp"&&(nm==="102"||nm==="104"), fixed=b.k==="hd"&&nm==="201";
        if(direct){ u.selfElecFrom="2026-04"; u.bpNo="1000456789"; } else if(fixed){ u.elecType="fixed"; u.elecFixed=200; u.elecFrom="2026-04"; } else { u.bijli[CUR]=400+(i*37)%500; u.bijli[PREV]=380+(i*41)%400; }
        ["2026-04","2026-05","2026-06","2026-07","2026-08","2026-09","2026-10","2026-11"].forEach(m=>{ if(m<=PREV) payments.push({id:"p"+i+m,unitId:id,month:m,amount:b.rent+(fixed?200:(u.bijli[m]||0)),elec:fixed?200:(u.bijli[m]||0),date:m+"-04",mode:"UPI",tenant:u.tenant,tenantId:tid,by:"Vaibhav"}); });
        if(st==="paid") payments.push({id:"pc"+i,unitId:id,month:CUR,amount:b.rent+(fixed?200:(u.bijli[CUR]||0)),elec:fixed?200:(u.bijli[CUR]||0),date:CUR+"-04",mode:i%3?"UPI":"Cash",tenant:u.tenant,tenantId:tid,by:"Vaibhav"});
        if(st==="partial") payments.push({id:"pc"+i,unitId:id,month:CUR,amount:3000,date:CUR+"-06",mode:"UPI",tenant:u.tenant,tenantId:tid,by:"Vaibhav"});
      }
      if(b.k==="osb") u.bpNo="1000998877";
      units.push(u); i++; } });
  const state={version:1,units,tenants,payments,expenses:[{id:"e1",b:"lp",date:CUR+"-03",category:"Repair",note:"Water tank pipe",amount:1800},{id:"e2",b:"osb",date:CUR+"-05",category:"Cleaning",note:"Stairs",amount:600}],settlements:[],docs:[],charges:[],notes:[{id:"n1",b:"lp",ym:CUR,text:"Call plumber for @Pooja Sahu tap",tenantIds:["t1"],date:CUR+"-14",done:false,created:Date.now(),by:"Vaibhav"}],closed:[],
    meta:{buildings:B.map(({n,rent,...x})=>x),subMeterInit:1,created:Date.now()}};
  window.__TESTSTATE=state;
  const me={id:"vaibhav",name:"Vaibhav",role:"admin",user:"vaibhav"};
  const R={ me:()=>me, loadState:()=>({json:JSON.stringify(state),rev:1,me,folderUrl:"#",readableUrl:"#"}), listUsers:()=>[me], saveState:()=>({rev:2}), saveReadable:()=>({}), listTenants:()=>({tenants:[{id:"acc1",name:"Pooja Sahu",username:"pooja",active:true}],pending:[{reqId:"r1",name:"Suyash Singh",flat:"Flat 1",mobile:"9800000000"}]}), pendingAadhaar:()=>[] };
  function runner(ok,fail){ return new Proxy({},{get(_,k){ if(k==="withSuccessHandler") return f=>runner(f,fail); if(k==="withFailureHandler") return f=>runner(ok,f); return (...a)=>setTimeout(()=>{ const fn=R[k]; ok&&ok(fn?fn(...a):{}); },10); }}); }
  window.google={script:{run:runner(null,null)}};
})();

/* ================= small saves (only what changed) =================
   The app sends a list of operations: { p: path, o: value before, v: value after }.
   A path step is a key, or { i: id } for an item in a list. { $none: 1 } means "not there".
   If the value on Drive is neither the "before" nor the "after" value, someone else changed it:
   nothing is saved and the app asks which change to keep. */
var NONE_ = { $none: 1 };
var SENSITIVE_KEYS_ = { aadhaarNo: 1, aadLocked: 1, thumb: 1, fileId: 1, locked: 1 };
function isNone_(v) { return !!v && typeof v === 'object' && !Array.isArray(v) && v.$none === 1 && Object.keys(v).length === 1; }
function pEq_(a, b, lim) {
  if (a === undefined) a = NONE_; if (b === undefined) b = NONE_;
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b;
  if (isNone_(a) && isNone_(b)) return true;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (!pEq_(a[i], b[i], lim)) return false; return true; }
  var keep = function (o) { return Object.keys(o).filter(function (k) { return o[k] !== undefined && !(lim && SENSITIVE_KEYS_[k]); }); };
  var ka = keep(a), kb = keep(b); if (ka.length !== kb.length) return false;
  for (var j = 0; j < ka.length; j++) if (!pEq_(a[ka[j]], b[ka[j]], lim)) return false;
  return true;
}
function pIdx_(arr, id) { if (!Array.isArray(arr)) return -1; for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id) return i; return -1; }
function pGet_(o, p) {
  var c = o;
  for (var n = 0; n < p.length; n++) {
    var s = p[n];
    if (c === null || typeof c !== 'object') return NONE_;
    if (s && typeof s === 'object') { var i = pIdx_(c, s.i); if (i < 0) return NONE_; c = c[i]; }
    else { if (Array.isArray(c) || !Object.prototype.hasOwnProperty.call(c, s) || c[s] === undefined) return NONE_; c = c[s]; }
  }
  return c;
}
function pCopy_(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function pSet_(o, p, v) {
  if (!o || !p || !p.length) return false;
  var c = o;
  for (var n = 0; n < p.length - 1; n++) {
    var s = p[n], nx;
    if (s && typeof s === 'object') { var i = pIdx_(c, s.i); if (i < 0) return isNone_(v); nx = c[i]; }
    else { nx = c[s]; if (nx === null || typeof nx !== 'object') { if (isNone_(v)) return true; nx = (p[n + 1] && typeof p[n + 1] === 'object') ? [] : {}; c[s] = nx; } }
    c = nx;
  }
  var last = p[p.length - 1];
  if (last && typeof last === 'object') {
    if (!Array.isArray(c)) return false;
    var k = pIdx_(c, last.i);
    if (isNone_(v)) { if (k >= 0) c.splice(k, 1); }
    else if (k >= 0) c[k] = pCopy_(v); else c.push(pCopy_(v));
  } else if (isNone_(v)) delete c[last]; else c[last] = pCopy_(v);
  return true;
}
function pTouchesSensitive_(p) { if (p[0] === 'docs') return true; for (var i = 0; i < p.length; i++) if (typeof p[i] === 'string' && SENSITIVE_KEYS_[p[i]]) return true; return false; }
function pScrub_(v) { if (v === null || typeof v !== 'object') return v; var c = pCopy_(v); (function walk(x) { if (!x || typeof x !== 'object') return; Object.keys(x).forEach(function (k) { if (SENSITIVE_KEYS_[k]) { if (k === 'aadhaarNo' && x[k]) x[k] = ''; else if (k === 'thumb') delete x[k]; } else walk(x[k]); }); })(c); return c; }
// Applies the operations to "work". Returns the list of clashes (empty when all applied).
function applyOps_(work, ops, lim) {
  var clashes = [];
  (ops || []).forEach(function (op) {
    if (!op || !Array.isArray(op.p) || !op.p.length) return;
    if (lim && pTouchesSensitive_(op.p)) return;
    var cur = pGet_(work, op.p);
    if (!pEq_(cur, op.o, lim) && !pEq_(cur, op.v, lim)) { clashes.push({ p: op.p, o: op.o, v: op.v, s: lim ? pScrub_(cur) : cur }); return; }
    pSet_(work, op.p, op.v);
  });
  return clashes;
}
// Aadhaar numbers already on Drive are never wiped by a save that didn't carry them.
function keepAadhaar_(d, old) {
  var ct = {}; ((old && old.tenants) || []).forEach(function (t) { ct[t.id] = t; });
  (d.tenants || []).forEach(function (t) {
    (t.people || []).forEach(function (pp) { delete pp.aadLocked; });
    var o = ct[t.id]; if (!o) return;
    if (o.aadhaarNo && !t.aadhaarNo) t.aadhaarNo = o.aadhaarNo;
    (t.people || []).forEach(function (pp, i) {
      var op = (o.people || []).filter(function (x) { return x.name === pp.name; })[0] || (o.people || [])[i];
      if (op && op.aadhaarNo && !pp.aadhaarNo) pp.aadhaarNo = op.aadhaarNo;
    });
  });
  // document thumbnails are kept too
  var od = {}; ((old && old.docs) || []).forEach(function (x) { od[x.id] = x; });
  (d.docs || []).forEach(function (x) { var o = od[x.id]; if (o && o.thumb && !x.thumb) x.thumb = o.thumb; });
}


window.__srv=(function(){ try{ const x=JSON.parse(localStorage.getItem("__srv")||"null"); if(x) return Object.assign(x,{calls:[]}); }catch(_){} return { raw:null, rev:5, down:false, calls:[], role:"admin" }; })(); window.__srvSave=()=>localStorage.setItem("__srv",JSON.stringify(Object.assign({},window.__srv,{calls:[]})));
(function(){ const S0=window.__srv; if(!S0.raw) S0.raw=JSON.stringify(window.__TESTSTATE);
 const me=()=>({id:"vaibhav",name:"Vaibhav",role:S0.role});
 const R={ me, listUsers:()=>[me()], saveReadable:()=>({}), pendingAadhaar:()=>[], listTenants:()=>({tenants:[],pending:[]}),
  loadState:()=>({json:S0.raw,rev:S0.rev,me:me(),folderUrl:"#",readableUrl:"#"}),
  savePatch:(tok,opsJson,baseRev)=>{ const ops=JSON.parse(opsJson); S0.calls.push(ops); const old=JSON.parse(S0.raw), work=JSON.parse(S0.raw); const cl=applyOps_(work,ops,false);
    if(cl.length) return {ok:false,conflicts:cl,json:S0.raw,rev:S0.rev}; keepAadhaar_(work,old); const cur=S0.rev; S0.rev++; work.meta=work.meta||{}; work.meta.rev=S0.rev; S0.raw=JSON.stringify(work); window.__srvSave();
    return {ok:true,rev:S0.rev,json:cur!==Number(baseRev||0)?S0.raw:null}; } };
 function runner(ok,fail){ return new Proxy({},{get(_,k){ if(k==="withSuccessHandler") return f=>runner(f,fail); if(k==="withFailureHandler") return f=>runner(ok,f);
   return (...a)=>setTimeout(()=>{ if(S0.down){ fail&&fail(new Error("No internet connection")); return; } const fn=R[k]; if(!fn){ fail&&fail(new Error("Script function not found: "+k)); return; } try{ ok&&ok(fn(...a)); }catch(e){ fail&&fail(e); } },10); }}); }
 window.google={script:{run:runner(null,null)}}; })();
