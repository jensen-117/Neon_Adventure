"""Exercise real device settings, trail and preview in separate phone profiles."""
import os
from playwright.sync_api import sync_playwright, expect

url=os.getenv('GAME_URL','http://127.0.0.1:8000').rstrip('/')+'/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in [(320,568),(390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True,reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(5000)
        p.route('https://fonts.**',lambda route: route.abort())
        def keys(route):
            for key in route:
                p.keyboard.press({'E':'Enter','B':'Escape'}.get(key,key))
        def tap(name):
            p.locator('.menu-item').filter(has_text=name).first.tap()
        def title():
            p.wait_for_selector('[data-page=title]')
        chart=p.locator('#local-chart')
        arrow=p.locator('#chart-pointer')
        p.goto(url)
        title()
        expect(chart).to_be_hidden()
        # A device configured before the compass update inherits both defaults.
        p.evaluate("""localStorage.setItem('neon-options',JSON.stringify({instant:true,reduced:false}))""")
        p.reload()
        title()
        keys('EEE')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('EwwEwE')
        expect(chart).to_have_attribute('data-size','5')
        expect(chart).to_have_attribute('data-orientation','forward')
        shell=[p.locator(s).bounding_box() for s in ['.vista-panel','.compass-panel','.controls']]
        keys('mwwwEww')
        expect(chart).to_have_attribute('data-size','3')
        expect(p.locator('#map-grid .map-cell')).to_have_count(25)
        keys('w')
        expect(p.locator('#compass-impact')).to_be_hidden()
        keys('dmp')
        tap('OPTIONS')
        tap('COMPASS ORIENTATION')
        expect(chart).to_have_attribute('data-orientation','north')
        expect(arrow).to_have_attribute('transform','rotate(90 60 60)')
        tap('LOCAL CHART')
        expect(chart).to_be_hidden()
        expect(p.locator('.compass-hub')).to_be_visible()
        assert p.evaluate("JSON.parse(localStorage.getItem('neon-options')).instant")
        keys('BBpy')
        expect(p.locator('#deck-note')).to_contain_text('Quick save complete')
        p.reload()
        title()
        tap('OPTIONS')
        expect(p.locator('#menu-list')).to_contain_text('North up',ignore_case=True)
        expect(p.locator('#menu-list')).to_contain_text('Classic compass',ignore_case=True)
        tap('LOCAL CHART')
        keys('BwwwwEEE')
        expect(chart).to_have_attribute('data-size','3')
        expect(chart).to_have_attribute('data-orientation','north')
        assert shell==[p.locator(s).bounding_box() for s in ['.vista-panel','.compass-panel','.controls']]
        keys('p')
        tap('RECALL TO HAVEN')
        expect(chart).to_be_hidden()
        expect(p.locator('#local-chart [data-cell]')).to_have_count(0)
        prefs=p.evaluate("localStorage.getItem('neon-options')")
        p.emulate_media(reduced_motion='no-preference')
        p.goto(url+'?preview=compass')
        expect(chart).to_have_attribute('data-orientation','forward')
        keys('p')
        tap('KEEP NORTH UP')
        p.evaluate('''() => {
            const arrow=document.querySelector('#chart-pointer'), impact=document.querySelector('#compass-impact');
            window.signals=[];
            new MutationObserver(()=>{
                if(arrow.classList.contains('stepping')) signals.push('step');
                if(getComputedStyle(impact).display!=='none') signals.push(impact.getAttribute('transform'));
            }).observe(arrow.parentNode,{subtree:true,attributes:true});
        }''')
        keys('Ewwaw')
        assert 'step' in p.evaluate('signals')
        assert 'rotate(-90 60 60)' in p.evaluate('signals'),p.evaluate('signals')
        expect(p.locator('#compass-impact')).to_have_css('display','none')
        assert p.evaluate("localStorage.getItem('neon-options')")==prefs
        assert not errors,errors
        p.context.close()
    browser.close()
print('Compass zoom, device preferences, classic dial, restore, feedback and preview isolation passed')
