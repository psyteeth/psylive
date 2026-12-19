#!/usr/bin/env python3
"""Забирает данные живой страницы из Apps Script и пишет data/live.json.

Адрес берётся из переменной окружения LIVE_URL (секрет GitHub). Ответ проходит
строгую проверку и собирается заново: ники только из списков POOLS в
apps_script/live.gs, зубы только FDI, фразы короткие и без ссылок и @ников.
Если что-то не так, файл не меняется и скрипт падает с кодом 1: на сайте
остаются прошлые данные, а в GitHub видна красная задача.

    LIVE_URL=https://script.google.com/macros/s/.../exec python3 scripts/fetch_live.py
    python3 scripts/fetch_live.py --file ответ.json      # проверить сохранённый ответ
"""
import argparse
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "data" / "live.json"
GS = ROOT / "apps_script" / "live.gs"

TOOTH_RE = re.compile(r"^[1-4][1-8]$")
CARD_TOOTH_RE = re.compile(r"^(?:[1-4][1-8]|все)$")  # в карточках и prog: «все» — диагностика без номера зуба
# общие точки А и Б: прилагательные и образы из DIAG_NOUN (apps_script/live.gs)
DIAG_NOUNS = "ничтожество уёбище жертва лох неудачница неудачник дура дурак изгой чудовище уродина урод тряпка пьяница звезда королева богиня красавица красавчик красотка победитель победительница герой лидер хозяйка хозяин барыня".split()
DIAG_WORD_RE = re.compile(r"^(?:не )?[а-яё]{2,30}(?:ая|яя|аяся)$|^(?:" + "|".join(DIAG_NOUNS) + r")$")
DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
UPDATED_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$")
BAD_TEXT_RE = re.compile(r"https?:|www\.|@\w|#|\d{5,}")
TRAINERS = 4  # номера тренеров на тропе: 0 — неизвестен, 1–4
STATS_KEYS = {"blocks", "comm", "table_people", "efir_unmatched", "efir_ambiguous", "reports", "reports_matched", "point_b", "point_b_matched", "zub_msgs", "self_teeth", "nick_teeth", "cards", "inten", "mins", "path"}
MONTH3_RE = re.compile(r"янв|фев|мар|апр|май|июн|июл|авг|сен|окт|ноя|дек")


class Bad(Exception):
    pass


def load_pools():
    src = GS.read_text(encoding="utf-8")
    pools = {}
    for key in ("f", "m", "u"):
        m = re.search(rf"^\s*{key}: \[(.*?)\]", src, re.M)
        if not m:
            raise Bad(f"не нашёл POOLS.{key} в {GS.name}")
        pools[key] = set(re.findall(r"'([^']+)'", m.group(1)))
    return pools


def text_ok(t, max_len, where):
    if not isinstance(t, str) or not 1 <= len(t) <= max_len or BAD_TEXT_RE.search(t):
        raise Bad(f"{where}: недопустимая фраза")
    return t


WHOM = {"", "папа", "мама", "родители", "альфа-жертва", "дракон", "муж", "жена", "парень", "девушка", "свекровь",
        "тёща", "сестра", "брат", "начальник", "подруга", "друг", "коллега", "врач", "ребёнок", "я сам", "мир"}


def b_ok(x, where):
    """Фраза точки Б: [кому, текст]; «кому» только из списка WHOM в live.gs."""
    if not isinstance(x, list) or len(x) != 2 or x[0] not in WHOM:
        raise Bad(f"{where}: ожидается [кому, фраза]")
    return [x[0], text_ok(x[1], 170, where)]


