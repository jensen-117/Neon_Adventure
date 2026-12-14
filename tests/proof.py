"""F5: rapid input, long names and returning from a scrollable LOOK."""
from playwright.sync_api import sync_playwright, expect
from console import SIZES, URL, layout
import os

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in SIZES:
        p=browser.new_page(is_mobile=True,has_touch=True,reduced_motion='reduce',
                           viewport=dict(width=width,height=height))
        p.set_default_timeout(5000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('https://fonts.**',lambda r:r.abort())
        p.goto(URL)
        p.wait_for_selector('[data-page=title]')
        p.evaluate("""async()=>{
          const {openShelf,begin,snapshot}=await import('./cartridge.js');
          const {createInitialState,deployToBiome,moveForward,returnToCity}=await import('./engine.js');
          const {defaults,parseAddress}=await import('./addresses.js');
          const {annotate}=await import('./journal.js');
          const key=defaults.swamp;
          let state=deployToBiome(createInitialState(),parseAddress(key)).state;
          state=annotate(state,key,'nickname','W'.repeat(24));
          for(let i=0;i<3;i++) state=moveForward(state).state;
          state=annotate(state,key+'@5,2','nickname','ß'.repeat(24));
          state=deployToBiome(returnToCity(state),parseAddress(key)).state;
          const shelf=await openShelf();
          await shelf.write(0,begin('Fern',snapshot(state,defaults)));
        }""")
        p.reload()
        p.wait_for_selector('[data-page=title]')
        def keys(seq):
            for key in seq:
                p.keyboard.press('Enter' if key=='E' else key)
        keys('EEE')
        log=p.locator('#log')
        expect(log).to_contain_text('Facing North')
        def check_log():
            layout(p,'log')
            assert p.evaluate("""()=>{
                const s=document.querySelector('#stage');
                return s.scrollWidth<=s.clientWidth+1 &&
                  s.scrollHeight-s.scrollTop-s.clientHeight<2 &&
                  document.documentElement.scrollWidth<=innerWidth;
            }"""),width
        check_log()
        p.emulate_media(reduced_motion='no-preference')
        keys('wwwEwwEEwwEwxm')
        layout(p,'map')
        board=p.locator('#map-grid').bounding_box()
        keys('xxx')
        assert board==p.locator('#map-grid').bounding_box()
        keys('m')
        expect(log).to_contain_text('Press ACT to venture inside.')
        expect(log).to_contain_text('Press ACT to continue.')
        expect(log).to_contain_text('TIER II')
        expect(log).to_contain_text('S'*48)
        expect(p.locator('.fx-typewriter')).to_have_count(0)
        check_log()
        p.emulate_media(reduced_motion='reduce')
        keys('psEpsE')
        expect(log).to_contain_text('W'*24)
        check_log()
        assert not errors,errors
        p.close()
    browser.close()
    print('Five phone sizes, long nickname, rapid input, LOOK and map return passed')
