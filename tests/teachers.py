"""Isolated department integration tests. Requires Chromium, Playwright, pdftotext and Node 24."""
import os, tempfile, subprocess, shutil, secrets, socket
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    password = secrets.token_urlsafe(18)
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0))
        port = sock.getsockname()[1]
    base = f'http://127.0.0.1:{port}'
    server = subprocess.Popen(['node','server.mjs'],cwd=ROOT,
        env=dict(os.environ,STUDIO_HOME=tmp,STUDIO_FILES=tmp+'/files',HEAD_PASSWORD=password,PORT=str(port),ORIGIN=base))
    try:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        errors = []
        def page():
            p=browser.new_page()
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.set_default_timeout(4500)
            p.goto(base)
            p.click('#sportCycle')
            p.click('.teacherEntry')
            return p
        def login(p,name,code=None,reset=False):
            if code:
                p.get_by_text('Forgot password?' if reset else 'Create workspace',exact=True).click()
                p.locator('#workspacePanel input').nth(2).fill(code)
            p.locator('#workspacePanel input').first.fill(name)
            p.fill('#workspacePanel input[type=password]',password)
            p.click('#workspacePanel form button')
            p.wait_for_selector('#saveStatus:text("Signed in")',state='attached')
        def admin(p):
            p.click('#oneDriveBtn')
            p.get_by_text('Department',exact=True).click()
            p.fill('#workspacePanel input[type=password]',password)
            p.click('#workspacePanel form button')
            p.click('summary')
        def addclass(p,name):
            p.click('#firstClass')
            p.fill('#classNameInput',name)
            p.press('#classNameInput','Enter')
            p.wait_for_selector('#saveStatus:text("Saved")',state='attached')
        intro=browser.new_page(viewport={"width":390,"height":844})
        intro.goto(base)
        intro.wait_for_selector("#sportCycle",state="hidden",timeout=6500)
        assert intro.locator("#sportFade img").count()==11
        assert intro.input_value("#firstSport")=="Badminton"
        assert intro.locator(".teacherEntry").is_visible()
        head=page()
        login(head,'Head of PE')
        addclass(head,'Head class')
        admin(head)
        head.get_by_text('Invite teacher').click()
        code=head.locator('#workspacePanel input[readonly]').input_value()
        t=page()
        login(t,'Teacher A',code)
        assert t.evaluate("TournamentStudio.state().classes.length")==0
        addclass(t,'7A')
        t.click('[data-page=people]')
        for name in ['Alex T','Alex T']:
            t.click('#newStudent')
            t.fill('#studentNameInput',name)
            t.press('#studentNameInput','Enter')
        t.click('[data-page=overview]')
        t.click('#newTournament')
        t.fill('#setupTarget','3')
        t.uncheck('#teacherEnabled')
        t.click('#beginTournament')
        t.locator('[data-score]').first.click()
        for _ in range(3): t.click('[data-point="0"][data-delta="1"]')
        t.click('#scoreSave')
        t.wait_for_selector('#saveStatus:text("Saved")',state='attached')
        t.evaluate('window.print=()=>{}')
        t.click('#printResults')
        def pdf(p):
            return subprocess.check_output(['pdftotext','-','-'],input=p.pdf()).decode()
        assert 'Alex T (2)' in pdf(t)
        assert not t.evaluate('localStorage.length')
        t.evaluate("window.dispatchEvent(new Event('afterprint'))")
        t.click('#oneDriveBtn')
        assert not t.get_by_text('Department',exact=True).count()
        t.on("dialog",lambda d:d.accept('Head of PE'))
        t.get_by_text('Share roster',exact=False).click()
        t.wait_for_selector('#workspaceMessage:text("Roster available")')
        other=page()
        login(other,'Teacher A')
        assert other.evaluate("TournamentStudio.currentTournament().matches[0].sa")==3
        def api(action,body,auth=""):
            return head.request.post(base+"/api/"+action,data=body,
                headers={"Origin":base,"Content-Type":"application/json","Authorization":auth})
        assert api("join",{"name":"Another","code":code,"password":password}).status==403
        state=api("login",{"name":"Teacher A","password":password}).json()
        auth=state["auth"]
        assert api("department",{"password":password},auth).status==403
        assert api("save",{"data":state["data"],"revision":0},auth).status==409
        assert api("rosters",{},auth).json()==[]
        assert head.request.get(base+"/server.mjs").status==404
        head.reload()
        login(head,'Head of PE')
        head.click("#oneDriveBtn")
        head.get_by_text("Shared rosters",exact=True).click()
        head.get_by_text("Teacher A · 7A",exact=False).click()
        assert head.evaluate("TournamentStudio.state().classes[1].students")==["Alex T","Alex T (2)"]
        assert head.evaluate("TournamentStudio.currentTournament().matches.length")==0
        admin(head)
        assert 'Alex T (2)' in head.inner_text('tbody')
        assert 'Alex T (2)' in ' '.join(pdf(head).split())
        head.on('dialog',lambda d:d.accept())
        head.get_by_text('Reset password',exact=True).click()
        reset=head.locator('#workspacePanel input[readonly]').input_value()
        assert api('status',{},auth).status==401
        other.click('#langBtn')
        other.wait_for_selector('#workspacePanel form')
        login(other,'Teacher A',reset,True)
        assert other.evaluate("TournamentStudio.currentTournament().matches[0].sa")==3
        files=list(Path(tmp,"files").glob("*/workspace.json"))
        assert len(files)==2 and any(f.parent.name.startswith("Teacher A - ") for f in files)
        assert all(password not in f.read_text() for f in files)
        assert not errors,errors
        print('Teacher account, results, PDF, sharing, cross-device and reset checks passed')
    finally:
        server.terminate()
        server.wait()
