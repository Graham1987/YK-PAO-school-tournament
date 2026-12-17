"use strict";
window.Workspaces=(()=>{
  const el=id=>document.getElementById(id);
  const enabled=document.documentElement.dataset.department==="yes";
  const teacher=enabled&&location.search==="?teacher";
  let user,auth,revision,pending,writing,failed=false;
  const dialog=document.createElement("dialog");
  dialog.id="workspacePanel";
  document.body.append(dialog);
  function element(tag,text,parent=dialog){
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function button(text,fn,parent){
    const node=element("button",text,parent);
    node.type="button";
    node.className="btn";
    node.onclick=async()=>{
      node.disabled=true;
      try{await fn();}catch(e){message(e.message);}finally{node.disabled=false;}
    };
    return node;
  }
  function message(text){
    const node=el("workspaceMessage");
    if(node){node.textContent=text;node.scrollIntoView({block:"nearest"});}
    else alert(text);
  }
  function panel(title){
    dialog.replaceChildren();
    element("h2",title);
    const status=element("p","");
    status.id="workspaceMessage";
    status.setAttribute("role","status");
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  function input(form,label,type="text"){
    const field=element("label",label,form),node=element("input","",field);
    node.type=type;
    node.required=true;
    return node;
  }
  async function request(action,body={}){
    const headers={"Content-Type":"application/json"};
    if(auth) headers.Authorization=auth;
    const res=await fetch("/api/"+action,{method:"POST",headers,body:JSON.stringify(body)});
    if(res.status===401){auth=null;location.replace("/?teacher");throw Error("Session ended");}
    const result=await res.json();
    if(!res.ok) throw Error(result.error);
    return result;
  }
  function save(data){
    pending=structuredClone(data);
    el("saveStatus").textContent="Saving…";
    if(!writing) writing=flush().finally(()=>{writing=null;});
    return writing;
  }
  async function flush(){
    failed=false;
    while(pending){
      const data=pending;
      pending=null;
      try{
        revision=(await request("save",{data,revision})).revision;
      }catch(e){
        if(!auth)return;
        pending=pending||data;
        failed=true;
        el("saveStatus").textContent="Unsaved";
        alert("Changes not saved. "+e.message);
        return;
      }
    }
    el("saveStatus").textContent="● Saved · "+user.name;
  }
  function login(start,mode="login"){
    panel("Teacher workspace");
    dialog.oncancel=e=>{e.preventDefault();location.replace("/");};
    const form=element("form","");
    const name=input(form,"Teacher name");
    name.autocomplete="username";
    const pass=input(form,mode==="login"?"Password":"Choose password · 12+ characters","password");
    pass.autocomplete=mode==="login"?"current-password":"new-password";
    const code=mode==="login"?null:input(form,mode==="join"?"Invitation code":"Reset code");
    const submit=element("button",({login:"Sign in",join:"Create workspace",reset:"Set password"})[mode],form);
    submit.className="btn primary";
    form.onsubmit=async e=>{
      e.preventDefault();
      submit.disabled=true;
      try{
        user=await request(mode,{name:name.value,password:pass.value,code:code?.value.trim()});
        auth=user.auth;
        revision=user.revision;
        dialog.oncancel=null;
        dialog.close();
        start(user.data);
        setInterval(()=>request("status").catch(()=>{}),60000);
      }catch(err){message(err.message);}finally{submit.disabled=false;}
    };
    if(mode==="login"){
      button("Create workspace",()=>login(start,"join"));
      button("Forgot password?",()=>login(start,"reset"));
    }else button("Back to sign in",()=>login(start));
    button("Main screen",()=>location.replace("/"));
    name.focus();
  }
  dialog.onclose=()=>{dialog.replaceChildren();dialog.classList.remove("wide");};
  function department(){
    panel("Department · Head of PE");
    const form=element("form","");
    const password=input(form,"Confirm your password","password");
    const submit=element("button","Open department",form);
    submit.className="btn primary";
    form.onsubmit=async e=>{
      e.preventDefault();
      try{
        const people=await request("department",{password:password.value});
        if(dialog.open&&form.isConnected) overview(people);
      }catch(err){message(err.message);}
    };
    button("My classes",()=>dialog.close());
    password.focus();
  }
  function overview(people){
    panel("Department · All results");
    dialog.classList.add("wide");
    button("My classes",()=>dialog.close());
    button("Print / Save PDF",()=>window.print());
    const accounts=element("details","");
    element("summary","Accounts & activity · "+people.length,accounts);
    async function issue(name){
      const response=await request(name?"recover":"invite",{name});
      panel(name?"Reset · "+name:"Teacher invitation");
      element("p","Give this single-use code privately to the teacher. Valid for "+(name?"15 minutes.":"24 hours."));
      const output=element("input","");
      output.readOnly=true;
      output.value=response.code;
      button("Copy code",async()=>{await navigator.clipboard.writeText(output.value);message("Copied");});
      button("Back",()=>overview(people));
    }
    button("Invite teacher",()=>issue(),accounts);
    const stamp=t=>t?new Date(t).toLocaleString():"—";
    const results=[];
    let eventCount=0;
    for(const person of people){
      const row=element("p",person.name+" · Last login "+stamp(person.login)+" · Last activity "+stamp(person.activity),accounts);
      if(!person.admin) button("Reset password",()=>{
        if(confirm("Sign out "+person.name+" and disable their old password?")) return issue(person.name);
      },row);
      for(const c of person.classes){
        const active=c.tournament;
        const events=[{name:c.sessions.find(s=>s.id===active.currentSessionId)?.name||"Current",state:active},
          ...c.sessions.filter(s=>s.id!==active.currentSessionId)];
        for(const event of events){
          const t=event.state;
          if(t.matches.length) eventCount++;
          for(const m of t.matches){
            if(m.status!=="done") continue;
            const names=t.lineup||[];
            results.push([person.name,c.name,t.sport,event.name,stamp(m.finishedAt),m.round,names[m.a]||"—",m.sa+" : "+m.sb,names[m.b]||"—"]);
          }
        }
      }
    }
    const filter=element("input","");
    filter.placeholder="Filter by teacher, class, sport, tournament, date, team or player";
    const count=element("p","");
    const table=element("table","");
    const head=element("tr","",element("thead","",table));
    for(const label of ["Teacher","Class","Sport","Tournament","Date","Round","Side A","Score","Side B"]) element("th",label,head);
    const body=element("tbody","",table);
    filter.oninput=()=>{
      body.replaceChildren();
      const rows=results.filter(r=>r.join(" ").toLowerCase().includes(filter.value.trim().toLowerCase()));
      count.textContent=rows.length+" results shown · "+eventCount+" tournaments with results · "+people.length+" accounts";
      for(const result of rows){
        const row=element("tr","",body);
        result.forEach(v=>element("td",v,row));
      }
    };
    filter.oninput();
  }
  function menu(c,receive){
    panel("My classes · "+user.name);
    button("Return to studio",()=>dialog.close());
    if(user.admin) button("Department",department);
    button("Sign out",async()=>{
      await writing;
      if(failed&&!confirm("Discard unsaved changes and sign out?"))return;
      try{await request("logout");}finally{auth=null;location.replace("/");}
    });
    if(failed) button("Retry save",()=>save(pending));
    if(c) button("Share roster · "+c.name,async()=>{
      const name=prompt("Registered teacher name. This shares the current and future roster for copying, without scores.");
      if(!name)return;
      await writing;
      if(failed)throw Error("Save first");
      await request("share",{name,classId:c.id});
      message("Roster available to "+name);
    });
    if(c) button("Manage roster access",async()=>{
      const recipients=await request("recipients",{classId:c.id});
      panel("Roster access · "+c.name);
      element("p",recipients.length?"Removing access leaves previous copies intact.":"No teachers have access.");
      for(const {name} of recipients)button("Remove "+name,async()=>{
        await request("unshare",{classId:c.id,name});
        message("Access removed for "+name);
      });
      button("Close",()=>dialog.close());
    });
    button("Shared rosters",async()=>{
      const items=await request("rosters");
      panel("Shared rosters");
      element("p",items.length?"Copy into a new class. Your competitions stay separate.":"No shared rosters yet.");
      for(const item of items) button(item.teacher+" · "+item.name+" · "+item.students.length,()=>{
        receive(item);dialog.close();
      });
      button("Close",()=>dialog.close());
    });
  }
  function boot(start){
    if(teacher){
      addEventListener("beforeunload",e=>{if(auth&&(pending||writing)){e.preventDefault();e.returnValue=true;}});
      addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
      login(start);
    }else{
      start();
      if(!enabled&&!el("teacherURL")?.content){
        const link=button("Teacher workspace →",()=>{
          panel("Teacher workspace");
          element("p","For an existing department, open the studio address supplied by your Head of PE. This page saves locally.");
          element("p","Setting up the department? Download the app, extract it and run Start Tournament Studio on one host computer with Node.js 24 installed.");
          const setup=element("a","Download department build");
          setup.href="https://github.com/Graham1987/YK-PAO-school-tournament/archive/refs/heads/main.zip";
          button("Close",()=>dialog.close());
        },el("workspaceEntry"));
        link.classList.add("teacherEntry");
      }
      if(enabled||el("teacherURL")?.content){
        el("enterApp").textContent="Local studio →";
        el("localNote").textContent="Local mode is visible to anyone using this browser.";
        const link=element("a","Teacher workspace →",el("workspaceEntry"));
        link.href=enabled?"/?teacher":el("teacherURL").content;
        link.className="btn teacherEntry";
      }
    }
  }
  return {boot,save,menu,teacher,get name(){return user?.name;}};
})();
