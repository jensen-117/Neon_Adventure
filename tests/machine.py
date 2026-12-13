"""Run with the same Playwright setup and local server as navigation.py."""
import os
from playwright.sync_api import sync_playwright


def exercise(page):
    page.goto(os.getenv("GAME_URL", "http://localhost:8000/") + "?preview=machine")
    box = page.locator(".cartridge")
    box.wait_for(timeout=5000)
    assert page.locator(".cartridge li").count() == 12
    shell = [page.locator(s).bounding_box() for s in (".controls", ".vista-panel", ".compass-panel")]

    def keys(*sequence):
        for key in sequence:
            page.keyboard.press(key)

    def check(name):
        assert box.get_attribute("data-demo") == name, box.inner_text()
        assert shell == [page.locator(s).bounding_box() for s in (".controls", ".vista-panel", ".compass-panel")]
        assert box.evaluate('el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight')

    def open_demo(index):
        keys("p")
        page.locator(".cartridge .menu-item").nth(index).tap()

    open_demo(2)
    check("trail")
    keys("Enter")
    check("nest")
    for i in range(5):
        if i:
            keys("d")
        keys("Enter")
        check("ending")
        keys("Escape")
    keys("a", "Enter", "Enter")
    check("fight")
    keys("Enter")
    assert page.locator(".command-box").evaluate("el => el.scrollWidth <= el.clientWidth")
    keys("Escape")
    keys("Enter", "Enter", "d", "Enter")
    assert "Kite A" in page.locator(".formation").last.inner_text()
    keys("Enter", "s", "Enter")
    assert page.locator(".field").inner_text().count("★") == 2
    keys("Escape", "a", "Enter", "Enter", "a", "Enter", "Enter")
    check("win")
    open_demo(1)
    keys("Enter", "s", "Enter", "Enter", "s", "s", "Enter", "Enter")
    check("loss")
    open_demo(3)
    check("shop")
    keys("Enter", "Enter", "w", "Escape")
    check("buy")
    assert "123g" in box.inner_text()
    keys("Enter", "w", "Enter")
    assert "103g" in box.inner_text()
    keys("Escape", "s", "Enter")
    check("sell")
    keys("Enter", "w", "Enter")
    assert "113g" in box.inner_text()
    open_demo(8)
    check("haven")
    keys("s", "Enter")
    check("ranks")
    keys("s", "Enter")
    check("jobs")
    keys("s", "Enter")
    check("job")
    assert "1000g" in box.text_content()
    keys("d", "Enter")
    check("accepted")
    keys("Enter")
    check("jobs")
    assert "CHART" in page.locator(".cartridge .is-selected").inner_text()
    for i, name in enumerate(["nest","fight","trail","shop","buy","sell","win","loss","haven","ranks","jobs","job"]):
        open_demo(i)
        check(name)
    page.reload()
    box.wait_for()
    open_demo(3)
    assert "123g" in box.inner_text()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for w,h in [(320,568),(375,667),(390,844)]:
            page = browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=w,height=h))
            errors = []
            page.on("pageerror", lambda e: errors.append(e))
            page.route("https://fonts.**", lambda r: r.abort())
            exercise(page)
            assert not errors, errors
            page.close()
        print("Preview cartridge passed")
