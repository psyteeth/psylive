#!/usr/bin/env python3
"""Собирает data/map.json для karta.html: кто до какой техники дошёл.

Источник — таблица участников (только чтение): «Калибровки», «Карточки», «Путь», «Участники».
Запуск (ключи берутся из psybot/.env):
    cd ~/aider-test/psybot && .venv/bin/python ../psylive/scripts/build_map.py ../psylive/data/map.json
Новая техника = новая строка в STATIONS. В файл попадают только ники сайта с показом «да».
"""
import datetime as dt
import json
import re
import sys

# id, название на карте, по каким словам узнаём в калибровке (порядок утверждает владелец)
STATIONS = [
    ("diag", "Диагностика", r"диагност|метавселенн|перепись"),
    ("spaj", "Все СП / АЖ", r"вс[её] (сп|аж)"),
    ("ochl", "ОЧЛ", r"\bочл\b|отчуждённ\w+ част"),
    ("dofa", "Дофаминовая ID", r"дофаминов"),
    ("zub", "Зачем зуб", r"зачем нуж\w+ (писька|зуб)"),
    ("zalupa", "Сокровенная залупа", r"сокровенная залупа"),
    ("put", "Путь лоха / путь героя", r"путь (лоха|героя)"),
    ("pyh", "Пыхтение Д. / угроза эго", r"пыхтение дракона"),
    ("obraz", "Образ эго, т.\u00a0А + угроза эго", r"образ эго|т\.а ?\+ ?угроза эго|^угроза эго"),
    ("pole", "Поле невыносимости, эго задето", r"поле невыносимости|эго задето"),
    ("razdr", "ТСО: раздражение и чмошничество, тревога, дефект", r"раздражение|чмошничеств|тревога и переживани"),
]
PASSPORTS = [{"after": "zalupa", "t": "паспорт зуба"}, {"after": "razdr", "t": "паспорт коммуникации"}]
# две боковые зоны станции (левая, правая)
BRANCHES = {"put": ["Путь лоха", "Путь героя"], "pyh": ["Пыхтение дракона", "Угроза эго"], "obraz": ["Образ эго", "т.А + угроза эго"], "pole": ["Поле невыносимости и растоптанности", "Эго задето"], "razdr": ["Раздражение и чмошничество", "Тревога и переживание"]}
# зона по названию последней калибровки на станции; подошли обе или ни одной — средняя
BR_RX = {"put": (r"путь лоха", r"путь героя"), "pyh": (r"пыхтение", r"угроза эго"), "obraz": (r"образ эго", r"угроза эго"), "pole": (r"поле невыносимости", r"эго задето"), "razdr": (r"раздражение|чмошничеств", r"тревога")}
OWN = {"pole", "razdr"}  # узнаются по названию; пометка «т.А + угроза эго» в них не означает станцию obraz
# поле карточки заполнено — техника пройдена, даже если калибровки с датой нет
CARD = {"spaj": ("все_СП", "все_АЖ"), "ochl": ("ОЧЛ",), "dofa": ("дофаминовая_ID",), "zub": ("зачем_зуб",), "zalupa": ("залупа",), "put": ("путь_лоха_героя",), "obraz": ("эго_образ",)}
SEASON = dt.date(2026, 12, 1)  # маршрут начался в декабре; более ранние калибровки засчитаны, но человечка вперёд не двигают
AT_START = {"Эсмеральда"}  # стоят на старте без диагностики (решил владелец 26.12.2026)
SIDE = [(r"\bмуж(?!чин)", "муж"), (r"мужчин|отношени", "мужчина"), (r"мам", "мама"), (r"пап|отец|отц", "папа"), (r"отверженност", "отверженность"), (r"страх", "страх потерять"), (r"деньг", "деньги")]


def day(s):
    m = re.match(r"\s*(\d\d)\.(\d\d)(?:\.(\d{4}))?", s or "")
    if not m:
        return None
    y = int(m[3] or 2026)
    return dt.date(y, int(m[2]), int(m[1]))


def match(title, tech):
    t = title.lower()
    ids = [i for i, _, rx in STATIONS if re.search(rx, t)]
    if OWN & set(ids):
        return [i for i in ids if i in OWN]
    if "угроза эго" in (tech or "").lower() and "obraz" not in ids:
        ids.append("obraz")
    if (tech or "").strip() == "ОЧЛ" and "ochl" not in ids:
        ids.append("ochl")
    return ids