def clean(raw, pools):
    if not isinstance(raw, dict):
        raise Bad("ответ не объект")
    if "error" in raw:
        raise Bad(f"Apps Script вернул ошибку: {raw['error']}")
    upd = raw.get("updated")
    if not isinstance(upd, str) or not UPDATED_RE.match(upd):
        raise Bad("updated: неверный формат")
    people = raw.get("people")
    if not isinstance(people, list) or not 1 <= len(people) <= 400:
        raise Bad("people: пусто или слишком много")
    out_people, names = [], set()
    for i, p in enumerate(people):
        w = f"people[{i}]"
        if not isinstance(p, dict):
            raise Bad(f"{w}: не объект")
        g = p.get("g")
        if g not in pools:
            raise Bad(f"{w}.g")
        n = p.get("n")
        base = n.rsplit(" ", 1)[0] if isinstance(n, str) and re.search(r" \d+$", n) else n
        # ник из списка POOLS или свой ник владельца из колонки «персонаж» («Мадам Альбина»):
        # только буквы, пробел, дефис, ударение; настоящие имена отсекает Apps Script
        own = isinstance(n, str) and re.fullmatch(r"[А-ЯЁа-яёA-Za-z][А-ЯЁа-яёA-Za-z \-́]{0,23}", n)
        if not (base in pools[g] or own) or n in names:
            raise Bad(f"{w}.n: ник не из списка или повтор")
        names.add(n)
        t = p.get("t")
        if not isinstance(t, list) or len(t) > 32 or not all(isinstance(x, str) and TOOTH_RE.match(x) for x in t):
            raise Bad(f"{w}.t")
        for k in ("old", "tr"):
            if not isinstance(p.get(k), bool):
                raise Bad(f"{w}.{k}")
        q, b = p.get("q"), p.get("b")
        if not isinstance(q, list) or len(q) > 25 or not isinstance(b, list) or len(b) > 12:
            raise Bad(f"{w}.q/b")
        out_people.append({
            "n": n, "g": g, "t": t, "old": p["old"], "tr": p["tr"],
            "q": [text_ok(x, 210, f"{w}.q") for x in q],
            "b": [b_ok(x, f"{w}.b") for x in b],
        })
    fights = raw.get("fights")
    if not isinstance(fights, list) or len(fights) > 60:
        raise Bad("fights")
    out_f = []
    for i, f in enumerate(fights):
        if not isinstance(f, list) or not 2 <= len(f) <= 8:
            raise Bad(f"fights[{i}]")
        line = []
        for j, (who, txt) in enumerate(f):
            if not isinstance(who, int) or isinstance(who, bool) or not 0 <= who < len(out_people):
                raise Bad(f"fights[{i}][{j}]: номер человека")
            line.append([who, text_ok(txt, 100, f"fights[{i}][{j}]")])
        out_f.append(line)
    solo = raw.get("solo", [])
    if not isinstance(solo, list) or len(solo) > 80:
        raise Bad("solo")
    out_s = []
    for i, x in enumerate(solo):
        if (not isinstance(x, list) or len(x) != 2 or not isinstance(x[0], int) or isinstance(x[0], bool)
                or not 0 <= x[0] < len(out_people) or not isinstance(x[1], list) or not 1 <= len(x[1]) <= 3):
            raise Bad(f"solo[{i}]")
        out_s.append([x[0], [text_ok(t, 210, f"solo[{i}]") for t in x[1]]])
    FACES = {"", "улыбка", "грустный", "очень грустный", "злой", "очень злой", "ржущий злой", "шок", "бешеный", "портал", "обиженный", "растерянный"}
    comm = raw.get("comm", [])
    if not isinstance(comm, list) or len(comm) > 200:
        raise Bad("comm")
    out_c = []
    for i, c in enumerate(comm):
        w = f"comm[{i}]"
        if not isinstance(c, list) or len(c) not in (12, 15, 16, 17):
            raise Bad(f"{w}: ожидается 12, 15, 16 или 17 полей")
        who, role, f0, said, a, fa, aa, faa, b, fb, portal, tooth = c[:12]
        # 15 и 16 полей: реакции и продолжение_Б есть в обоих (раньше при 16 полях продолжение терялось)
        ra, rb, chain = (c[12], c[13], c[14]) if len(c) >= 15 else ("", "", [])
        if not isinstance(chain, list) or len(chain) > 16:
            raise Bad(f"{w}: продолжение_Б")
        intro = c[15] if len(c) >= 16 else []
        rule = c[16] if len(c) == 17 else ""  # «правило» — подпись сцены в плейлисте
        if not isinstance(intro, list) or len(intro) > 4:
            raise Bad(f"{w}: до_триггера")
        if not isinstance(who, int) or isinstance(who, bool) or not 0 <= who < len(out_people):
            raise Bad(f"{w}: номер человека")
        if not isinstance(role, str) or not re.fullmatch(r"[а-яё, -]{0,60}", role):
            raise Bad(f"{w}: адресат")
        if any(x not in FACES for x in (f0, fa, faa, fb)):
            raise Bad(f"{w}: лицо не из списка")
        if not isinstance(portal, bool) or not (tooth == "" or (isinstance(tooth, str) and TOOTH_RE.match(tooth))):
            raise Bad(f"{w}: портал или зуб")
        t = lambda x: "" if x == "" else text_ok(x, 230, w)
        out_c.append([who, role, f0, text_ok(said, 230, w), t(a), fa, t(aa), faa, t(b), fb, portal, tooth,
                      t(ra), t(rb), [text_ok(x, 600, w) for x in chain], [text_ok(x, 230, w) for x in intro], t(rule)])
    # карточки: [номер, зуб, 10 пунктов] и портрет зуба [номер, [абзац, …]]
    cards = raw.get("cards", [])
    if not isinstance(cards, list) or len(cards) > 400:
        raise Bad("cards")
    out_k = []
    for i, c in enumerate(cards):
        w = f"cards[{i}]"
        if (not isinstance(c, list) or len(c) != 3 or not isinstance(c[0], int) or isinstance(c[0], bool)
                or not 0 <= c[0] < len(out_people) or not isinstance(c[1], str) or not CARD_TOOTH_RE.match(c[1])
                or not isinstance(c[2], list) or len(c[2]) != 10):
            raise Bad(w)
        out_k.append([c[0], c[1], ["" if x == "" else text_ok(x, 600, w) for x in c[2]]])
    sums = raw.get("sums", [])
    if not isinstance(sums, list) or len(sums) > 400:
        raise Bad("sums")
    out_su = []
    for i, x in enumerate(sums):
        if (not isinstance(x, list) or len(x) != 2 or not isinstance(x[0], int) or isinstance(x[0], bool)
                or not 0 <= x[0] < len(out_people)):
            raise Bad(f"sums[{i}]")
        if not isinstance(x[1], list) or not 1 <= len(x[1]) <= 30:
            raise Bad(f"sums[{i}]: портрет зуба")
        out_su.append([x[0], [text_ok(t, 1200, f"sums[{i}]") for t in x[1]]])
    # интенсивность: {m: ["сен", …], max: [30, …], rows: [[номер, [посещено, …]]]} — только числа и названия месяцев
    inten = raw.get("inten") or {"m": [], "max": [], "rows": []}
    if not isinstance(inten, dict) or set(inten) - {"now"} != {"m", "max", "rows"}:
        raise Bad("inten")
    im, imax, irows = inten["m"], inten["max"], inten["rows"]
    if (not isinstance(im, list) or len(im) > 3 or not all(isinstance(x, str) and MONTH3_RE.fullmatch(x) for x in im)
            or not isinstance(imax, list) or len(imax) != len(im)
            or not all(isinstance(x, int) and not isinstance(x, bool) and 0 < x <= 200 for x in imax)
            or not isinstance(irows, list) or len(irows) > 400):
        raise Bad("inten: месяцы")
    out_in = []
    for i, x in enumerate(irows):
        if (not isinstance(x, list) or len(x) != 2 or not isinstance(x[0], int) or isinstance(x[0], bool)
                or not 0 <= x[0] < len(out_people) or not isinstance(x[1], list) or len(x[1]) != len(im)
                or not all(isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= imax[j] for j, v in enumerate(x[1]))):
            raise Bad(f"inten.rows[{i}]")
        out_in.append([x[0], x[1]])
    # идущий месяц (может не быть): now = {m: "дек", max: 38, rows: [[номер, записан], …]}
    now, out_now = inten.get("now"), None
    if now is not None:
        n_ok = lambda v, hi: isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= hi
        if (not isinstance(now, dict) or set(now) != {"m", "max", "rows"} or not isinstance(now["m"], str) or not MONTH3_RE.fullmatch(now["m"])
                or not n_ok(now["max"], 200) or not now["max"] or not isinstance(now["rows"], list) or len(now["rows"]) > 400
                or not all(isinstance(x, list) and len(x) == 2 and n_ok(x[0], len(out_people) - 1) and n_ok(x[1], now["max"]) for x in now["rows"])):
            raise Bad("inten.now")
        out_now = {"m": now["m"], "max": now["max"], "rows": [[x[0], x[1]] for x in now["rows"]]}
    # минуты: {m: [месяцы inten.m + текущий], start: "yyyy-mm-dd" | "", rows: [[номер, [[эфиров, СР, сек по зубу, сек не по зубу, сек не определено], …]]]}
    mins = raw.get("mins") or {"m": [], "start": "", "rows": []}
    if not isinstance(mins, dict) or not {"m", "start", "rows"} <= set(mins) <= {"m", "start", "rows", "yd", "y"}:
        raise Bad("mins")
    # вчера (МСК): yd — "yyyy-mm-dd", y — [[номер, [СР, сек по зубу, сек не по зубу, сек не определено]], …]
    myd, my = mins.get("yd", ""), mins.get("y", [])
    if (not isinstance(myd, str) or not re.fullmatch(r"(\d{4}-\d{2}-\d{2})?", myd) or not isinstance(my, list) or len(my) > 400):
        raise Bad("mins.y")
    for i, x in enumerate(my):
        if (not isinstance(x, list) or len(x) != 2 or not isinstance(x[0], int) or isinstance(x[0], bool)
                or not 0 <= x[0] < len(out_people) or not isinstance(x[1], list) or len(x[1]) != 4
                or not all(isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= (999, 10**6, 10**6, 10**6)[k] for k, v in enumerate(x[1]))):
            raise Bad(f"mins.y[{i}]")
    mm, mst, mrows = mins["m"], mins["start"], mins["rows"]
    if (not isinstance(mm, list) or len(mm) > 4 or not all(isinstance(x, str) and MONTH3_RE.fullmatch(x) for x in mm)
            or not isinstance(mst, str) or not re.fullmatch(r"(\d{4}-\d{2}-\d{2})?", mst)
            or not isinstance(mrows, list) or len(mrows) > 400):
        raise Bad("mins: месяцы")
    out_mi = []
    lim = (999, 2000, 10**6, 10**6, 10**6)
    for i, x in enumerate(mrows):
        if (not isinstance(x, list) or len(x) != 2 or not isinstance(x[0], int) or isinstance(x[0], bool)
                or not 0 <= x[0] < len(out_people) or not isinstance(x[1], list) or len(x[1]) != len(mm)
                or not all(isinstance(c, list) and len(c) == 5
                           and all(isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= lim[k] for k, v in enumerate(c))
                           for c in x[1])):
            raise Bad(f"mins.rows[{i}]")
        out_mi.append([x[0], x[1]])
    # путь: {start: "yyyy-mm-dd" | "", rows: [[номер, [день от start, …], [тренер 0–4, …]?]], talks: [[номер, день, участник, тренер, суть, тренер 0–4?, тема?]]}
    # тренер — номер (1–4 по TRAINERS в live.gs, 0 — неизвестен): только цвет точки, имён нет
    path = raw.get("path") or {"start": "", "rows": [], "talks": []}
    if not isinstance(path, dict) or set(path) != {"start", "rows", "talks"}:
        raise Bad("path")
    pst, prows, ptalks = path["start"], path["rows"], path["talks"]
    if (not isinstance(pst, str) or not re.fullmatch(r"(\d{4}-\d{2}-\d{2})?", pst) or not isinstance(prows, list) or len(prows) > 400
            or not isinstance(ptalks, list) or len(ptalks) > 5000 or (prows and not pst)):
        raise Bad("path: начало")
    whole = lambda v, hi: isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= hi
    days_of = {}
    for i, x in enumerate(prows):
        if (not isinstance(x, list) or len(x) not in (2, 3) or not whole(x[0], len(out_people) - 1) or not isinstance(x[1], list)
                or not 1 <= len(x[1]) <= 3000 or not all(whole(v, 1500) for v in x[1]) or x[1] != sorted(x[1])
                or (len(x) == 3 and (not isinstance(x[2], list) or len(x[2]) != len(x[1]) or not all(whole(v, TRAINERS) for v in x[2])))):
            raise Bad(f"path.rows[{i}]")
        days_of[x[0]] = set(x[1])
    out_pt = []
    for i, x in enumerate(ptalks):
        if (not isinstance(x, list) or len(x) not in (5, 6, 7) or not whole(x[0], len(out_people) - 1) or not whole(x[1], 1500)
                or x[1] not in days_of.get(x[0], ()) or (len(x) > 5 and not whole(x[5], TRAINERS))):
            raise Bad(f"path.talks[{i}]")
        out_pt.append([x[0], x[1], *["" if t == "" else text_ok(t, 90, f"path.talks[{i}]") for t in x[2:5]], *x[5:6],
                       *("" if t == "" else text_ok(t, 90, f"path.talks[{i}]") for t in x[6:])])
    # исследованность зуба: [номер, зуб, диагностика 0–6, калибровок 0–49, в «Исцелении» 0/1] — только числа
    prog = raw.get("prog", [])
    if not isinstance(prog, list) or len(prog) > 400:
        raise Bad("prog")
    out_pr = []
    for i, x in enumerate(prog):
        num = lambda v, hi: isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= hi
        if (not isinstance(x, list) or len(x) != 5 or not num(x[0], len(out_people) - 1) or not isinstance(x[1], str)
                or not CARD_TOOTH_RE.match(x[1]) or not num(x[2], 7) or not num(x[3], 49) or x[4] not in (0, 1)):
            raise Bad(f"prog[{i}]")
        out_pr.append(list(x))
    diag = raw.get("diag") or {"from": "", "to": "", "teeth": {}}  # нет в ответе — сайт берёт data/diag.json
    if not isinstance(diag, dict) or set(diag) != {"from", "to", "teeth"} or not isinstance(diag["teeth"], dict):
        raise Bad("diag")
    if diag["teeth"] and not all(isinstance(diag[k], str) and DAY_RE.match(diag[k]) for k in ("from", "to")):
        raise Bad("diag: даты")
    for t, x in diag["teeth"].items():
        if (not TOOTH_RE.match(t) or not isinstance(x, list) or len(x) != 3 or not isinstance(x[0], int) or not 0 < x[0] < 10000
                or not all(isinstance(w, list) and len(w) <= 5 and all(isinstance(v, str) and DIAG_WORD_RE.match(v) for v in w) for w in x[1:])):
            raise Bad(f"diag.teeth[{t}]")
    react = raw.get("react", [])
    if not isinstance(react, list) or len(react) > 80:
        raise Bad("react")
    bot = raw.get("bot")
    if not isinstance(bot, list) or len(bot) > 40:
        raise Bad("bot")
    stats = raw.get("stats") or {}
    blocks = stats.pop("blocks", {}) if isinstance(stats, dict) else {}
    if not isinstance(blocks, dict) or not all(isinstance(k, str) and re.fullmatch(r"[a-z]{2,12}", k) and isinstance(v, int) for k, v in blocks.items()):
        raise Bad("stats.blocks")
    if not isinstance(stats, dict) or set(stats) - STATS_KEYS or not all(isinstance(v, int) and 0 <= v < 10**6 for v in stats.values()):
        raise Bad("stats")
    return {
        "updated": upd,
        "people": out_people,
        "fights": out_f,
        "solo": out_s,
        "comm": out_c,
        "cards": out_k,
        "sums": out_su,
        "inten": {"m": im, "max": imax, "rows": out_in, **({"now": out_now} if out_now else {})},
        "mins": {"m": mm, "start": mst, "rows": out_mi, "yd": myd, "y": my},
        "path": {"start": pst, "rows": [x[:3] for x in prows], "talks": out_pt},
        "prog": out_pr,
        "diag": {k: diag[k] for k in ("from", "to", "teeth")},
        "react": [text_ok(x, 40, "react") for x in react],
        "bot": [text_ok(x, 130, "bot") for x in bot],
        "stats": {**stats, "blocks": blocks},
    }


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "psylive"})
    with urllib.request.urlopen(req, timeout=300) as r:  # Apps Script отвечает редиректом, urllib идёт за ним
        body = r.read().decode("utf-8", "replace")
        final = urllib.parse.urlsplit(r.geturl())
    try:
        return json.loads(body)
    except ValueError:
        pass
    # не JSON: подсказка без самой ссылки (она секрет)
    if final.netloc.startswith("accounts.google"):
        why = ("Google просит войти. В развёртывании Apps Script поставьте «У кого есть доступ: Все» "
               "и скопируйте новую ссылку /exec")
    elif "/dev" in final.path or "/edit" in final.path:
        why = "в LIVE_URL ссылка на редактор или /dev, а нужна ссылка развёртывания, которая заканчивается на /exec"
    elif not final.path.endswith("/exec") and "googleusercontent" not in final.netloc:
        why = f"ссылка ведёт не на веб-приложение ({final.netloc}); нужна ссылка развёртывания /exec"
    else:
        why = "Apps Script вернул страницу вместо данных; откройте ссылку /exec в браузере и посмотрите, что там"
    raise Bad(f"ответ не JSON: {why}")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--file", help="взять ответ из файла вместо LIVE_URL")
    ap.add_argument("--out", default=str(TARGET))
    args = ap.parse_args(argv)
    try:
        pools = load_pools()
        if args.file:
            raw = json.loads(Path(args.file).read_text(encoding="utf-8"))
        else:
            url = os.environ.get("LIVE_URL", "").strip()
            if not url:
                raise Bad("не задан LIVE_URL")
            raw = fetch(url)
        live = clean(raw, pools)
    except (Bad, OSError, ValueError, TypeError) as e:
        print(f"fetch_live: {e}. data/live.json не изменён.", file=sys.stderr)
        return 1
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)  # data/ может не быть: пустые папки git не хранит
    Path(args.out).write_text(json.dumps(live, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    act = sum(not p["old"] for p in live["people"])
    print(f"fetch_live: ок, {live['updated']}: {act} сейчас, {len(live['people']) - act} в прошлом, "
          f"{sum(len(p['q']) for p in live['people'])} фраз, {sum(len(p['b']) for p in live['people'])} точек Б, "
          f"{len(live['fights'])} перепалок, {len(live['solo'])} монологов; {live['stats']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
