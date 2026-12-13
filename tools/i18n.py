"""Multi-language helper for the static site.
Pages keep EN + RU as sibling elements (<tag lang="en">..</tag><tag lang="ru">..</tag>).
  python tools/i18n.py extract   -> i18n/strings_en.json  {id: {"en": html, "ru": html}}
  python tools/i18n.py inject    -> adds <tag lang="xx"> siblings after each RU element, from i18n/strings_xx.json
                                    (also data-xx-* attributes and data-title-xx). Idempotent: old xx siblings are replaced.
"""
import json, re, sys, hashlib, glob, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTRA = ["uk", "pl", "de", "nl", "fr", "es", "zh"]
PAGES = sorted(glob.glob(os.path.join(ROOT, "*.html")))

def element_end(s, start, tag):
    """index just after the closing tag of the element starting at s[start] (balanced on same tag name)."""
    pat = re.compile(r"<(/?)%s\b[^>]*?(/?)>" % re.escape(tag), re.I)
    depth = 0
    for m in pat.finditer(s, start):
        if m.group(1): depth -= 1
        elif not m.group(2): depth += 1
        if depth == 0: return m.end()
    raise ValueError("unbalanced <%s> at %d" % (tag, start))

OPEN = re.compile(r'<([a-zA-Z0-9]+)(\s[^>]*?)?\slang="en"([^>]*)>')

def pairs(s):
    """yield (en_start, en_end, ru_start, ru_end, tag) for EN elements directly followed by an RU sibling."""
    pos = 0
    while True:
        m = OPEN.search(s, pos)
        if not m: return
        tag = m.group(1); st = m.start()
        if tag.lower() == "html": pos = m.end(); continue
        en = element_end(s, st, tag)
        ws = re.match(r"\s*", s[en:]).end()
        rm = re.match(r'<%s(\s[^>]*?)?\slang="ru"[^>]*>' % tag, s[en + ws:])
        if not rm: pos = en; continue
        rs = en + ws; re_ = element_end(s, rs, tag)
        yield st, en, rs, re_, tag
        pos = re_

def inner(s, a, b):
    o = s.index(">", a) + 1; c = s.rindex("<", a, b)
    return s[o:c]

def key(en): return hashlib.sha1(en.strip().encode("utf-8")).hexdigest()[:12]

ATTR = re.compile(r'\sdata-en-([a-z-]+)="([^"]*)"')
TITLE = re.compile(r'\sdata-title-en="([^"]*)"')

def extract():
    out = {}
    for p in PAGES:
        s = open(p, encoding="utf-8").read()
        for a, b, c, d, tag in pairs(s):
            en = inner(s, a, b); ru = inner(s, c, d)
            out.setdefault(key(en), {"en": en.strip(), "ru": ru.strip()})
        for m in ATTR.finditer(s):
            out.setdefault(key(m.group(2)), {"en": m.group(2), "ru": ""})
        for m in TITLE.finditer(s):
            out.setdefault(key(m.group(1)), {"en": m.group(1), "ru": ""})
    json.dump(out, open(os.path.join(ROOT, "i18n", "strings_en.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("strings:", len(out), "chars:", sum(len(v["en"]) for v in out.values()))

def inject():
    tr = {l: json.load(open(os.path.join(ROOT, "i18n", "strings_%s.json" % l), encoding="utf-8")) for l in EXTRA
          if os.path.exists(os.path.join(ROOT, "i18n", "strings_%s.json" % l))}
    langs = [l for l in EXTRA if l in tr]
    missing = 0
    for p in PAGES:
        s = open(p, encoding="utf-8").read()
        # drop previously injected extra-language siblings
        for l in EXTRA:
            while True:
                m = re.search(r'\s*<([a-zA-Z0-9]+)(\s[^>]*?)?\slang="%s"[^>]*>' % l, s)
                if not m or m.group(1).lower() == "html": break
                st = m.start(); tagst = s.index("<", st)
                s = s[:st] + s[element_end(s, tagst, m.group(1)):]
        res = []; last = 0
        for a, b, c, d, tag in pairs(s):
            k = key(inner(s, a, b))
            ru_el = s[c:d]; o = ru_el.index(">") + 1; cl = ru_el.rindex("<")
            open_tag = ru_el[:o]
            add = ""
            for l in langs:
                t = tr[l].get(k)
                if t is None: missing += 1; t = inner(s, a, b)
                add += open_tag.replace('lang="ru"', 'lang="%s"' % l, 1) + t + "</%s>" % tag
            res.append(s[last:d] + add); last = d
        s = "".join(res) + s[last:]
        # attributes
        def attr_sub(m):
            name, val = m.group(1), m.group(2); k = key(val); extra = ""
            for l in langs:
                extra += ' data-%s-%s="%s"' % (l, name, tr[l].get(k, val).replace('"', "&quot;"))
            return m.group(0) + extra
        for l in EXTRA: s = re.sub(r'\sdata-%s-[a-z-]+="[^"]*"' % l, "", s)
        for l in EXTRA: s = re.sub(r'\sdata-title-%s="[^"]*"' % l, "", s)
        s = ATTR.sub(attr_sub, s)
        s = TITLE.sub(lambda m: m.group(0) + "".join(' data-title-%s="%s"' % (l, tr[l].get(key(m.group(1)), m.group(1)).replace('"', "&quot;")) for l in langs), s)
        open(p, "w", encoding="utf-8").write(s)
    print("injected", langs, "missing:", missing)

{"extract": extract, "inject": inject}[sys.argv[1]]()
