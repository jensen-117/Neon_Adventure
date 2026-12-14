"""Walk both Swamp routes on a narrow phone and a tall one."""
import os
from playwright.sync_api import sync_playwright, expect

url=os.getenv('GAME_URL','http://localhost:8000').rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in [(320,568),(390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True,reduced_motion='reduce')
        p.set_default_timeout(4500)
        p.route('https://fonts.**',lambda route: route.abort())
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        def keys(route):
            for key in route:
                p.keyboard.press({'E':'Enter','B':'Escape'}.get(key,key))
        def choose(verb):
            p.locator('.menu-item').filter(has_text=verb).first.tap()
        def picture():
            return p.eval_on_selector('#viewport-canvas','c=>c.toDataURL()')
        p.goto(url+'/docs/floor.html#swamp/murky/humid/marsh@7,2/1')
        p.wait_for_selector('.here')
        p.tap('summary')
        for control in ['walk','walk','walk']:
            p.tap('#'+control)
        expect(p.locator('#message')).to_contain_text('vent')
        p.tap('#left')
        p.tap('#walk')
        p.tap('#act')
        p.tap('[data-verb=cancel]')
        expect(p.locator('#objects')).to_contain_text('Steam · ridge')
        p.tap('#act')
        p.tap('[data-verb=bone]')
        expect(p.locator('#objects')).to_contain_text('Steam · bone')
        for control in ['back','walk','left','walk','walk','act','walk','walk']:
            p.tap('#'+control)
        expect(p.locator('#message')).to_contain_text('whistles back')
        p.tap('#act')
        p.tap('[data-verb=hand]')
        expect(p.locator('#objects')).to_contain_text('greeted')
        p.tap('#reset')
        expect(p.locator('#objects')).to_contain_text('Steam · ridge')
        p.select_option('#start','swamp/murky/humid/bog@0,2/1')
        p.select_option('#start','swamp/murky/humid/bog@0,2/3')
        assert p.locator('#objects').inner_text().count('firm')==2
        assert p.evaluate('indexedDB.databases()')==[]
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('EEE')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('EwwEwEswwwEwwx')
        log=p.locator('#log')
        expect(log).to_contain_text('east light')
        keys('w')
        expect(log).to_contain_text('No footing')
        keys('E')
        choose('TEST WEST')
        expect(log).to_contain_text('sock')
        keys('py')
        expect(p.locator('#deck-note')).to_contain_text('Quick save complete')
        p.reload()
        p.wait_for_selector('[data-page=title]')
        keys('EEE')
        expect(log).to_contain_text('One wet boot')
        keys('E')
        choose('TEST EAST')
        expect(log).to_contain_text('tips level')
        keys('wwEwwwwEww')
        expect(log).to_contain_text('lend a finger')
        before=picture()
        keys('E')
        choose('BRIDGE THE GAP')
        assert before!=picture()
        keys('wwx')
        expect(log).to_contain_text('passenger rises')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        p.context.close()
    browser.close()
print('Steam, emberback, isolated deep jumps, wet boot reload, safe crossing and lantern ferry passed')
