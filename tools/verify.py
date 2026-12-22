"""Read-only integrity checks for the local study room. Standard Python 3.10+."""
from __future__ import annotations

import csv
import json
import re
from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "resources"
TEXTBOOK = "https://www.tup.com.cn/booksCenter/book_11358001.html"
LESSON = "https://www.bilibili.com/video/BV1eaCPYSEtH/"


def text(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig")


def load_data() -> dict:
    src = text(ROOT / "data/pack.js").strip()
    start = "window.STUDY_PACK = "
    assert src.startswith(start) and src.endswith(";"), "Invalid data envelope"
    return json.loads(src[len(start):-1])


def asset(raw: str, base: Path = ROOT) -> Path:
    url = urlsplit(raw)
    assert not url.netloc and not url.scheme and not url.path.startswith("/"), raw
    path = (base / unquote(url.path)).resolve()
    assert path.is_relative_to(ROOT) and path.is_file() and path.stat().st_size > 0, raw
    return path


class Links(HTMLParser):
    def __init__(self, path: Path):
        super().__init__()
        self.path = path
        self.ids: set[str] = set()
        self.links: list[str] = []
        self.feed(text(path))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, (self.path, attrs["id"])
            self.ids.add(attrs["id"])
        for name in ["src", "href"]:
            if v := attrs.get(name):
                # The only allowed network destinations are links explicitly opened by the learner.
                if urlsplit(v).scheme:
                    assert tag == "a" and (v.startswith(LESSON) or v == TEXTBOOK), (self.path, v)
                else:
                    self.links.append(v)


def check_links():
    pages = {p: Links(p) for p in [ROOT / "index.html", *(RES / "lessons").glob("*.html")]}
    count = 0
    for path, page in pages.items():
        for s in page.links:
            ref = urlsplit(s)
            dest = asset(s, path.parent) if ref.path else path
            if ref.fragment and dest in pages and dest != ROOT / "index.html":
                assert unquote(ref.fragment) in pages[dest].ids, (path.name, s)
            count += 1
    assert len(pages) == 16
    print(f"OK · {len(pages)} HTML pages, {count} local references")


def check_materials(x):
    assert x["paths"]["original"] == TEXTBOOK
    for key in ["notes", "mock", "pdf", "priority", "sprint", "calendar", "corrected",
                "cf", "tests", "exam", "corpus", "notesIndex", "exerciseTable",
                "audioTable", "plannerTable"]:
        asset(x["paths"][key])
    for f in x["paths"]["files"]:
        asset(f)
    assert len(x["photos"]) == 13
    for photo in x["photos"].values():
        asset(photo["path"])
        assert set(photo["tasks"]) <= x["cards"].keys()
    assert len(x["slides"]) == 44
    assert sum(d["n"] for d in x["slides"].values()) == 1821
    for deck in x["slides"].values():
        with ZipFile(asset(deck["path"])) as z:
            assert z.testzip() is None
            count = sum(1 for n in z.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n))
            assert count == len(deck["slides"]) == deck["n"], deck["path"]
    for p in (RES / "transcripts").glob("*.docx"):
        with ZipFile(p) as z:
            assert z.testzip() is None and "word/document.xml" in z.namelist()
    ev = x["evidence"]
    assert len(ev) == 105 and len(x["audio"]) == 4
    for key, a in x["audio"].items():
        asset(a["file"])
        segs = [s for s in ev if str(s["n"]) == key]
        assert segs[0]["start"] == 0 and segs[-1]["end"] == a["duration"]
        assert all(u["end"] == v["start"] for u,v in zip(segs,segs[1:]))
    for row in ev:
        assert set(row["refs"]) <= x["gem"].keys()
        assert set(row["photos"]) <= x["photos"].keys()
        assert all(v[0] in x["slides"] for v in row["slides"])
    assert {f.name for f in ROOT.rglob("*.pdf")} == {
        "lectures.pdf", "exams.pdf", "workbook.pdf", "practice.pdf", "priority.pdf", "calendar.pdf"
    }
    for key, expected in [("exerciseTable",535), ("audioTable",105), ("plannerTable",70)]:
        with asset(x["paths"][key]).open("r", encoding="utf-8-sig", newline="") as f:
            table = list(csv.reader(f, delimiter="\t"))
            assert len(table) == expected + 1 and len({len(row) for row in table}) == 1
    print("OK · 44 decks, 1,821 slides, 4 audio tracks, 105 time ranges and 6 print packs")


def check_lessons(x):
    cards = x["cards"]
    assert len(cards) == 535 and len(x["course"]) == 12
    for uid, c in cards.items():
        assert uid == c["uid"] and c["ask"] and c["answer"]
        assert set(c["related"]) <= cards.keys()
        if c.get("url"):
            assert c["url"].startswith(LESSON)
        for photo in c["photos"]:
            asset(photo)
        assert set(c["photoKeys"]) <= x["photos"].keys()
    sc = x["schedule"]
    assert len(sc["days"]) == 19
    segments = []
    for i, d in enumerate(sc["days"], 1):
        assert d["id"] == i
        assert date.fromisoformat(d["date"]) == date.fromisoformat(sc["exam"]) + timedelta(days=i-19)
        assert d["minutes"] == sum(t["minutes"] for t in d["tasks"])
        for t in d["tasks"]:
            segments += t.get("segments", [])
            for uid in t.get("ids", t.get("defaults", [])):
                assert cards[uid]["status"] == "ready"
    for course in x["course"]:
        asset(course["doc"])
        ranges = sorted((s["start"],s["end"]) for s in segments if s["p"] == course["p"])
        assert ranges[0][0] == 0 and ranges[-1][1] == course["seconds"]
        assert all(a[1] == b[0] for a,b in zip(ranges,ranges[1:]))
    assert sum(s["duration"] for s in segments) == 22883
    assert len(sc["rounds"]) == 5
    for group in sc["rounds"]:
        assert len({r["day"] for r in group}) == 6
        for n,r in enumerate(group,1):
            t = sc["days"][r["day"]-1]["tasks"][r["task"]-1]
            assert r["r"] == n and set(r["q"]) <= set(t["ids"])
    assert set(x["papers"]) == {"A","B"}
    for paper in x["papers"].values():
        assert len(paper) == 19 and sum(p["score"] for p in paper) == 100
        assert all(p["related"] in cards for p in paper)
    print("OK · 535 entries, 12 lessons, 19 days, 5 × 6 rounds, 2 timed papers")


if __name__ == "__main__":
    data = load_data()
    check_lessons(data)
    check_materials(data)
    check_links()
