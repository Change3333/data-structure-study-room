"""Optional offline checks in isolated browser contexts. Requires Python Playwright."""
from __future__ import annotations

import argparse
from pathlib import Path
from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = (ROOT / "index.html").as_uri()


def exercise(page: Page) -> None:
    errors: list[str] = []
    outgoing: list[str] = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("request", lambda req: outgoing.append(req.url) if req.url.startswith("http") else None)
    page.set_default_timeout(10000)
    loc = page.locator

    page.goto(SITE + "#plan/1")
    loc(".dayHero").wait_for()
    assert page.evaluate("location.protocol === 'file:' && storeOK && Object.keys(C).length === 535")
    loc('[data-z="1.1"]').click()
    loc("#dayNote").fill("本地测试 < > &")
    page.reload()
    assert loc("#dayNote").input_value() == "本地测试 < > &"
    assert page.evaluate('S.planTicks["1.1"]')

    page.goto(SITE + "#bank/H01")
    loc("#rough").fill("作答测试")
    loc('[data-a="reveal"]').click()
    loc('[data-a="grade"][data-z="miss"]').click()
    page.wait_for_function("() => !!S.attempts.H01 && S.attempts.H01.log.at(-1).grade === 'miss'")
    page.goto(SITE + "#exam")
    loc('[data-a="start exam"]').first.wait_for()
    assert loc('[data-a="start exam"]').count() == 2

    page.goto(SITE + "#files")
    loc("#decks").wait_for()
    assert loc(".slideItem").count() == 44
    assert loc("#pictures img").count() == 13
    page.evaluate("QA('#pictures img').forEach(x => x.loading = 'eager')")
    page.wait_for_function("() => QA('#pictures img').every(x => x.complete && x.naturalWidth > 0)")
    loc("#decksearch").fill("最小生成树")
    assert 0 < loc(".slideItem").count() < 44

    page.goto(SITE + "#must")
    loc(".clipBtn").first.click()
    page.wait_for_function("() => Q('#marked')?.currentTime > 0 && Q('#marked').readyState >= 2")
    page.goto(SITE + "#audit")
    loc(".evitem").first.wait_for()
    assert loc(".evitem").count() == 105
    for track in range(14, 18):
        page.evaluate("n => playHere(E.find(q => q.n === n), true)", track)
        page.wait_for_function(
            """n => Q('#heard').readyState >= 2 && Q('#heard').currentSrc.endsWith(n + '.m4a')
              && Math.abs(Q('#heard').duration - K.audio[n].duration) < 2""", arg=track
        )

    page.goto((ROOT / "resources/lessons/P01.html").as_uri() + "#e01-01")
    assert loc("#e01-01").count() == 1
    assert not errors, errors
    assert not outgoing, outgoing


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--channel", choices=["msedge", "chrome", "chromium"], default="msedge")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            channel=args.channel, headless=True, args=["--disable-background-networking", "--mute-audio"]
        )
        try:
            original = browser.new_context(locale="zh-CN", offline=True)
            exercise(original.new_page())
            original.close()
            other = browser.new_context(locale="zh-CN", offline=True, viewport={"width": 375, "height": 800})
            page = other.new_page()
            page.goto(SITE + "#plan/1")
            assert page.locator("#dayNote").input_value() == ""
            assert page.evaluate('!S.planTicks["1.1"] && !S.attempts.H01')
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            other.close()
        finally:
            browser.close()
    print("OK · local launch, progress, quiz, slide search, photos, audio, no web requests, separate profiles")


if __name__ == "__main__":
    main()
