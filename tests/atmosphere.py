"""Compare the actual game and the isolated biome study on a small phone."""
import os
from playwright.sync_api import sync_playwright

url = os.environ.get("GAME_URL","http://localhost:8000").rstrip("/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page(has_touch=True, is_mobile=True, reduced_motion="reduce",
                         viewport=dict(width=320,height=568))
    errors = []
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.route("https://fonts.**",lambda route: route.abort())
    p.set_default_timeout(4000)
    def frame(selector):
        return p.eval_on_selector(selector,"c => c.toDataURL()")
    p.goto(url+"/docs/swamp.html")
    p.wait_for_selector("[aria-pressed=true]")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert p.locator("section button").count()==9
    murky=frame("#vista")
    defaults={}
    arrivals={}
    for biome,name in [("plains","Golden Rolling Prairie"),("forest","Verdant Canopied Woods"),("swamp","Murky Humid Bayou")]:
        p.tap(f"[data-biome={biome}]")
        p.wait_for_function("title=>document.querySelector('h1').textContent===title",arg=name)
        defaults[biome]=frame("#vista")
        p.select_option("#scene","narration")
        arrivals[biome]=p.inner_text("#passage")
        assert "return rune" in arrivals[biome]
        assert frame("#vista")==defaults[biome]
        p.select_option("#scene","")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert p.evaluate("Array.from(document.querySelectorAll('section button')).every(b=>b.scrollWidth<=b.clientWidth)")
        assert p.evaluate("new Set(Array.from(document.querySelectorAll('section canvas'),c=>c.toDataURL())).size===9")
        for ring in ("Terrain","Geography","Character"):
            p.get_by_text(ring,exact=True).tap()
            count=8 if biome!="forest" and ring=="Geography" else 9
            assert p.evaluate("new Set(Array.from(document.querySelectorAll('section canvas'),c=>c.toDataURL())).size")==count
            assert p.evaluate("Array.from(document.querySelectorAll('section button')).every(b=>b.scrollWidth<=b.clientWidth)")
    assert frame("#vista")==murky
    p.tap("#turn")
    p.select_option("#scene","narration")
    assert frame("#vista")==murky
    p.select_option("#level",index=2)
    assert "smaller frog" in p.inner_text("#passage")
    assert p.url.endswith("/bayou/narration/3")
    p.reload()
    p.wait_for_selector("#passage")
    assert "smaller frog" in p.inner_text("#passage")
    p.get_by_text("Geography",exact=True).tap()
    p.get_by_text("Slough",exact=True).tap()
    assert "crooked channel" in p.inner_text("#passage")
    p.select_option("#scene","")
    p.goto(url+"/docs/swamp.html#swamp")
    p.wait_for_function("()=>document.querySelector('h1').textContent==='Murky Humid Bayou'")
    p.get_by_text("Eerie", exact=True).tap()
    eerie=frame("#vista")
    assert murky!=eerie
    p.wait_for_timeout(500)
    assert frame("#vista")==eerie
    p.tap("#rings button:nth-child(2)")
    p.get_by_text("Tangled", exact=True).tap()
    p.get_by_text("Geography", exact=True).tap()
    assert p.locator("section button").count()==8
    assert p.evaluate("new Set(Array.from(document.querySelectorAll('section canvas'),c=>c.toDataURL())).size===8")
    p.get_by_text("Slough", exact=True).tap()
    assert p.inner_text("h1")=="Eerie Tangled Slough"
    assert p.url.endswith("#swamp/eerie/tangled/slough")
    base=frame("#vista")
    p.tap("#step")
    assert p.inner_text("#reset")=="F5 ↺"
    assert base!=frame("#vista")
    p.tap("#reset")
    assert base==frame("#vista")
    for _ in range(5):
        p.tap("#step")
    assert p.is_disabled("#step")
    p.reload()
    p.wait_for_selector("section button")
    assert p.inner_text("h1")=="Eerie Tangled Slough" and frame("#vista")==base
    p.goto(url+"/docs/swamp.html#swamp/eerie/humid/bayou")
    p.wait_for_function("s=>document.querySelector('#vista').toDataURL()===s",arg=eerie)
    p.tap("#motion")
    p.wait_for_function("s=>document.querySelector('#vista').toDataURL()!==s",arg=eerie)
    p.tap("#motion")
    still=frame("#vista")
    for _ in range(4):
        p.tap("#turn")
    assert still==frame("#vista")
    assert p.evaluate("indexedDB.databases().then(d=>d.length)") == 0
    p.goto(url)
    p.wait_for_selector("[data-page=title]")
    def keys(*seq):
        for key in seq:
            p.keyboard.press(key)
    keys("Enter","Enter","Enter")
    p.wait_for_function("document.querySelector('#menu-title').textContent==='HAVEN AVENUE'")
    keys("Enter")
    for biome in ("plains","forest"):
        keys("Enter","w","Enter")
        assert frame("#viewport-canvas")==defaults[biome],biome
        assert arrivals[biome] in p.inner_text("#log .log-entry--biome")
        keys("p","s","Enter","Enter","s")
    keys("Enter","a","w","Enter")
    assert frame("#viewport-canvas")==eerie
    keys("p")
    p.locator(".menu-item").filter(has_text="ATLAS").first.tap()
    keys("Enter","Enter","Enter")
    assert p.is_visible(".inspection-cursor")
    assert frame("#viewport-canvas")==eerie
    p.emulate_media(reduced_motion="no-preference")
    p.wait_for_function("s=>document.querySelector('#viewport-canvas').toDataURL()!==s",arg=eerie)
    p.emulate_media(reduced_motion="reduce")
    still=frame("#viewport-canvas")
    p.wait_for_timeout(550)
    assert frame("#viewport-canvas")==still
    assert not errors,errors
    browser.close()
print("Three-biome comparison, live crossing, Atlas and reduced motion passed")
