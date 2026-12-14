"""Read isolated samples and recognize genuine signs with phone controls."""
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
        def keys(*seq):
            for key in seq:
                p.keyboard.press(key)
        p.goto(url+'/docs/swamp.html#forest/hushed/mossy/glade/peculiarities/returning_leaf/look')
        passage=p.locator('#stories article')
        expect(passage).to_contain_text('unbroken green')
        p.tap('[data-part=inside]')
        expect(passage).to_contain_text('Enchanted Copse')
        p.reload()
        expect(passage).to_contain_text('Old Growth')
        for biome in ['plains','forest','swamp']:
            p.tap('[data-biome='+biome+']')
            p.wait_for_function("b=>document.querySelector('[data-biome='+b+']').ariaPressed==='true'",arg=biome)
            expect(p.locator('#level option')).to_have_count(9)
            for i in range(9):
                p.select_option('#level',index=i)
                expect(p.locator('#stories h2')).to_have_text(p.locator('#level option').nth(i).inner_text())
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            for part in ['arrival','look','return','trail']:
                p.tap('[data-part='+part+']')
                assert passage.inner_text().strip()
            expect(passage.locator('div')).to_have_count(3)
        p.select_option('#scene','')
        expect(p.locator('#stories')).to_be_hidden()
        assert p.evaluate('indexedDB.databases().then(d=>d.length)')==0
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('Enter','Enter','Enter')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('Enter','Enter')
        if width==320:
            keys('s','a','s','s','Enter')
            expect(p.locator('#log')).to_contain_text('A fine black line')
            keys('w','w','m','x')
            expect(p.locator('#map-legend')).to_contain_text('Peculiarity recognized · The Procession')
            expect(p.locator('#map-legend')).to_contain_text('north')
            keys('m','x','x')
        else:
            keys('a','w','Enter')
            expect(p.locator('#log')).to_contain_text('SUNLIT ROLLING PRAIRIE')
            keys('x')
            expect(p.locator('#log')).not_to_contain_text('Peculiarity recognized')
            p.tap('[data-action=look]')
            expect(p.locator('#log')).to_contain_text('Peculiarity recognized · The Long Shadow')
            keys('x','x')
        assert p.inner_text('#log').count('Peculiarity recognized')==1
        assert not errors,errors
        p.context.close()
    browser.close()
print('Workshop stories across all biomes, mobile recognition, delayed LOOK and navigation passed')
