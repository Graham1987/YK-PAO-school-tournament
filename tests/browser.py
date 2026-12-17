"""Run with Python Playwright and Chromium. Uses isolated browser storage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    # Skip the auto-intro so scoring regressions are independent of animation timing.
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(3500)
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
    from threading import Thread
    from functools import partial
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1]))
    Thread(target=server.serve_forever, daemon=True).start()
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    run = page.evaluate
    click = page.click
    run("""localStorage.setItem('tournament-studio-v1',JSON.stringify({
      version:2,classes:[{name:'PE',students:['Alex','Bo','Cam'],
      tournament:{format:'ladder',target:3,courts:2,teacherEnabled:false}}]}))""")
    page.reload()
    page.wait_for_selector('#content')
    for i in range(page.locator('#nav button').count()):
        page.locator('#nav button').nth(i).click()
    click('[data-page="challenges"]')
    assert 'Alex +1' in page.inner_text('#transfer')
    click('#scheduleChallenge')
    assert 'Bo' not in page.inner_text('#opponentSelect')
    click('[data-score="1"]')
    assert page.locator('.scoreteam b').all_text_contents() == ['Alex','Bo']
    for _ in range(3):
        click('[data-point="0"][data-delta="1"]')
    click('#scoreSave')
    assert run('TournamentStudio.standings().map(p=>[p.name,p.ladderPoints])') == [['Alex',1],['Cam',0],['Bo',-1]]
    click('#ladderNextRound')
    page.select_option('#challengerSelect','1')
    assert 'Bo +2' in page.inner_text('#transfer')
    run("""async () => {
      const dir=await navigator.storage.getDirectory();
      window.shared=await dir.getFileHandle('shared.json',{create:true});
      window.other=await dir.getFileHandle('other.json',{create:true});
      window.showSaveFilePicker=async()=>shared;
      window.showOpenFilePicker=async()=>[other];
      window.writeFile=async (file,text)=>{
        const w=await file.createWritable(); await w.write(text); await w.close()
      };
      await writeFile(other,'{"classes":[]}');
    }""")
    click('#oneDriveBtn')
    click('#sharedConnect')
    page.wait_for_function('async ()=>(await shared.getFile()).size>0')
    click('#sharedOpen')
    page.wait_for_timeout(250)
    click('#sharedClose')
    click('#scheduleChallenge')
    page.wait_for_function('''async ()=>JSON.parse(await (await shared.getFile()).text())
        .classes[0].tournament.matches.length===2''')
    assert run('async ()=>await (await other.getFile()).text()') == '{"classes":[]}'
    run("writeFile(shared,'external change')")
    click('#langBtn')
    page.wait_for_timeout(1100)
    assert run('async ()=>await (await shared.getFile()).text()') == 'external change'
    page.select_option("#challengerSelect","2")
    click("#scheduleChallenge")
    assert run("TournamentStudio.currentTournament().matches.slice(-2).map(m=>m.court)") == [1,2]
    assert not errors, errors
    browser.close()
    print("Browser checks passed")
