// Local first-run wizard. Only the browser opened by this launcher gets the setup URL.
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {join,resolve,isAbsolute} from 'node:path';
import {homedir} from 'node:os';
import {mkdirSync,existsSync,readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {DatabaseSync} from 'node:sqlite';

process.umask(0o077);
const run=promisify(execFile),env=process.env;
const home=resolve(env.STUDIO_HOME||join(homedir(),'.studio-private'));
mkdirSync(home,{recursive:true});
const config=join(home,'storage.json'),dbPath=join(home,'accounts.sqlite');
const windows=process.platform==='win32',mac=process.platform==='darwin';
function open(url){
  console.log('Open on this computer:',url);
  if(env.STUDIO_NO_OPEN)return;
  run(windows?'rundll32.exe':mac?'open':'xdg-open',windows?['url.dll,FileProtocolHandler',url]:[url]).catch(()=>console.log('Open the printed address in your browser.'));
}
async function choose(){
  const {stdout}=windows?await run('powershell.exe',['-NoProfile','-STA','-Command',
    '[Console]::OutputEncoding=[Text.Encoding]::UTF8; Add-Type -AssemblyName System.Windows.Forms; $d=New-Object System.Windows.Forms.FolderBrowserDialog; if($d.ShowDialog() -eq "OK"){$d.SelectedPath}']):
    mac?await run('osascript',['-e','POSIX path of (choose folder with prompt "Choose a private synced OneDrive folder")']):
    await run('zenity',['--file-selection','--directory']);
  return stdout.trim();
}
const configured=existsSync(dbPath)&&(()=>{
  const db=new DatabaseSync(dbPath,{readOnly:true});
  try{return Boolean(db.prepare('SELECT id FROM users WHERE admin=1').get());}
  catch{return false;}finally{db.close();}
})();
if(!configured){
  const path='/'+randomBytes(24).toString('hex');
  await new Promise((done,reject)=>{
    const wizard=createServer(async(req,res)=>{
      res.setHeader('Cache-Control','no-store');
      res.setHeader('Referrer-Policy','no-referrer');
      res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'");
      const address='http://127.0.0.1:'+wizard.address().port;
      if(req.url!==path||req.headers.host!==address.slice(7)){res.writeHead(404);res.end();return;}
      if(req.method==='GET'){
        res.setHeader('Content-Type','text/html; charset=utf-8');
        return res.end(readFileSync(new URL('setup.html',import.meta.url)));
      }
      if(req.method!=='POST'||req.headers.origin!==address){res.writeHead(403);res.end();return;}
      try{
        let body='';
        for await(const chunk of req){body+=chunk;if(body.length>8000)throw Error();}
        const {browse,name,password,parent}=JSON.parse(body);
        if(browse)return res.end(JSON.stringify({path:await choose()}));
        if(!/^[\p{L}\p{N} ._-]{2,50}$/u.test(name)||password.length<12||password.length>256)throw Error();
        if(parent&&!isAbsolute(parent))throw Error();
        const dir=parent?join(realpathSync(parent),'Tournament Studio'):join(home,'workspaces');
        mkdirSync(dir,{recursive:true});
        writeFileSync(config,JSON.stringify({dir}));
        env.HEAD_NAME=name;
        env.HEAD_PASSWORD=password;
        res.end(JSON.stringify({ok:true}));
        wizard.close();
        done();
      }catch{res.end(JSON.stringify({error:'Check the folder path and account details. You can paste a local folder path instead of browsing.'}));}
    });
    wizard.on('error',reject);
    wizard.listen(0,'127.0.0.1',()=>open('http://127.0.0.1:'+wizard.address().port+path));
  });
}
if(existsSync(config)){
  env.STUDIO_FILES=JSON.parse(readFileSync(config)).dir;
  if(!existsSync(env.STUDIO_FILES))throw Error('Storage folder unavailable. Check OneDrive before restarting.');
}
await import('./server.mjs');
open('http://127.0.0.1:'+(env.PORT||8787)+'/');
