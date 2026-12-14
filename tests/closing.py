"""v0.5 closing journey. Restart the browser twice in a disposable profile."""
import os
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

url = os.getenv('GAME_URL','http://localhost:8000/')
errors = []

def start():
    global ctx, p
    ctx = pw.chromium.launch_persistent_context(profile, executable_path=os.getenv('CHROMIUM'),
        has_touch=True, is_mobile=True, viewport=dict(width=320,height=568), reduced_motion='reduce')
    ctx.route('https://fonts.**', lambda route: route.abort())
    ctx.on('weberror',lambda e: errors.append(str(e.error)))
    p = ctx.pages[0]
    p.set_default_timeout(5000)
    p.goto(url)
    p.wait_for_selector('[data-page=title]')
    keys('EEE')

def keys(seq):
    for key in seq:
        p.keyboard.press('Enter' if key=='E' else key)

def choose(name):
    p.locator('.menu-item').filter(has_text=name).first.tap()

def saved(mode):
    p.wait_for_function("""async mode=>{
        const {openShelf}=await import('./cartridge.js');
        return (await openShelf()).rows[0]?.current?.state.mode===mode;
    }""",arg=mode)
    return p.evaluate("""async()=>{
        const {openShelf}=await import('./cartridge.js');
        return (await openShelf()).rows[0].current.state;
    }""")

def quick():
    keys('py')
    expect(p.locator('#deck-note')).to_have_text('Quick save complete.')
    p.keyboard.press('Escape')
    return saved('explore')

def home():
    expect(p.locator('#menu-title')).to_have_text('HAVEN AVENUE')

with TemporaryDirectory() as profile, sync_playwright() as pw:
    start()
    home()
    assert not saved('city')['world']['regions']
    keys('EwwEwE')
    expect(p.locator('#log')).to_contain_text('unimpressed')
    keys('mwwwEwwEEwwEwd')
    first = quick()
    assert first['stack'][-1]['page']==2
    keys('psEpsEawwwawE')
    other = quick()
    assert len(other['stack'])==2
    assert other['stack'][-1]['poiId']=='great_cypress'
    assert other['stack'][-1]['siteKey']!=first['stack'][-1]['siteKey']
    assert len(other['stack'][-1]['visited'])==1
    ctx.close()
    start()
    expect(p.locator('#log')).to_contain_text('Tier I')
    assert saved('explore')==other
    keys('psE')
    assert quick()['stack']==other['stack'][:-1]
    keys('p')
    choose('RECALL TO HAVEN')
    home()
    keys('E')
    choose('DEEP FOREST')
    keys('wE')
    expect(p.locator('#log')).to_contain_text('Deep Forest')
    keys('p')
    choose('RECALL TO HAVEN')
    home()
    assert len(saved('city')['world']['regions'])==2
    ctx.close()
    start()
    home()
    keys('E')
    choose('ATLAS')
    choose('PEAT SWAMPS')
    choose('MURKY HUMID BAYOU')
    assert p.inner_text('#menu-list').count('GREAT CYPRESS')==2
    choose('ATTUNE')
    expect(p.locator('.cross.selected')).to_have_text('Cross again',ignore_case=True)
    keys('E')
    expect(p.locator('#log')).to_contain_text('makes room')
    keys('wwwEwwwwE')
    again=quick()
    for a,b in zip(other['stack'][:1]+first['stack'][1:],again['stack'],strict=True):
        for field in ('key','grid','visited','changes'):
            assert a[field]==b[field],field
    assert not errors,errors
    ctx.close()
    print('Two trees, two process restarts, parent facing, Forest detour and Atlas redial passed')
