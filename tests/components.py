"""Run from the repository root with the same setup as navigation.py."""
import os
from playwright.sync_api import sync_playwright


def check(page):
    page.goto(os.getenv("GAME_URL", "http://localhost:8000") + "?preview=components")
    page.wait_for_selector(".command-box", timeout=5000)
    press = page.keyboard.press
    assert page.locator(".command-box button").nth(1).is_disabled()
    press("Enter")
    pane = page.locator(".panel-body")
    strip = page.locator(".choice-strip")
    top = strip.bounding_box()["y"]
    press("ArrowDown")
    offset = pane.evaluate("el => el.scrollTop")
    assert offset > 0 and strip.bounding_box()["y"] == top
    for label in ("KEEP", "SEAL", "FILE", "RETURN", "REPLY"):
        press("ArrowRight")
        assert strip.locator(".is-selected .menu-item-name").inner_text() == label
        assert strip.evaluate("""el => {
          const box = el.getBoundingClientRect();
          const row = el.querySelector('.is-selected').getBoundingClientRect();
          return row.left >= box.left - 1 && row.right <= box.right + 1;
        }""")
        assert pane.evaluate("el => el.scrollTop") == offset
    press("Escape")
    press("s")
    press("Enter")
    assert page.locator(".adjust").first.is_disabled()
    page.locator(".adjust").last.tap()
    assert page.inner_text(".quantity") == "02"
    for _ in range(7):
        press("w")
    assert page.locator(".adjust").last.is_disabled()
    assert page.inner_text(".value-number") == "18g"
    press("Enter")
    assert page.locator(".result-list .value-number").all_text_contents() == ["×6", "18g", "0g"]
    press("Escape")
    assert page.inner_text(".value-number") == "18g"
    # Exercise data that the current game doesn't produce yet.
    page.evaluate("""async () => {
      const ui = await import('./components.js');
      const items = Array.from({length:30}, (_, i) => ({
        name: 'VeryLongUnbrokenItemName'.repeat(3), value:'999,999g', disabled:i === 0
      }));
      const list = ui.selectionList({items, cursor:29, onPick:()=>{}});
      const box = ui.panel({title:'Supplies', body:list});
      document.querySelector('.panel').replaceWith(box);
      ui.revealSelection(box.querySelector('.panel-body'));
      if (ui.nextIndex(items,29,1) !== 1 || ui.nextIndex([{disabled:true}],0) !== -1)
        throw Error('Invalid cursor');
      if (!ui.selectionList({items:[], cursor:0}).querySelector('.list-empty'))
        throw Error('Missing empty state');
    }""")
    assert pane.evaluate("""el => el.scrollWidth <= el.clientWidth && el.scrollTop > 0 &&
      el.querySelector('.is-selected').getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1""")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for width, height in [(320, 568), (375, 667), (390, 844)]:
            page = browser.new_page(has_touch=True, is_mobile=True,
                                    viewport=dict(width=width, height=height))
            errors = []
            page.on("pageerror", lambda error: errors.append(error))
            page.route("https://fonts.**", lambda route: route.abort())
            check(page)
            assert not errors, errors
            page.close()
        print("Component checks passed")
