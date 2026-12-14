"""Rune Gate playtest. Serve the repo and use the same environment as navigation.py."""
import os
from playwright.sync_api import sync_playwright


def exercise(page):
    page.goto(os.getenv("GAME_URL", "http://localhost:8000"))
    page.wait_for_selector("[data-page=title]")
    for _ in range(3):
        page.keyboard.press("Enter")
    page.wait_for_function("document.querySelector('#menu-title').textContent === 'HAVEN AVENUE'")
    page.evaluate("document.fonts.ready")

    def keys(*seq):
        for key in seq:
            page.keyboard.press(key)

    def name():
        return page.text_content(".dial h2")

    def canvas():
        return page.eval_on_selector("#viewport-canvas","c=>c.toDataURL()")

    still=page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    keys("Enter")
    dormant=canvas()
    keys("Enter")
    if still:
        tuning=canvas()
        keys("w")
        aligned=canvas()
        assert len({dormant,tuning,aligned})==3
        keys("s")
        assert canvas()==tuning
        keys("d")
        assert canvas()!=tuning
        keys("a","Enter","s","Escape")
        assert canvas()==tuning
        workshop=page.context.new_page()
        workshop.goto(os.getenv("GAME_URL","http://localhost:8000").rstrip("/")+
                      "/docs/swamp.html#plains/golden/rolling/prairie/rune_gate/1/2")
        workshop.wait_for_selector("section button")
        def preview():
            return workshop.eval_on_selector("#vista","c=>c.toDataURL()")
        for i,expected in enumerate([dormant,tuning,aligned]):
            workshop.select_option("#level",index=i)
            assert preview()==expected
        workshop.tap("#crossing")
        arrival=preview()
        assert arrival!=aligned
        workshop.tap("#crossing")
        assert preview()==aligned
        workshop.select_option("#scene","")
        assert preview()==arrival
        workshop.select_option("#scene","rune_gate")
        workshop.get_by_text("Geography",exact=True).tap()
        workshop.get_by_text("Reach",exact=True).tap()
        assert preview()!=aligned
        assert workshop.url.endswith("/reach/rune_gate/1/2")
        assert workshop.evaluate("document.documentElement.scrollWidth<=innerWidth")
        workshop.reload()
        workshop.wait_for_selector("section button")
        assert workshop.input_value("#level")=="Aligned"
        workshop.close()
    assert name() == "Golden Rolling Prairie"
    keys("Escape", "s", "Enter", "a", "s", "a", "s", "a", "a", "a")
    assert name() == "Primeval Leaf-strewn Undergrowth"
    assert page.eval_on_selector(".dial", "el => el.scrollHeight <= el.clientHeight+1 && el.scrollWidth <= el.clientWidth")
    keys("Escape", "s", "Enter")
    assert name() == "Murky Humid Bayou"
    page.locator(".ring").first.locator("button").last.tap()
    assert name() != "Murky Humid Bayou"
    page.locator(".ring").first.locator("button").first.tap()
    page.locator(".word").first.tap()
    keys("s", "Escape")
    assert name() == "Murky Humid Bayou"
    keys("Enter", "s", "Enter")
    assert name() != "Murky Humid Bayou"
    keys("a", "w", "y")
    spun = name()
    assert spun != "Murky Humid Bayou"
    assert "0.00%" in page.inner_text(".dial-top")
    assert page.locator(".ring.selected").count() == 1
    keys("Escape", "w", "Enter")
    assert name() == "Primeval Leaf-strewn Undergrowth"
    keys("Escape", "s", "Enter")
    assert name() == spun
    for _ in range(2):
        page.locator(".cross").tap()
        assert spun.upper() in page.inner_text("#log")
        keys("p", "s", "Enter", "Enter", "x")
        assert "0.05% discovered" in page.inner_text("#deck-note")
        keys("Enter")
        if name() != spun:
            keys("Escape", "w", "Enter")
        assert name() == spun and "0.15%" in page.inner_text(".dial-top")
        assert page.text_content(".cross") == "Cross again"
    keys("Enter", "y")
    assert name() != spun and page.is_visible(".dial")
    keys("Escape", "y")
    assert page.is_visible(".dial")
    page.reload()
    page.wait_for_selector("[data-page=title]")
    keys("Enter", "Enter", "Enter")
    page.wait_for_function("document.querySelector('#menu-title').textContent === 'HAVEN AVENUE'")
    keys("Enter", "x")
    assert "0.05% discovered" in page.inner_text("#deck-note")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for w, h in [(320, 568), (390, 844)]:
        context = browser.new_context(has_touch=True, is_mobile=True, viewport=dict(width=w, height=h),
                                reduced_motion="reduce" if w == 320 else "no-preference")
        page = context.new_page()
        page.set_default_timeout(2500)
        errors = []
        page.on("pageerror", lambda e: errors.append(e))
        page.route("https://fonts.**", lambda route: route.abort())
        exercise(page)
        assert not errors, errors
        context.close()
    print("Rune Gate checks passed")
