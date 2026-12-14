"""Visual comparisons, first identification and portable field records."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect

url=os.getenv('GAME_URL','http://localhost:8000').rstrip('/')
expect.set_options(timeout=4000)
with TemporaryDirectory() as folder,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    errors=[]
    def fresh():
        page=browser.new_page(viewport=dict(width=320,height=568),has_touch=True,is_mobile=True,
                              reduced_motion='reduce',accept_downloads=True)
        page.route('https://fonts.**',lambda route:route.abort())
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(4500)
        return page
    def keys(*seq):
        for k in seq: p.keyboard.press(k)
    def choose(label):
        p.locator('.menu-item').filter(has_text=label).first.tap()
    def vista(selector='#vista'):
        return p.eval_on_selector(selector,'c=>c.toDataURL()')
    def journal():
        keys('p')
        choose('ATLAS')
        expect(p.locator('#menu-title')).to_contain_text('ATLAS')
    p=fresh()
    for address,ids in [('swamp/murky/humid/bayou',['wandering_lights','upstream']),
                        ('forest/hushed/mossy/glade',['returning_leaf','hanging_rain']),
                        ('plains/golden/parched/prairie',['second_sun','procession'])]:
        for id in ids:
            p.goto(url+'/docs/swamp.html#'+address+'/peculiarities/'+id+'/look')
            expect(p.locator('#level')).to_have_value(id)
            p.wait_for_selector('#show-sign')
            on=vista()
            p.tap('#show-sign')
            assert vista()!=on
            p.tap('#show-sign')
            assert vista()==on
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert p.evaluate('indexedDB.databases().then(d=>d.length)')==0
    p.goto(url)
    p.wait_for_selector('[data-page=title]')
    keys('Enter','Enter','Enter')
    expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')
    keys('Enter','Enter','s','a','s','s','Enter')
    expect(p.locator('#log')).to_contain_text('A fine black line')
    assert vista('#viewport-canvas')==on
    journal()
    expect(p.locator('#menu-list')).not_to_contain_text('PECULIARITIES')
    keys('Escape')
    choose('SAVE ADVENTURE')
    expect(p.locator('#deck-note')).to_contain_text('Adventure saved')
    keys('Escape','x')
    expect(p.locator('#log')).to_contain_text('Peculiarity recognized')
    journal()
    choose('PECULIARITIES')
    choose('THE PROCESSION')
    expect(p.locator('#menu-list')).to_contain_text('beetles are still arriving')
    choose('GOLDEN PARCHED PRAIRIE')
    choose('RENAME REGION')
    p.fill('.journal-input','Beetle Boulevard')
    keys('Enter','Escape')
    expect(p.locator('#menu-list')).to_contain_text('BEETLE BOULEVARD')
    keys('p')
    with p.expect_download() as download:
        choose('EXPORT ADVENTURE')
    path=Path(folder)/download.value.suggested_filename
    download.value.save_as(path)
    choose('LOAD ADVENTURE')
    choose('MANUAL SAVE')
    choose('LOAD SAVE')
    expect(p.locator("#log")).to_be_visible()
    journal()
    expect(p.locator('#menu-list')).not_to_contain_text('PECULIARITIES')
    p.context.close()
    p=fresh()
    p.goto(url)
    p.wait_for_selector('[data-page=title]')
    with p.expect_file_chooser() as select:
        choose('IMPORT ADVENTURE')
    select.value.set_files(path)
    choose('CHOOSE SLOT')
    keys('Enter')
    expect(p.locator('#log')).to_contain_text('BEETLE BOULEVARD')
    keys('x','x')
    expect(p.locator('#log')).not_to_contain_text('Peculiarity recognized')
    journal()
    choose('PECULIARITIES')
    choose('THE PROCESSION')
    choose('BEETLE BOULEVARD')
    expect(p.locator('#menu-list')).to_contain_text('THE PROCESSION')
    assert not errors,errors
    browser.close()
print('Six Workshop effects, live art, Atlas nicknames, rewind and cross-device sightings passed')
