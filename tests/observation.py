"""Three views on the phone, from Workshop to live expedition."""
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
        workshop=url+'/docs/swamp.html#'
        p.goto(workshop+'forest/hushed/mossy/glade/old_growth/6/0/look/2')
        detail=p.locator('#detail')
        expect(detail).to_contain_text('blue flame')
        p.tap('#look')
        expect(detail).to_contain_text('shorter')
        p.reload()
        expect(detail).to_contain_text('shorter')
        p.select_option('#level',index=1)
        expect(detail).to_contain_text('thread')
        p.tap('#look')
        expect(detail).to_contain_text('blue flame')
        p.tap('#sample')
        p.tap('#look')
        expect(detail).to_contain_text('fungus')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.goto(workshop+'swamp/murky/humid/bayou/look/1')
        expect(p.locator('#scene')).to_have_value('')
        samples=[detail.inner_text()]
        for i in range(2):
            p.tap('#look')
            samples.append(detail.inner_text())
        assert 'frog' in samples[1] and 'squeak' in samples[2]
        p.tap('#step')
        expect(p.locator('#reading')).to_contain_text('1 / 3')
        p.tap('#turn')
        east=detail.inner_text()
        assert east not in samples
        p.reload()
        expect(detail).to_have_text(east)
        p.tap('#close-look')
        expect(detail).to_be_hidden()
        assert p.evaluate('indexedDB.databases().then(d=>d.length)')==0
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('Enter','Enter','Enter')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('Enter','w','w','Enter','w','Enter')
        log=p.locator('#log .log-entry').last
        for sample in samples+[samples[0]]:
            p.tap('[data-action=look]')
            expect(log).to_contain_text(sample)
            expect(log).to_contain_text('Clear ground stretches north')
        keys('a','d','x')
        expect(log).to_contain_text(samples[0])
        keys('w','d','x')
        expect(log).to_contain_text(east)
        keys('a','w','m')
        status=p.inner_text('#map-status')
        for i in range(3):
            keys('x')
            assert p.inner_text('#map-legend').startswith('Just north, you catch sight of Great Cypress.')
            assert p.inner_text('#map-status')==status
        keys('m','w','x')
        expect(log).to_contain_text('hooks sharply')
        keys('x','Enter','x')
        expect(log).to_contain_text('Still water')
        assert not errors,errors
        p.context.close()
    browser.close()
print('Phone LOOK cycles, Workshop links, heading resets and map cues passed')
