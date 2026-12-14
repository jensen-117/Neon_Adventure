"""Disposable Workshop, two real bearings and the same brace in the game."""
import os
from playwright.sync_api import sync_playwright, expect

url=os.getenv('GAME_URL','http://localhost:8000').rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in [(320,568),(390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,reduced_motion='reduce')
        p.route('https://fonts.**',lambda route: route.abort())
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        def tap(*ids):
            for key in ids:
                p.tap('#'+key)
        def keys(*seq):
            for key in seq:
                p.keyboard.press(key)
        p.goto(url+'/docs/floor.html')
        expect(p.locator('#percent')).to_have_text('7% charted')
        assert p.evaluate('document.documentElement.scrollWidth')<=width
        tap('walk','walk')
        expect(p.locator('#message')).to_contain_text('clay')
        tap('left','look')
        expect(p.locator('#message')).to_contain_text('timber brace')
        tap('walk','reveal')
        expect(p.locator('#numbers')).to_have_text('14 reachable / 14')
        expect(p.locator('#percent')).to_have_text('14% charted')
        tap('reset','left','walk','right','walk','walk','walk','walk','act')
        expect(p.locator('h1')).to_contain_text('Depth II')
        p.tap('[data-trip=bayou]')
        tap('look')
        expect(p.locator('#message')).to_contain_text('Water runs through hollow wood to the north')
        tap('left','look')
        expect(p.locator('#message')).to_contain_text('wheel to the west')
        assert p.evaluate('indexedDB.databases()')==[]
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('Enter','Enter','Enter')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('Enter','Enter','a','s','a','a','a','s','s','Enter')
        expect(p.locator('#log')).to_contain_text('Sunlit Grassy Prairie',ignore_case=True)
        keys('w','w','w','w','Enter','w','a','x')
        expect(p.locator('#log')).to_contain_text('timber brace')
        keys('m')
        expect(p.locator('#map-grid [data-brace=W]')).to_have_count(1)
        assert p.locator('#map-grid .map-cell--clay').count()>0
        assert not errors,errors
        p.context.close()
    browser.close()
print('Floor walker, stairs, isolation, directional LOOK and in-game survey passed')
