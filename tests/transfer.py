"""Mobile upload/download, replacement and recovery in isolated Chromium profiles."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("GAME_URL","http://localhost:8000/")
expect.set_options(timeout=3500)


def fresh(width, height):
    page = browser.new_page(has_touch=True, is_mobile=True, reduced_motion="reduce",
                            viewport=dict(width=width,height=height),accept_downloads=True)
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.set_default_timeout(3500)
    page.route("https://fonts.**",lambda r:r.abort())
    page.goto(URL)
    page.wait_for_selector("[data-page=title]")
    return page


def choose(label):
    p.locator(".menu-item").filter(has_text=label).first.tap()


def keys(*seq):
    for k in seq:
        p.keyboard.press(k)


def new(name):
    choose("NEW GAME")
    keys("Enter")
    p.fill("#signature",name)
    keys("Enter")
    expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")


def title():
    keys("p")
    choose("RETURN TO TITLE")
    expect(p.locator("#menu-title")).to_have_text("NEON ADVENTURE")


def send(file):
    with p.expect_file_chooser() as select:
        choose("IMPORT ADVENTURE")
    select.value.set_files(file)
    p.wait_for_selector("[data-page=import]")


def read(slot=0, key='rows'):
    return p.evaluate("""async ([slot,key]) => {
      const {openShelf} = await import('./cartridge.js');
      return (await openShelf())[key][slot];
    }""", [slot,key])


def managed():
    choose("OPTIONS")
    choose("MANAGE SAVES")
    p.locator(".menu-item").first.tap()


with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    errors = []
    p = fresh(390,844)
    new("David")
    keys("p")
    choose("SAVE ADVENTURE")
    expect(p.locator("#deck-note")).to_contain_text("Adventure saved")
    keys("Escape","Enter","w","w","Enter","w","Enter","w","w","w","Enter","p","y")
    expect(p.locator("#deck-note")).to_contain_text("Quick save complete")
    keys("Escape","w","w","Enter","Enter","w","w","Enter","w","d","p")
    with p.expect_download() as export:
        choose("EXPORT ADVENTURE")
    file = Path(folder)/export.value.suggested_filename
    export.value.save_as(file)
    original = json.loads(file.read_text())["adventure"]
    assert file.name.startswith("NeonAdventure_David_") and original == read()
    assert len(original["autos"]) == 3
    keys("Escape")
    title()
    choose("EXPORT ADVENTURE")
    with p.expect_download() as export:
        choose("DAVID")
    assert json.loads(export.value.path().read_text())["adventure"] == original
    p.context.close()

    p = fresh(320,568)
    assert p.eval_on_selector("#menu-list","el => el.scrollHeight <= el.clientHeight+1")
    bad = Path(folder)/"broken.json"
    bad.write_text(file.read_text()[:-8])
    send(bad)
    expect(p.locator("#menu-title")).to_have_text("IMPORT FAILED")
    assert read() is None
    keys("Escape")
    send(file)
    expect(p.locator("#menu-note")).to_contain_text("6 saved states")
    expect(p.locator("#menu-list")).to_contain_text("Tier II")
    choose("CHOOSE SLOT")
    keys("Enter")
    expect(p.locator("#log")).to_contain_text("Facing East")
    assert read() == original
    keys("m")
    expect(p.locator("#map-status")).to_have_text("15% CHARTED")
    title()
    new("Tiffany")
    title()
    new("Gregory")
    keys("p")
    send(file)
    choose("CHOOSE SLOT")
    choose("GREGORY")
    keys("Enter")  # Cancel is selected first.
    assert read(2)["name"] == "Gregory"
    choose("GREGORY")
    # Abort after queuing both the recovery and replacement records.
    p.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        const req = put.apply(this,args);
        if (args[1] === 'revision2') {
          IDBObjectStore.prototype.put = put;
          this.transaction.abort();
        }
        return req;
      };
    }""")
    choose("REPLACE & PLAY")
    expect(p.locator("#save-warning")).to_contain_text("Save failed")
    assert read(2)["name"] == "Gregory" and read(2,"backups") is None
    choose("REPLACE & PLAY")
    expect(p.locator("#log")).to_contain_text("Facing East")
    assert read(2)["id"] != original["id"]
    assert read(2,"backups")["name"] == "Gregory"
    assert read(1)["name"] == "Tiffany"
    title()
    p.reload()
    p.wait_for_selector("[data-page=title]")
    choose("OPTIONS")
    choose("MANAGE SAVES")
    p.locator(".menu-item").nth(2).tap()
    choose("RESTORE GREGORY")
    choose("RESTORE & PLAY")
    expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")
    expect(p.locator("#menu-note")).to_contain_text("Gregory")
    title()
    managed()
    choose("UNLOAD")
    choose("UNLOAD ADVENTURE")
    expect(p.locator("#menu-title")).to_have_text("NEON ADVENTURE")
    assert read() is None and read(0,"backups") == original
    managed()
    choose("RESTORE DAVID")
    choose("RESTORE & PLAY")
    expect(p.locator("#log")).to_contain_text("Facing East")
    assert read() == original
    # All 2,025 addresses, a full save history and a real IndexedDB reload.
    p.context.close()
    p = fresh(375,667)
    p.evaluate("""async () => {
      const {snapshot,begin,openShelf} = await import('./cartridge.js');
      const {catalog,defaults,parseAddress} = await import('./addresses.js');
      const {createInitialState,deployToBiome} = await import('./engine.js');
      const base = createInitialState();
      for (const key of Object.values(catalog).flat()) {
        const {world} = deployToBiome(createInitialState(),parseAddress(key)).state;
        base.world.sequence = world.sequence;
        Object.assign(base.world.regions,world.regions);
        Object.assign(base.world.charts,world.charts);
      }
      const save = snapshot(base,defaults);
      const shelf = await openShelf();
      await shelf.write(0,{...begin('Traveler',save), manual:save, quick:save,
        autos:Array.from({length:3},()=>({...save,event:'Returned'}))});
    }""")
    p.reload()
    p.wait_for_selector("[data-page=title]")
    choose("EXPORT ADVENTURE")
    with p.expect_download() as large:
        choose("TRAVELER")
    large.value.save_as(file)
    keys("Escape")
    send(file)
    choose("CHOOSE SLOT")
    choose("II · EMPTY")
    expect(p.locator("#menu-note")).to_contain_text("Traveler")
    keys("Enter","x")
    expect(p.locator("#deck-note")).to_contain_text("100.00% discovered")
    choose("ATLAS")
    choose("RECENT VISITS")
    choose("NEXT PAGE")
    keys(*(["s"]*9))
    selected = p.inner_text(".is-selected")
    scroll = p.eval_on_selector("#menu-list","el => el.scrollTop")
    assert scroll > 0
    keys("Enter","Escape")
    assert p.inner_text(".is-selected") == selected
    assert p.eval_on_selector("#menu-list","el => el.scrollTop") == scroll
    expect(p.locator("#menu-note")).to_contain_text("Page 2")
    p.context.close()

    # Compare the Workshop, game, local resume and another device with
    # ambient motion paused. A left turn uses -36 in play and 108 on restore.
    p = fresh(390,844)
    p.goto(URL.rstrip('/')+'/docs/swamp.html#plains/golden/rolling/prairie')
    p.wait_for_selector('section button')
    p.tap('#step')
    for _ in range(3):
        p.tap('#turn')
    target = p.eval_on_selector('#vista', 'c=>c.toDataURL()')
    p.goto(URL)
    p.wait_for_selector('[data-page=title]')
    new('Fern')
    keys('Enter','Enter','w','Enter','w','a')

    def west():
        expect(p.locator('#compass-aria-label')).to_have_text('Facing West')
        assert p.eval_on_selector('#viewport-canvas','c=>c.toDataURL()') == target

    west()
    keys('w','s','w','s')
    west()
    keys('p')
    choose('SAVE ADVENTURE')
    expect(p.locator('#deck-note')).to_contain_text('Adventure saved')
    p.reload()
    p.wait_for_selector('[data-page=title]')
    keys('Enter','Enter','Enter')
    west()
    keys('p')
    with p.expect_download() as crossing:
        choose('EXPORT ADVENTURE')
    portable = Path(folder)/crossing.value.suggested_filename
    crossing.value.save_as(portable)
    p.context.close()
    p = fresh(320,568)
    send(portable)
    choose('CHOOSE SLOT')
    keys('Enter')
    west()
    assert not errors, errors
    browser.close()
    print("Transfer across devices, all six states, full shelf, cancellation, swap and recovery passed")
