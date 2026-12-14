"""Landscape Workshop landmark previews are isolated from adventure state."""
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
        def image(selector='#vista'):
            return p.eval_on_selector(selector,'c=>c.toDataURL()')
        def keys(*seq):
            for key in seq:
                p.keyboard.press(key)
        p.goto(url+'/docs/swamp.html#plains')
        p.wait_for_selector('section button')
        for site,labels in [('wild_camp',['Entrance','Clearing']),('warrens',['Entrance','Depth I','Depth II'])]:
            p.select_option('#scene',site)
            assert p.locator('#level option').all_text_contents()==labels
            entrance=image()
            p.select_option('#level',index=len(labels)-1)
            assert image()!=entrance
            if site=='warrens':
                plains=image()
                p.tap('[data-biome=forest]')
                p.wait_for_function("()=>location.hash.startsWith('#forest/') && document.querySelector('#scene').options.length===9")
                assert p.input_value('#scene')==site and p.input_value('#level')=='Depth II'
                assert image()!=plains
                p.reload()
                p.wait_for_selector('section button')
                assert p.input_value('#level')=='Depth II'
                scenes=set()
                for site in ['old_growth','enchanted_copse']:
                    p.select_option('#scene',site)
                    assert p.input_value('#level')=='Entrance'
                    p.get_by_text('Variations',exact=True).tap()
                    for i in range(3):
                        p.select_option('#level',index=i)
                        scenes.add(image())
                        assert p.evaluate("new Set(Array.from(document.querySelectorAll('section canvas'),c=>c.toDataURL())).size===6")
                    assert p.url.endswith(f'/{site}/1/2')
                    frame=image()
                    p.reload()
                    p.wait_for_selector('section button')
                    assert image()==frame
                    if site=='old_growth':
                        p.get_by_text('Variations',exact=True).tap()
                        expect(p.locator('p')).to_contain_text('Blue flame')
                        p.get_by_text('No. 6',exact=True).tap()
                        assert p.url.endswith('/old_growth/6/2')
                        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                        blue=image()
                        assert blue!=frame
                        p.reload()
                        p.wait_for_selector('section button')
                        assert image()==blue
                        p.get_by_text('Variations',exact=True).tap()
                        p.get_by_text('No. 1',exact=True).tap()
                assert len(scenes)==6
                p.tap('[data-biome=swamp]')
                p.wait_for_function("()=>document.querySelector('#scene').value===''")
                assert p.locator('#level').is_hidden()
        p.select_option('#scene','merchant_train')
        assert p.locator('#level').is_hidden()
        wagons=set()
        for biome in ['plains','forest','swamp']:
            p.tap('[data-biome='+biome+']')
            p.wait_for_function("id=>document.querySelector('[data-biome='+id+']').getAttribute('aria-pressed')==='true'",arg=biome)
            assert p.input_value('#scene')=='merchant_train'
            assert p.locator('#scene option').count()=={'swamp':9,'forest':9,'plains':8}[biome]
            wagons.add(image())
        assert len(wagons)==3
        for site,depth in [('blight_mire',2),('wisp_fen',3)]:
            p.select_option('#scene',site)
            assert p.locator('#level option').all_text_contents()==['Entrance','Depth I','Depth II','Depth III'][:depth+1]
            assert p.input_value('#level')=='Entrance'
            p.get_by_text('Variations',exact=True).tap()
            shots=[]
            for i in range(depth+1):
                p.select_option('#level',index=i)
                shots.append(image())
                assert p.evaluate("new Set(Array.from(document.querySelectorAll('section canvas'),c=>c.toDataURL())).size===6")
            assert len(set(shots))==depth+1
            assert p.url.endswith(f'/{site}/1/{depth}'),p.url
            p.reload()
            p.wait_for_selector('section button')
            assert image()==shots[-1]
        p.select_option('#scene','great_cypress')
        p.get_by_text('Variations',exact=True).tap()
        expect(p.locator('section button')).to_have_count(6)
        p.get_by_text('No. 2',exact=True).tap()
        levels=[]
        for i in range(4):
            p.select_option('#level',index=i)
            levels.append(image())
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert p.evaluate("new Set(Array.from(document.querySelectorAll('section canvas'),c=>c.toDataURL())).size===6")
        assert len(set(levels))==4
        assert p.url.endswith('/great_cypress/2/3'),p.url
        p.reload()
        p.wait_for_selector('section button')
        assert image()==levels[3]
        p.tap('#sample')
        assert image()!=levels[3]
        p.get_by_text('Terrain',exact=True).tap()
        p.get_by_text('Mossy',exact=True).tap()
        assert p.url.endswith('swamp/murky/mossy/bayou/great_cypress/3/3')
        p.tap('[data-biome=forest]')
        p.wait_for_function("()=>document.querySelector('#scene').value===''")
        assert p.evaluate('indexedDB.databases().then(d=>d.length)')==0
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('Enter','Enter','Enter')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('Enter','w','w','Enter','w','Enter','w','w','w')
        for i,route in enumerate([[],['Enter'],['w']*2+['Enter']*2+['w']*2+['Enter'],['w']*3+['Enter']]):
            keys(*route)
            assert image('#viewport-canvas')==levels[i],i
        keys('p')
        p.locator('.menu-item').filter(has_text='SAVE ADVENTURE').first.tap()
        expect(p.locator('#deck-note')).to_contain_text('Adventure saved')
        p.reload()
        p.wait_for_selector('[data-page=title]')
        keys('Enter','Enter','Enter')
        expect(p.locator('#log')).to_contain_text('Tier III')
        assert image('#viewport-canvas')==levels[3]
        assert not errors,errors
        p.context.close()
    browser.close()
print('Workshop controls, biome filtering, isolated samples and live F3 climb through reload passed')
