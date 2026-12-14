"""Optional Playwright smoke test. Serve the repo on port 8000 first."""
import os
from playwright.sync_api import sync_playwright


def exercise(page, touch):
    page.goto(os.getenv("GAME_URL", "http://localhost:8000"))
    page.wait_for_selector("[data-page=title]")
    for _ in range(3):
        page.keyboard.press("Enter")
    page.wait_for_function("document.querySelector('#menu-title').textContent === 'HAVEN AVENUE'")
    page.evaluate("document.fonts.ready")
    names = dict(w="forward", d="turn-right", a="turn-left", s="turn-180",
                 x="look", y="use", i="pack", c="self", m="map", p="menu",
                 Enter="confirm", Escape="back")

    def press(*keys):
        for key in keys:
            if touch:
                page.locator(f'[data-action="{names[key]}"]').tap()
            else:
                page.keyboard.press(key)

    def mode():
        return page.get_attribute("#stage-frame", "data-stage-mode")

    def chart():
        return page.inner_text("#map-grid"), page.inner_text("#map-legend")

    if not touch:
        page.keyboard.down("Enter")
        page.keyboard.down("Enter")
        page.keyboard.up("Enter")
        assert page.inner_text("#menu-title") == "RUNE GATE"
        press("Escape")
    press("s", "s", "Enter", "s")
    assert "smith" not in page.inner_text("#menu-note")
    press("s")
    assert page.evaluate("""() => {
      const row = document.querySelector('.is-selected').getBoundingClientRect();
      const menu = document.querySelector('#menu-view').getBoundingClientRect();
      return row.top >= menu.top && row.bottom <= menu.bottom;
    }""")
    press("s", "Enter", "s", "s", "Enter", "w", "Enter", "x", "m")
    assert "Return Rune" in chart()[1]
    press("w", "Enter")
    assert "Clear ground" in chart()[1]
    press("s", "w", "d", "w")  # Merchant at (4,5)
    assert "Merchant Train" in chart()[1]
    press("Enter")
    merchant = chart()
    assert "driver" in merchant[1]
    press("p", "s", "Escape")
    assert mode() == "map" and chart() == merchant
    press("p", "Enter", "p", "m")
    assert chart() == merchant
    press("Escape")
    assert mode() == "log" and "driver" in page.inner_text("#log")
    page.eval_on_selector("#stage", "el => el.scrollTop = 12")
    press("p", "m", "Escape")
    assert page.eval_on_selector("#stage", "el => el.scrollTop") == 12
    press("p", "s", "Enter")
    assert page.inner_text("#menu-title") == "HAVEN AVENUE"

    page.locator(".menu-item").first.click()
    page.locator(".menu-item").filter(has_text="PEAT SWAMPS").click()
    press("w", "Enter", "m", "w", "w", "w", "x")
    assert page.inner_text("#map-title") == "PEAT SWAMPS"
    press("Enter", "x", "y", "i", "c", "p", "Escape")
    assert "TIER I" in page.inner_text("#map-title")
    press("w", "w", "Enter", "Enter", "w", "w", "Enter", "w")
    assert "TIER II" in page.inner_text("#map-title")
    assert page.inner_text("#map-status") == "15% CHARTED"
    press("p", "s", "s", "Enter")  # Recall from inside the second tier.
    press("Enter", "Enter", "w", "Enter", "m")
    assert page.inner_text("#map-status") == "5% CHARTED"
    press("w", "w", "w", "Enter")
    assert page.inner_text("#map-status") == "38% CHARTED"
    press("w", "w", "w", "w", "Enter")
    assert page.inner_text("#map-status") == "15% CHARTED"
    press("p", "s", "Enter")
    assert "TIER I" in page.inner_text("#map-title")
    press("p", "s", "Enter")
    assert mode() == "map" and "Great Cypress" in chart()[1]
    press("p", "s", "Enter")
    assert page.inner_text("#menu-title") == "HAVEN AVENUE"


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for touch in (False, True):
            page = browser.new_page(has_touch=touch, is_mobile=True,
                                    viewport=dict(width=375, height=667),
                                    reduced_motion="reduce" if touch else "no-preference")
            errors = []
            page.on("pageerror", lambda error: errors.append(error))
            page.route("https://fonts.**", lambda route: route.abort())
            exercise(page, touch)
            assert not errors, errors
            page.close()
        print("Keyboard and touch navigation passed")
