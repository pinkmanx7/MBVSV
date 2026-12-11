'use strict';
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const OPEN_READONLY = 1, OPEN_READWRITE = 2, OPEN_CREATE = 4;
let sqlPromise = null;
function getSQL(){ if(!sqlPromise){ sqlPromise = initSqlJs({ locateFile: f => path.join(path.dirname(require.resolve('sql.js')), f) }); } return sqlPromise; }
const flushTimers = new Map();
function scheduleFlush(inst){ const k=inst.filename; if(flushTimers.has(k)) clearTimeout(flushTimers.get(k)); flushTimers.set(k,setTimeout(()=>{flushTimers.delete(k);inst.flushSync();},300)); }
class Database {
  constructor(filename, mode, cb){ this.filename=filename; this.lastID=0; this.changes=0;
    this._ready=(async()=>{ const SQL=await getSQL(); let data=null; try{ if(filename&&filename!==':memory:'&&fs.existsSync(filename)) data=fs.readFileSync(filename); }catch(e){}
      this.db=data?new SQL.Database(data):new SQL.Database(); return true; })();
    this._ready.then(()=>cb&&cb(null),e=>cb&&cb(e)); }
  _write(sql){ const p=String(sql).trim().split(/\s+/)[0].toUpperCase(); return ['INSERT','UPDATE','DELETE','CREATE','DROP','ALTER','REPLACE','VACUUM','REINDEX'].includes(p); }
  run(sql, params, cb){ if(typeof params==='function'){cb=params;params=[];} this._ready.then(()=>{ try{ this.db.run(sql,params||[]);
      try{ const r=this.db.exec('SELECT last_insert_rowid() AS id, changes() AS ch'); if(r&&r[0]&&r[0].values&&r[0].values[0]){ this.lastID=r[0].values[0][0]; this.changes=r[0].values[0][1]; } }catch(e){}
      if(this._write(sql)) scheduleFlush(this); const ctx={lastID:this.lastID,changes:this.changes}; if(cb)cb.call(ctx,null);
    }catch(err){ if(cb)cb.call({lastID:0,changes:0},err); else throw err; } },e=>{if(cb)cb(e);else throw e;}); }
  all(sql, params, cb){ if(typeof params==='function'){cb=params;params=[];} this._ready.then(()=>{ try{ const st=this.db.prepare(sql); if(params&&params.length)st.bind(params); const rows=[]; while(st.step())rows.push(st.getAsObject()); st.free(); if(cb)cb(null,rows); }catch(err){ if(cb)cb(err); else throw err; } },e=>{if(cb)cb(e);else throw e;}); }
  get(sql, params, cb){ if(typeof params==='function'){cb=params;params=[];} this.all(sql,params||[],(e,r)=>cb&&cb(e,r&&r[0])); }
  exec(sql, cb){ this._ready.then(()=>{ try{this.db.exec(sql); if(cb)cb(null);}catch(e){if(cb)cb(e);else throw e;} }); }
  flushSync(){ if(!this.db||!this.filename||this.filename===':memory:')return; try{ const data=Buffer.from(this.db.export()); const dir=path.dirname(this.filename); if(!fs.existsSync(dir))fs.mkdirSync(dir,{recursive:true}); const tmp=this.filename+'.tmp'; fs.writeFileSync(tmp,data); fs.renameSync(tmp,this.filename); }catch(e){ console.error('sqlite3-shim flush failed:',e.message); } }
  close(cb){ this._ready.then(()=>{ try{this.flushSync(); this.db.close(); if(cb)cb(null);}catch(e){if(cb)cb(e);} }); }
}
module.exports={Database,OPEN_READONLY,OPEN_READWRITE,OPEN_CREATE,verbose:()=>module.exports,cached:null};
