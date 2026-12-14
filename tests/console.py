"""M5 portrait layout, travel and motion checks. Set TEST_FONTS=1 to require web fonts."""
import os
from playwright.sync_api import sync_playwright

URL = os.getenv("GAME_URL", "http://localhost:8000/")
SIZES = [(320, 568), (375, 667), (375, 700), (390, 844), (412, 915)]


def layout(page, screen):
    assert page.evaluate("""screen => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const inside = (a, b) => a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
      const frame = rect('#stage-frame');
      const deck = rect('.controls');
      if (deck.height !== 190 || deck.bottom > innerHeight || frame.bottom > deck.top) return false;
      if (screen === 'menu') {
        return inside(rect('.is-selected'), rect('#menu-list')) &&
               inside(rect('#menu-note'), frame);
      }
      if (screen === 'map') {
        const grid = rect('#map-grid');
        return grid.top >= rect('.map-header').bottom && grid.bottom <= rect('#map-legend').top &&
               inside(rect('#map-legend'), frame) && grid.height > 90;
      }
      return inside(rect('#stage'), frame) && rect('#stage').height > 0;
    }""", screen), (page.viewport_size, screen)


def check(page):
    page.goto(URL)
    page.wait_for_selector("[data-page=title]")
    for _ in range(3):
        page.keyboard.press("Enter")
    page.wait_for_function("document.querySelector('#menu-title').textContent === 'HAVEN AVENUE'")
    page.evaluate("document.fonts.ready")

    def keys(*actions):
        for key in actions:
            page.keyboard.press(key)

    page.set_viewport_size(dict(width=390, height=844))
    keys("w")  # Hearth Inn, last menu entry
    page.set_viewport_size(dict(width=320, height=568))
    page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
    layout(page, "menu")
    keys("s")
    for w, h in SIZES:
        page.set_viewport_size(dict(width=w, height=h))
        for _ in range(4):
            keys("s", "Enter")
            layout(page, "menu")
        keys("s", "Enter")
        for title in ("Sunlit Plains", "Deep Forest", "Peat Swamps"):
            layout(page, "menu")
            keys("Enter", "w", "Enter")
            layout(page, "log")
            assert page.inner_text("#log .fx-highlight") == title
            arrival = page.inner_text("#log .log-entry")
            assert "return rune" in arrival and arrival.endswith(".")
            keys("m")
            board = page.locator("#map-grid").bounding_box()
            keys("x")
            assert page.locator("#map-grid").bounding_box() == board
            layout(page, "map")
            if title == "Deep Forest":
                keys("d", "w", "w", "Enter")  # Verdant Canopied Woods, Old Growth (7,5)
            elif title == "Peat Swamps":
                keys("w", "w", "w", "Enter")  # Murky Humid Bayou, Cypress (5,2)
            if title != "Sunlit Plains":
                keys("w", "w")
                if title=="Peat Swamps" and page.locator('#map-legend').inner_text().startswith('Water pours'):
                    keys("Enter", "Enter")
                keys("w", "w", "d", "w")
                up = title == "Peat Swamps"
                passage = page.locator('[aria-label="Passage %s"]' % ("up" if up else "down"))
                assert passage.count() == 1 and passage.inner_text() == ("↑" if up else "↓")
                layout(page, "map")
                assert page.locator("#map-grid").bounding_box() == board
                keys("p", "s", "Enter")
            keys("p", "s", "Enter")
            if title != "Peat Swamps":
                keys("Enter", "s")
        # Reopen the wheel and return its selection to Plains for the next size.
        keys("Enter", "s", "s", "Escape")
    page.emulate_media(reduced_motion="no-preference")
    keys("Enter", "Enter", "w", "Enter", "d")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("!document.querySelector('.fx-typewriter')")
    canvas = "document.querySelector('canvas').toDataURL()"
    # Allow the media change handler to snap an in-flight turn before sampling.
    page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
    still = page.evaluate(canvas)
    page.wait_for_timeout(500)
    assert page.evaluate(canvas) == still
    page.emulate_media(reduced_motion="no-preference")
    page.wait_for_function("last => document.querySelector('canvas').toDataURL() !== last", arg=still, timeout=2500)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        page = browser.new_page(is_mobile=True, has_touch=True, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        if not os.getenv("TEST_FONTS"):
            page.route("https://fonts.googleapis.com/**", lambda route: route.abort())
        check(page)
        if os.getenv("TEST_FONTS"):
            assert page.evaluate("""() => ['IBM Plex Mono','Silkscreen'].every(name =>
              [...document.fonts].some(f => f.family.includes(name) && f.status === 'loaded'))""")
        assert not errors, errors
        print("Console layout, arrivals, passages and motion passed")
