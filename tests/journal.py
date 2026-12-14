"""Remote chart, personal writing, rollback and a second mobile profile."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("GAME_URL","http://localhost:8000/")
expect.set_options(timeout=3500)

def fresh(width,height):
    page = browser.new_page(has_touch=True,is_mobile=True,reduced_motion="reduce",
                            viewport=dict(width=width,height=height),accept_downloads=True)
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.set_default_timeout(4000)
    page.route("https://fonts.**",lambda r:r.abort())
    page.goto(URL)
    page.wait_for_selector("[data-page=title]")
    return page

def choose(label):
    p.locator(".menu-item").filter(has_text=label).first.tap()

def keys(*seq):
    for k in seq:
        p.keyboard.press(k)

with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    errors = []
    p = fresh(390,844)
    keys("Enter","Enter","Enter")
    expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")
    keys("p")
    choose("SAVE ADVENTURE")
    expect(p.locator("#deck-note")).to_contain_text("Adventure saved")
    keys("Escape","Enter","w","w","Enter","w","Enter","m","w","w","w")
    keys("Enter","w","w","Enter","Enter","w","w","Enter","p")
    vista = p.get_attribute("#viewport-canvas","aria-label")
    live_chart = p.locator("#local-chart").inner_html()
    assert p.get_attribute("#local-chart","data-size") == "3"
    choose("ATLAS")
    keys("Enter","y","Enter")
    choose("VIEW CHART")
    assert p.get_attribute("#viewport-canvas","aria-label") == vista
    expect(p.locator(".map-cell--player")).to_have_count(0)
    keys("a","x")
    assert p.locator("#local-chart").inner_html() == live_chart
    expect(p.locator("#map-legend")).to_contain_text("Uncharted territory")
    keys("d","w","w","w","Enter")
    choose("RENAME LANDMARK")
    p.fill(".journal-input","Old Crooked")
    keys("Enter")
    choose("LANDMARK NOTES")
    p.fill(".journal-input","The taller of the twins.")
    choose("SAVE NOTE")
    keys("Escape")
    expect(p.locator("#map-legend")).to_contain_text("Old Crooked (Great Cypress)")
    keys("Enter")
    choose("TIER II")
    expect(p.locator(".inspection-cursor.map-cell--player")).to_have_text("▲")
    keys("a")
    expect(p.locator(".inspection-cursor.map-cell--player")).to_have_count(0)
    expect(p.locator(".map-cell--player")).to_have_text("▲")
    keys("Escape","Escape","Escape")
    choose("FIELD NOTES")
    p.fill(".journal-input","Bring boots.")
    keys("Enter","m","p","Escape","Enter")
    expect(p.locator(".journal-input")).to_have_value("Bring boots.\nmp")
    choose("SAVE NOTE")
    keys("p","Escape")
    expect(p.locator("#map-title")).to_have_text("OLD CROOKED · TIER II")
    keys("p")
    with p.expect_download() as export:
        choose("EXPORT ADVENTURE")
    file = Path(folder)/export.value.suggested_filename
    export.value.save_as(file)
    choose("LOAD ADVENTURE")
    choose("MANUAL SAVE")
    choose("LOAD SAVE")
    expect(p.locator("#menu-title")).to_have_text("HAVEN AVENUE")
    keys("p")
    choose("ATLAS")
    choose("FAVORITES")
    expect(p.locator("#menu-list")).not_to_contain_text("BAYOU")
    p.context.close()

    p = fresh(320,568)
    with p.expect_file_chooser() as select:
        choose("IMPORT ADVENTURE")
    select.value.set_files(file)
    choose("CHOOSE SLOT")
    keys("Enter")
    expect(p.locator("#log")).to_contain_text("Old Crooked")
    keys("p")
    choose("ATLAS")
    choose("FAVORITES")
    choose("MURKY HUMID BAYOU")
    expect(p.locator("#menu-list")).to_contain_text("Bring boots.")
    choose("OLD CROOKED")
    expect(p.locator("#menu-list")).to_contain_text("The taller of the twins.")
    choose("REMOVE NICKNAME")
    keys("s","Enter")
    expect(p.locator("#menu-title")).to_contain_text("GREAT CYPRESS")
    assert not errors, errors
    browser.close()
print("Chart inspection, editing, rewind and mobile import passed")
