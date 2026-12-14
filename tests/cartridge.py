"""W4.0–4.2: exercise a real browser profile across process restarts."""
import os
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("GAME_URL", "http://localhost:8000/")
expect.set_options(timeout=3500)


def launch():
    global ctx, p
    ctx = pw.chromium.launch_persistent_context(profile, executable_path=os.getenv("CHROMIUM"),
        has_touch=True, is_mobile=True, viewport=dict(width=375, height=667), reduced_motion="reduce")
    ctx.route("https://fonts.**", lambda route: route.abort())
    ctx.on("weberror", lambda error: errors.append(str(error.error)))
    p = ctx.pages[0]
    p.goto(URL)
    title()


def title():
    expect(p.locator("#menu-title")).to_have_text("NEON ADVENTURE")


def keys(*actions):
    for k in actions:
        p.keyboard.press(k)


def choose(name):
    p.locator(".menu-item").filter(has_text=name).first.tap(timeout=2500)


def new(name):
    choose("NEW GAME")
    keys("Enter")
    p.locator("#signature").fill(name)
    keys("Enter")
    expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")
    expect(p.locator("#menu-note")).to_contain_text(name)


def history(name):
    choose("CONTINUE")
    choose(name.upper())
    expect(p.locator("#menu-title")).to_have_text(name.upper())


def turn_off():
    keys("p")
    choose("RETURN TO TITLE")
    title()


def read(slot):
    return p.evaluate("""async slot => {
      const {openShelf} = await import('./cartridge.js');
      return (await openShelf()).rows[slot];
    }""", slot)


with TemporaryDirectory() as profile, sync_playwright() as pw:
    errors = []
    launch()
    new("David")
    keys("p")
    choose("SAVE ADVENTURE")
    expect(p.locator("#deck-note")).to_have_text("Adventure saved.")
    keys("Escape", "Enter", "w", "w", "Enter", "w", "Enter", "w", "w", "w", "Enter", "p", "y")
    expect(p.locator("#deck-note")).to_have_text("Quick save complete.")
    keys("Escape", "w", "w", "Enter", "Enter", "w", "w", "Enter", "w", "d", "m")
    board = p.inner_text("#map-grid")
    expect(p.locator("#map-status")).to_have_text("15% CHARTED")
    p.wait_for_function("""async () => {
        const {openShelf} = await import('./cartridge.js');
        return (await openShelf()).rows[0]?.current?.state.stack.at(-1)?.facing === 'E';
    }""")
    ctx.close()
    launch()
    history("David")
    assert len(p.locator(".menu-item").all()) == 6
    choose("RESUME")
    expect(p.locator("#log")).to_contain_text("Facing East")
    keys("m")
    assert p.inner_text("#map-grid") == board
    keys("p", "s", "Enter")
    expect(p.locator("#map-title")).to_contain_text("TIER I")
    expect(p.locator("#map-legend")).to_contain_text("Passage onward")
    turn_off()
    first = read(0)
    assert [len(s["state"]["stack"]) for s in first["autos"]] == [2,3,2]
    assert first["manual"]["state"]["mode"] == "city"
    assert first["quick"]["state"]["stack"][-1]["visited"] == ["2,4"]
    new("Tiffany")
    turn_off()
    new("Gregory")
    turn_off()
    assert first == read(0)
    choose("NEW GAME")
    choose("DAVID")
    p.fill("#signature", "Replacement")
    keys("Enter", "Enter")  # Cancel is the default.
    assert read(0) == first
    keys("Escape", "Escape")
    title()
    history("David")
    choose("QUICK SAVE")
    choose("LOAD SAVE")
    expect(p.locator("#log")).to_contain_text("Tier I")
    keys("m")
    expect(p.locator("#map-status")).to_have_text("8% CHARTED")
    keys("p")
    choose("LOAD ADVENTURE")
    choose("MANUAL SAVE")
    choose("LOAD SAVE")
    expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")
    keys("Enter", "x")
    expect(p.locator("#deck-note")).to_contain_text("0.00%")
    keys("Escape")
    turn_off()
    saved = read(0)
    for preview in ["machine","components"]:
        p.goto(URL+"?preview="+preview)
        keys("Enter", "w", "Enter")
        assert saved == read(0)
    p.goto(URL)
    history("Tiffany")
    choose("RESUME")
    expect(p.locator("#menu-note")).to_contain_text("Tiffany")
    # A second tab advances the adventure. The older one cannot roll it back.
    other = ctx.new_page()
    other.goto(URL)
    other.locator("[data-page=title]").wait_for()
    for label in ["CONTINUE","TIFFANY","RESUME"]:
        other.locator(".menu-item").filter(has_text=label).first.tap()
    expect(other.locator("#menu-note")).to_contain_text("Tiffany")
    keys("s")
    expect(p.locator("#save-warning")).to_contain_text("Another tab")
    assert read(1)["current"]["state"]["cityCursor"] == 0
    # Exercise a failed transaction, an incompatible format and unavailable storage.
    # Newer Chromium ignores taps on a background tab, so return to the first one.
    p.bring_to_front()
    p.reload()
    title()
    history("Gregory")
    choose("RESUME")
    expect(p.locator("#menu-note")).to_contain_text("Gregory")
    baseline = read(2)
    p.evaluate("""() => {
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function(...args) {
            const req = put.apply(this,args);
            if (args[1] === 'revision2') this.transaction.abort();
            return req;
        };
    }""")
    keys("s")
    expect(p.locator("#save-warning")).to_contain_text("Save failed")
    assert read(2) == baseline
    p.reload()
    title()
    p.evaluate("""async () => {
        const {openShelf} = await import('./cartridge.js');
        const shelf = await openShelf();
        await shelf.write(2,{...shelf.rows[2],format:999});
    }""")
    p.reload()
    title()
    choose("NEW GAME")
    expect(p.locator(".menu-item").last).to_be_disabled()
    expect(p.locator(".menu-item").last).to_contain_text("PROTECTED")
    p.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})")
    p.reload()
    expect(p.locator("#save-warning")).to_contain_text("Storage unavailable")
    expect(p.locator(".menu-item").filter(has_text="NEW GAME")).to_be_disabled()
    assert not errors, errors
    ctx.close()
    print("Three adventures, six states, reload, rollback, preview isolation and tab protection passed")
