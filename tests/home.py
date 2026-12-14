"""Real touch menus, mobile map feedback, and disposable Workshop visits."""
import os
from playwright.sync_api import sync_playwright, expect

url=os.getenv('GAME_URL','http://localhost:8000').rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in [(320,568),(390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True,reduced_motion='reduce')
        p.set_default_timeout(4000)
        p.route('https://fonts.**',lambda route: route.abort())
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        def keys(route):
            for key in route:
                p.keyboard.press({'E':'Enter','B':'Escape'}.get(key,key))
        def choose(verb):
            p.locator('.menu-item').filter(has_text=verb).first.tap()
        p.goto(url+'/docs/floor.html')
        p.wait_for_selector('.here')
        group=p.locator('#start optgroup option')
        assert group.count()>=8
        for key in group.evaluate_all('rows=>rows.map(r=>r.value)'):
            p.select_option('#start',key)
            assert p.url.endswith(key)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.tap('[data-trip=camp]')
        p.tap('#walk')
        p.tap('#walk')
        p.tap('#act')
        p.tap('[data-verb=pour]')
        expect(p.locator('#message')).to_contain_text('brass feet')
        p.tap('summary')
        expect(p.locator('#objects')).to_contain_text('Kettle · pour')
        p.tap('#reset')
        expect(p.locator('#objects')).to_contain_text('Kettle · whistling')
        assert p.evaluate('indexedDB.databases()')==[]
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('EEE')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('EEwEwwawEwwE')
        expect(p.locator('#menu-title')).to_have_text('THE WHISTLING KETTLE')
        keys('BE')
        choose('TAKE IT OFF')
        expect(p.locator('#log')).to_contain_text('brass feet')
        keys('dwE')
        choose('HAVE A SIP')
        expect(p.locator('#log')).to_contain_text('Mushroom broth')
        keys('psEpsE')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('EEasaaassEwwwwEmw')
        expect(p.locator('[data-brace=W]')).to_have_count(1)
        keys('EBE')
        choose('SHIFT THE STONE')
        expect(p.locator('[data-brace=W]')).to_have_count(0)
        keys('awdwwwEwawdwwE')
        expect(p.locator('#menu-title')).to_have_text('ONE LARGE MUSHROOM')
        choose('WIDEN THE GAP')
        expect(p.locator('#map-legend')).to_contain_text('You can follow it')
        keys('dw')
        expect(p.locator('#map-address')).to_contain_text('C2')
        assert not errors,errors
        p.context.close()
    browser.close()
print('Warrens detour, Buttonmoles, Camp, Workshop samples and touch controls passed')
