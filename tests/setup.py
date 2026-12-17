"""Exercise first-run setup, folder creation and restart without a real OneDrive account."""
import tempfile, os, secrets, socket, subprocess, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    p=browser.new_page()
    password=secrets.token_urlsafe(20)
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=str(s.getsockname()[1])
    parent=Path(tmp,'School')
    parent.mkdir()
    for first in [True,False]:
        process=subprocess.Popen(['node','launch.mjs'],env=dict(os.environ,PORT=port,
            STUDIO_HOME=tmp+'/private',STUDIO_NO_OPEN='1'),stdout=subprocess.PIPE,text=True)
        try:
            if first:
                p.goto(process.stdout.readline().split()[-1])
                p.fill('#password',password)
                p.fill('#repeat',password)
                p.fill('#parent',str(parent))
                p.click('button:not(#browse)')
                p.wait_for_selector('text=Setup complete',timeout=4000)
            for line in process.stdout:
                if 'Studio ready' in line: break
            p.goto('http://127.0.0.1:'+port+'/?teacher')
            p.locator('#workspacePanel input').first.fill("Head of PE")
            p.fill('input[type=password]',password)
            p.click('#workspacePanel form button')
            p.wait_for_selector('#firstClass',timeout=4000)
            assert len(list(parent.glob('Tournament Studio/Head of PE - */workspace.json')))==1
            assert not list(parent.rglob('*.sqlite'))
        finally:
            process.terminate()
            process.wait()
    print('First run, storage separation and restart passed')