def rows(sh, tab):
    v = sh.worksheet(tab).get_all_values()
    return [dict(zip(v[0], r)) for r in v[1:]]


def build(sh):
    order = [s[0] for s in STATIONS]
    cal, cards, path = rows(sh, "Калибровки"), rows(sh, "Карточки"), rows(sh, "Путь")
    people, hidden = [], 0
    for u in rows(sh, "Участники"):
        tg, nick = u["ник_tg"].strip(), u["персонаж"].strip()
        if not tg.startswith("@") or not nick or u.get("статус", "").strip() == "ушёл":
            continue
        if u["показ_на_сайте"].strip().lower() != "да":
            hidden += 1
            continue
        same = lambda r: r["ник_tg"].strip().lower() == tg.lower()
        done, dates, names, tso = {}, {}, {}, []
        for r in filter(same, cal):
            d = day(r["дата"])
            if r["техника"].strip() == "то_самое_ощущение" and d:
                tso.append(d)
            for i in match(r["название"], r["техника"]):
                if d and (i not in dates or d >= dates[i]):
                    dates[i], names[i] = d, r["название"].lower()
                done.setdefault(i, "")
        for r in filter(same, cards):
            for i, f in CARD.items():
                if all(r.get(x, "").strip() and "уточнить" not in r[x].lower() for x in f):
                    done.setdefault(i, "")
            if r.get("точка_А", "").strip() and "уточнить" not in r["точка_А"].lower():
                done.setdefault("diag", "")
        for i, d in dates.items():
            done[i] = d.strftime("%d.%m")
        main = [i for i in order if i in dates and dates[i] >= SEASON]
        at = main[-1] if main else ("diag" if "diag" in done else "")
        if not at:  # диагностику ещё не прошёл — на карту не ставим
            if nick not in AT_START:
                continue
            at = "start"
        if at == "diag":  # прошли только диагностику — собираются на старте
            at = "start"
        last = max((dates[i] for i in main), default=SEASON)
        side, back = [], last  # back — когда последний раз был на пути: тема станции в «Пути» тоже возвращает на линию
        for r in filter(same, path):
            d, t = day(r["дата"]), r["тема"].strip()
            if not d or d <= last or r["тренер"].strip() != "Антон" or r["на_сайт"].strip().lower() != "да" or not t:
                continue
            if match(t, ""):
                back = max(back, d)
                continue
            if re.search(r"угроза эго|смайлик", t.lower()):
                continue
            label = next((n for rx, n in SIDE if re.search(rx, t.lower())), None) or re.split(r"[:,.«]", t)[0].strip().lower()[:24] or "своя тема"
            side.append([label, d.strftime("%d.%m"), t])
        side = sorted((x for x in side if day(x[1]) > back), key=lambda x: day(x[1]))
        side = [x for k, x in enumerate(side) if not k or side[k - 1][0] != x[0]]  # одна и та же тема подряд — одна точка
        hit = [bool(re.search(rx, names.get(at, ""))) for rx in BR_RX.get(at, ())]
        br = hit.index(True) + 1 if sum(hit) == 1 else 0
        people.append({"n": nick, "g": "m" if u["пол"].strip().lower().startswith("м") else "f", "at": at, **({"br": br} if br else {}), "done": done, "side": side, "tso": [d.strftime("%d.%m") for d in sorted(tso)]})
    return {"updated": dt.date.today().isoformat(), "stations": [{"id": i, "t": t, **({"br": BRANCHES[i]} if i in BRANCHES else {})} for i, t, _ in STATIONS], "passports": PASSPORTS, "people": people}, hidden


if __name__ == "__main__":
    sys.path.insert(0, ".")
    from dotenv import load_dotenv
    load_dotenv(".env")
    import gspread
    from bot import config
    raw = config.GOOGLE_SERVICE_ACCOUNT_JSON
    info = json.loads(raw) if raw.strip().startswith("{") else json.load(open(raw))
    out, hidden = build(gspread.service_account_from_dict(info).open_by_key(config.PARTICIPANTS_SPREADSHEET_ID))
    json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
    print(f"{len(out['people'])} человечков, скрыто показом «нет»: {hidden}")
    for p in out["people"]:
        k = [s["id"] for s in out["stations"]]
        gap = [i for i in k[: k.index(p["at"]) if p["at"] in k else 0] if i not in p["done"]]
        print(f"{p['n']:15} {p['at']:7} пропуски {gap} в сторону {[x[0] for x in p['side']]} ТСО {p['tso']}")
