"""Climb through touch choices in the Workshop and the real console."""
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
        p.goto(url+'/docs/floor.html#swamp/murky/humid/bayou@5,2/1')
        p.wait_for_selector('.here')
        p.tap('#walk')
        p.tap('#walk')
        p.tap('#act')
        p.tap('[data-verb=cancel]')
        p.tap('#walk')
        expect(p.locator('#message')).to_contain_text('Deep water')
        p.tap('#act')
        p.tap('[data-verb=drain]')
        p.tap('summary')
        expect(p.locator('#objects')).to_contain_text('Pool · Low')
        p.tap('#reset')
        expect(p.locator('#objects')).to_contain_text('Pool · High')
        p.select_option('#start','swamp/murky/humid/bayou@5,2/3')
        expect(p.locator('h1')).to_contain_text('Tier III')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.evaluate('indexedDB.databases()')==[]
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('EEE')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('EwwEwEawE')
        log=p.locator('#log')
        expect(log).to_contain_text('3 north, then 1 east')
        keys('dwwwdwEwwE')
        expect(p.locator('#menu-title')).to_have_text('ROOT SLUICE')
        keys('Bwx')
        expect(log).to_contain_text('Deep water')
        keys('E')
        choose('LIFT THE BOARD')
        keys('awE')
        choose('FLOAT THE BARK CUP')
        expect(log).to_contain_text('noses your thumb')
        keys('swawwEwawwdwE')
        choose('LOWER THE LADDER')
        keys('EE')
        expect(log).to_contain_text('ladder stays put')
        keys('wwEEswwE')
        choose('CLIMB TO TIER II')
        expect(log).to_contain_text('warm mushrooms')
        keys('p') # return to the ladder through a real title reload
        p.wait_for_function("""async()=>{const {openShelf}=await import('./cartridge.js');
          const book=(await openShelf()).rows[0];
          const f=book.current.state.stack.at(-1);
          return f.page===2 && f.changes.ladder && f.x===0;}""")
        p.reload()
        p.wait_for_selector('[data-page=title]')
        keys('EEE')
        expect(log).to_contain_text('Tier II')
        keys('wawwaww')
        keys('Eawdwwdwxx')
        expect(log).to_contain_text('considerable familiarity')
        assert not errors,errors
        p.context.close()
    browser.close()
print('Workshop reset, real merchant, cancel, rescue, ladder, refill, reload and crown passed')
