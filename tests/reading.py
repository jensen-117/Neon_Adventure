"""Replay a real console itinerary and verify the editor leaves no save."""
import os
from playwright.sync_api import sync_playwright, expect

url=os.getenv('GAME_URL','http://localhost:8000').rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [320,1024]:
        p=browser.new_page(viewport=dict(width=width,height=720),has_touch=True,is_mobile=True,reduced_motion='reduce')
        p.route('https://fonts.**',lambda route: route.abort())
        p.set_default_timeout(5000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto(url+'/docs/reading.html#swamp/murky/humid/bayou?length=12')
        p.wait_for_selector('#pages p')
        paragraphs=p.locator('#pages p')
        baseline=paragraphs.all_text_contents()
        p.tap('#notes')
        assert paragraphs.all_text_contents()==baseline
        with p.expect_download() as file:
            p.tap('#download')
        assert 'footsteps.js' in file.value.path().read_text()
        if not p.locator('#controls').evaluate('e=>e.open'):
            p.tap('#controls summary')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.select_option('#visit','2')
        p.select_option('#style','curious')
        p.tap('form button')
        p.tap('#next')
        assert 'route=2' in p.url
        second=paragraphs.all_text_contents()
        p.reload()
        expect(paragraphs.first).to_have_text(second[0])
        assert paragraphs.all_text_contents()==second!=baseline
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.evaluate('async()=>!localStorage.length && !sessionStorage.length && !(await indexedDB.databases()).length')
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        for _ in range(3):
            p.keyboard.press('Enter')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        for k in 'EwwEwE':
            p.keyboard.press('Enter' if k=='E' else k)
        expect(p.locator('#log')).to_contain_text('unimpressed')
        for k in 'wwwEwwxEEwwEwwwxEawdw':
            p.keyboard.press('Enter' if k=='E' else k)
        actual=p.locator('#log .log-entry').evaluate_all('rows=>rows.map(r=>r.lastElementChild.textContent)')
        assert actual==baseline,(actual,baseline)
        assert not errors,errors
        p.close()
    browser.close()
