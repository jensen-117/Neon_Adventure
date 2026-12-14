"""Mobile walking feedback, priority cues and isolated practice walks."""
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
        p.goto(url+'/docs/swamp.html#swamp/murky/humid/bayou/walk/surface/0/1/new')
        rows=p.locator('#walk li')
        expect(rows).to_have_count(12)
        walk=rows.all_text_contents()
        assert walk[0]=='·' and walk.count('·')==5
        p.tap('#familiar')
        assert rows.all_text_contents().count('·')>5
        p.tap('#another')
        p.select_option('#level','great_cypress/2')
        assert p.url.endswith('/great_cypress/2/2/familiar')
        familiar=rows.all_text_contents()
        p.reload()
        expect(rows).to_have_count(12)
        assert rows.all_text_contents()==familiar
        for biome in ['plains','forest','swamp']:
            p.tap('[data-biome='+biome+']')
            p.select_option('#scene','walk')
            for i in range(p.locator('#level option').count()):
                p.select_option('#level',index=i)
                expect(rows).to_have_count(12)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.evaluate('indexedDB.databases().then(d=>d.length)')==0
        p.goto(url)
        p.wait_for_selector('[data-page=title]')
        keys('Enter','Enter','Enter')
        expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
        keys('Enter','w','w','Enter','w','Enter')
        log=p.locator('#log .log-entry')
        start=log.all_text_contents()
        p.evaluate("""()=>{
            window.beats=window.bobs=0;
            const hub=document.querySelector('#chart-pointer');
            new MutationObserver(()=>{if(hub.classList.contains('stepping')) beats++})
                .observe(hub,{attributes:true,attributeFilter:['class']});
            const canvas=document.querySelector('#viewport-canvas'), animate=canvas.animate;
            canvas.animate=function(...args){bobs++;return animate.apply(this,args)};
        }""")
        keys('w')
        assert log.all_text_contents()==start
        assert p.evaluate('[beats,bobs]')==[0,0]
        keys('x')
        assert log.all_text_contents()!=start
        keys('w')
        # A real approach can replace the ordinary Workshop line.
        expect(log.last).to_contain_text('Water rushes inside something wooden')
        keys('w')
        expect(p.locator('#log')).to_contain_text('ACT to venture inside')
        expect(log.last).to_contain_text('New landmark recorded')
        keys('w','w','w')
        expect(log.last).to_contain_text('BOUNDARY')
        assert p.evaluate('beats')==0
        p.emulate_media(reduced_motion='no-preference')
        keys('s','w')
        p.wait_for_function('bobs===1 && beats===1')
        assert not errors,errors
        p.context.close()
    browser.close()
print('Practice walks, quiet movement, LOOK, discovery, boundary and motion settings passed')
