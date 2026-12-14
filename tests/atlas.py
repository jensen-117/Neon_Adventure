"""W5.0–2: walk, inspect, reopen, attune and rewind with ordinary controls."""
import os
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("GAME_URL","http://localhost:8000/")
expect.set_options(timeout=3000)


def trip(p):
    def keys(*seq):
        for key in seq:
            p.keyboard.press(key)

    def choose(label):
        p.locator(".menu-item").filter(has_text=label).first.tap()

    def journal():
        keys("p")
        choose("ATLAS")
        expect(p.locator("#menu-title")).to_contain_text("ATLAS")

    def city():
        expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")

    def trail():
        return p.inner_text("#map-grid"),p.inner_text("#map-legend"),p.inner_text("#map-address")

    p.goto(URL)
    p.wait_for_selector("[data-page=title]")
    keys("Enter","Enter","Enter")
    city()
    journal()
    keys("Enter")
    expect(p.locator("#menu-note")).to_contain_text("Cross the Gate")
    keys("Escape","Escape")
    choose("SAVE ADVENTURE")
    expect(p.locator("#deck-note")).to_have_text("Adventure saved.")
    keys("Escape","Enter")
    choose("PEAT SWAMPS")
    keys("w")
    aligned=p.eval_on_selector("#viewport-canvas","c=>c.toDataURL()")
    p.locator(".cross").tap()
    expect(p.locator("#log")).to_contain_text("New region discovered")
    keys("m","w","w","w")
    assert "F3" in trail()[2] and "New landmark" in trail()[1]
    keys("Enter","w","w","Enter","Enter","w","w","Enter","w","d")
    saved = trail()
    journal()
    choose("RECENT VISITS")
    choose("MURKY HUMID BAYOU")
    rows = p.locator("#menu-list")
    assert rows.inner_text().count("GREAT CYPRESS") == 1
    assert "ATTUNE" not in rows.inner_text() and "F3" in rows.inner_text()
    choose("GREAT CYPRESS")
    assert "TIER II" in rows.inner_text() and "TIER III" not in rows.inner_text()
    assert "15%" in rows.inner_text()
    keys("p","Escape")
    assert trail() == saved
    keys("p")
    choose("RECALL TO HAVEN")
    city()
    # Returning to title waits for the asynchronous recall write before reload.
    keys("p")
    choose("RETURN TO TITLE")
    p.wait_for_selector("[data-page=title]")
    p.reload()
    p.wait_for_selector("[data-page=title]")
    choose("CONTINUE")
    keys("Enter","Enter")
    city()
    keys("Enter")
    choose("SUNLIT PLAINS")
    keys("d")
    previous = p.inner_text(".dial h2")
    keys("p","Enter","Enter","Escape","Escape","Escape")
    assert p.inner_text(".dial h2") == previous
    keys("Escape")
    choose("ATLAS")
    choose("STATISTICS")
    assert "0.05%" in rows.inner_text()
    keys("Escape")
    choose("PEAT SWAMPS")
    choose("MURKY HUMID BAYOU")
    choose("ATTUNE")
    expect(p.locator(".cross.selected")).to_have_text("Cross again",ignore_case=True)
    assert p.inner_text(".dial h2") == "MURKY HUMID BAYOU"
    if p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"):
        assert p.eval_on_selector("#viewport-canvas","c=>c.toDataURL()")==aligned
    keys("Enter","m")
    assert "New region discovered" not in p.text_content("#log")
    keys("w","w","w")
    assert "New landmark" not in trail()[1]
    keys("Enter","w","w","w","w","Enter")
    assert p.inner_text("#map-status") == "15% CHARTED"
    keys("p")
    choose("LOAD ADVENTURE")
    choose("MANUAL SAVE")
    choose("LOAD SAVE")
    city()
    journal()
    assert "0.00%" in p.inner_text("#menu-note")
    keys("Enter")
    assert "MURKY" not in rows.inner_text()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for w,h in [(320,568),(390,844)]:
        p = browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=w,height=h),
                             reduced_motion="reduce" if w == 320 else "no-preference")
        p.set_default_timeout(3000)
        p.route("https://fonts.**",lambda r:r.abort())
        errors = []
        p.on("pageerror",lambda e:errors.append(str(e)))
        trip(p)
        assert not errors, errors
        p.context.close()
    browser.close()
    print("Atlas, hidden discoveries, dial cancellation, reentry and rewind passed")
