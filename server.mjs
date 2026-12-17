// Single-writer department service. Only serve explicitly listed web assets.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {homedir} from 'node:os';

process.umask(0o077);
const env=process.env, port=Number(env.PORT||8787);
const origin=env.ORIGIN||'http://127.0.0.1:'+port;
if(origin!=='http://127.0.0.1:'+port && !/^https:\/\/[\w.:-]+$/.test(origin)) throw Error('Set HTTPS ORIGIN');
const home=resolve(env.STUDIO_HOME||join(homedir(),'.studio-private'));
const dir=resolve(env.STUDIO_FILES||join(home,'workspaces'));
for(const path of [home,dir]) mkdirSync(path,{recursive:true,mode:0o700});
const db=new DatabaseSync(join(home,'accounts.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS users(
 id TEXT PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, password TEXT, admin INTEGER,
 login INTEGER, activity INTEGER, revision INTEGER DEFAULT 0);
 CREATE UNIQUE INDEX IF NOT EXISTS one_head ON users(admin) WHERE admin=1;
 CREATE TABLE IF NOT EXISTS codes(hash TEXT PRIMARY KEY,target TEXT,expires INTEGER);`);
const query=sql=>db.prepare(sql);
const token=()=>randomBytes(24).toString('base64url');
const digest=s=>createHash('sha256').update(String(s)).digest('hex');
const hash=(p,salt=token())=>salt+':'+scryptSync(p,salt,64,{N:32768,maxmem:67108864}).toString('hex');
function check(ok,message='Access denied',status=403){
 if(!ok) throw Object.assign(Error(message),{status});
}
function verify(user,password){
 const stored=user?.password||dummy;
 check(timingSafeEqual(Buffer.from(hash(password,stored.split(':')[0])),Buffer.from(stored))&&user?.password,'Check your name and password');
}
const dummy=hash(token());
function folder(u){return join(dir,u.name+' - '+u.id.slice(0,10));}
function file(u){return join(folder(u),'workspace.json');}
function create(name,password,admin=0){
 check(/^[\p{L}\p{N} ._-]{2,50}$/u.test(name),'Choose a unique teacher name (2–50 characters)');
 check(!query('SELECT id FROM users WHERE name=?').get(name),'Name taken');
 const id=token(),u={id,name};
 const data={version:2,classes:[],classIndex:0};
 mkdirSync(folder(u),{mode:0o700});
 writeFileSync(file(u),JSON.stringify({id,revision:0,data}),{flag:'wx'});
 query('INSERT INTO users(id,name,password,admin) VALUES(?,?,?,?)').run(id,name,hash(password),admin);
}
if(!query('SELECT id FROM users WHERE admin=1').get()){
 if(!env.HEAD_PASSWORD||env.HEAD_PASSWORD.length<12) throw Error('Set HEAD_PASSWORD (12+ characters) for first start');
 create(env.HEAD_NAME||'Head of PE',env.HEAD_PASSWORD,1);
 delete env.HEAD_PASSWORD;
}
const sessions=new Map(), attempts=new Map();
const userBy=id=>query('SELECT * FROM users WHERE id=?').get(id);

function load(u){

 const record=JSON.parse(readFileSync(file(u),'utf8'));
 check(record.revision===u.revision&&record.id===u.id,'Storage out of sync. Contact administrator.',409);
 return record.data;
}
function validEvent(t){
 return typeof t?.sport==='string'&&Array.isArray(t.matches)&&
   (!t.matches.length||(Array.isArray(t.lineup)&&t.lineup.every(n=>typeof n==='string')))&&
   t.matches.every(m=>Number.isInteger(m?.a)&&Number.isInteger(m.b)&&Number.isFinite(m.sa)&&
     Number.isFinite(m.sb)&&Number.isInteger(m.round)&&(!m.finishedAt||typeof m.finishedAt==='string'));
}
function validClass(c){
 return typeof c?.id==='string'&&typeof c.name==='string'&&Array.isArray(c.students)&&
   c.students.every(n=>typeof n==='string')&&Array.isArray(c.studentIds)&&
   c.studentIds.length===c.students.length&&c.studentIds.every(n=>typeof n==='string')&&
   validEvent(c.tournament)&&Array.isArray(c.sessions)&&
   c.sessions.every(s=>typeof s?.id==='string'&&typeof s.name==='string'&&validEvent(s.state));
}
function reportClass(c){
 const event=t=>({sport:t.sport,currentSessionId:t.currentSessionId,lineup:t.lineup,
   matches:t.matches.filter(m=>m.status==='done').map(({a,b,round,finishedAt,sa,sb,status})=>
     ({a,b,round,finishedAt,sa,sb,status}))});
 return {name:c.name,tournament:event(c.tournament),sessions:c.sessions.map(s=>({id:s.id,name:s.name,state:event(s.state)}))};
}
function save(u,b){
 check(b.revision===u.revision,'Newer changes on another device. Reload before editing.',409);
 check(Array.isArray(b.data?.classes)&&b.data.classes.every(validClass),'Invalid workspace');
 load(u);
 const revision=u.revision+1,path=file(u);
 writeFileSync(path+'.tmp',JSON.stringify({id:u.id,revision,data:b.data}));
 renameSync(path+'.tmp',path);
 query('UPDATE users SET revision=?,activity=? WHERE id=?').run(revision,Date.now(),u.id);
 return {revision};
}
function api(action,b,key,ip){
 const now=Date.now(),name=String(b.name||'').trim(),p=String(b.password||'');
 check(p.length<=256);
 for(const [k,v] of sessions) if(v.until<now) sessions.delete(k);
 if(['login','join','reset','department','invite','recover'].includes(action)){
   const rate=attempts.get(ip)||{n:0,expires:now+60000};
   if(rate.expires<now){rate.n=0;rate.expires=now+60000;}
   attempts.set(ip,rate);
   check(++rate.n<=30,'Please wait a minute',429);
 }
 if(['login','join','reset'].includes(action)){
   if(action!=='login'){
     const h=digest(b.code),code=query('SELECT * FROM codes WHERE hash=? AND expires>?').get(h,now);
     check(code&&Boolean(code.target)===(action==='reset'),'Invalid or expired code');
     check(p.length>=12,'Use at least 12 characters');
     if(code.target){
       check(userBy(code.target)?.name===name,'Check teacher name');
       query('UPDATE users SET password=? WHERE id=?').run(hash(p),code.target);
     }else create(name,p);
     query('DELETE FROM codes WHERE hash=?').run(h);
   }
   const u=query('SELECT * FROM users WHERE name=?').get(name);
   verify(u,p);
   const auth=token(),data=load(u);
   sessions.set(auth,{id:u.id,until:now+8*3600000});
   query('UPDATE users SET login=?, activity=? WHERE id=?').run(now,now,u.id);
   return {auth,name:u.name,admin:u.admin,revision:u.revision,data};
 }
 const session=sessions.get(key);
 check(session,'Sign in again',401);
 const u=userBy(session.id);
 if(action==='status')return {};
 if(action==='logout'){sessions.delete(key);return {};}
 if(action==='save') return save(u,b);
 if(action==='share'||action==='unshare'){
   const target=query('SELECT id FROM users WHERE name=?').get(name);
   check(target&&target.id!==u.id,'Choose another registered teacher');
   const c=load(u).classes.find(c=>c.id===b.classId);
   check(c&&c.students.every(n=>typeof n==='string'));
   if(action==='unshare'){
     query('DELETE FROM shares WHERE owner=? AND recipient=? AND classId=?').run(u.id,target.id,c.id);
     return {};
   }
   query('INSERT OR REPLACE INTO shares VALUES(?,?,?)').run(u.id,target.id,c.id);
   return {};
 }
 if(action==='recipients')return query('SELECT name FROM shares JOIN users ON users.id=shares.recipient WHERE owner=? AND classId=?').all(u.id,b.classId);
 if(action==='rosters'){
   return query('SELECT * FROM shares WHERE recipient=?').all(u.id).flatMap(s=>{
     const owner=userBy(s.owner),c=load(owner).classes.find(c=>c.id===s.classId);
     return c?[{name:c.name,teacher:owner.name,students:c.students,ids:c.studentIds}]:[];
   });
 }
 check(u.admin);
 if(action==="department"){verify(u,p);session.adminUntil=now+300000;}
 else check(session.adminUntil>now,"Reopen Department to confirm your password");
 if(action==='department') return query('SELECT * FROM users ORDER BY name').all().map(v=>({
   name:v.name,admin:v.admin,login:v.login,activity:v.activity,classes:load(v).classes.map(reportClass)
 }));
 check(action==='invite'||action==='recover');
 const code=token();
 let target=null;
 if(action==='recover'){
   const teacher=query('SELECT * FROM users WHERE name=?').get(name);
   check(teacher&&!teacher.admin);
   target=teacher.id;
   query('UPDATE users SET password=NULL WHERE id=?').run(target);
   for(const [k,v] of sessions) if(v.id===target) sessions.delete(k);
   query('DELETE FROM codes WHERE target=?').run(target);
 }
 query('INSERT INTO codes VALUES(?,?,?)').run(digest(code),target,now+(target?15:1440)*60000);
 return {code};
}
db.exec('CREATE TABLE IF NOT EXISTS shares(owner TEXT,recipient TEXT,classId TEXT,PRIMARY KEY(owner,recipient,classId))');
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Type','application/json');
 try{
   const path=req.url.split('?')[0];
   if(req.method==='POST'&&path.startsWith('/api/')){
     check(req.headers.origin===origin&&req.headers['content-type']==='application/json');
     let body='';
     req.setEncoding('utf8');
     for await(const chunk of req){body+=chunk;check(body.length<5000000,'Workspace too large',413);}
     const result=api(path.slice(5),JSON.parse(body),req.headers.authorization,req.socket.remoteAddress);
     return res.end(JSON.stringify(result));
   }
   check(req.method==='GET'&&/^\/(index\.html|(?:app|core|teachers)\.js|YKPlogo\.png|assets\/(?:web\/)?[\w-]+\.(?:jpg|png))?$/.test(path),'Missing',404);
   const f=path==='/'?'/index.html':path;
   res.setHeader('Content-Type',({js:'application/javascript',html:'text/html; charset=utf-8',png:'image/png',jpg:'image/jpeg'})[f.split('.').pop()]);
   const bytes=readFileSync(new URL('.'+f,import.meta.url));
   res.end(f==='/index.html'?bytes.toString().replace('<html','<html data-department="yes"'):bytes);
 }catch(e){
   res.statusCode=e.status||500;
   res.end(JSON.stringify({error:e.status?e.message:'Storage unavailable'}));
 }
}).listen(port,'127.0.0.1',()=>console.log('Studio ready',origin));
