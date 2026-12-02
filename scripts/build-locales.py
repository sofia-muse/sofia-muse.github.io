"""Generate complete static language editions, sharing assets and behavior."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
translations = {'ru': {}, 'he': {}}
for line in (ROOT / 'localization/translations.tsv').read_text(encoding='utf-8').splitlines():
    if not line.strip():
        continue
    key, ru, he = line.split('|')
    for lang, value in (('ru', ru), ('he', he)):
        if key in translations[lang]:
            raise ValueError(f'Duplicate translation: {key}')
        translations[lang][key] = value

translations['uk'] = json.loads((ROOT / 'localization/uk.json').read_text(encoding='utf-8'))
missing = set(translations['ru']) - set(translations['uk'])
if missing:
    raise ValueError(f'Missing Ukrainian translations: {sorted(missing)}')

template = (ROOT / 'localization/index.en.html').read_text(encoding='utf-8')
template = template.replace('<nav aria-label="Main navigation">', '<div class="header-tools"><nav aria-label="Main navigation">')
template = template.replace('    </nav>\n  </header>', '''    </nav>
    <div class="header-options"><div class="language-switcher" role="group" aria-label="Language" dir="ltr">
      <select id="language-select" aria-label="Language">
        <option value="en">English</option>
        <option value="uk">Українська</option>
        <option value="ru">Русский</option>
        <option value="he">עברית</option>
      </select>
      <a href="/" hreflang="en" lang="en" data-language="en">English</a>
      <a href="/uk/" hreflang="uk" lang="uk" data-language="uk">Українська</a>
      <a href="/ru/" hreflang="ru" lang="ru" data-language="ru">Русский</a>
      <a href="/he/" hreflang="he" lang="he" data-language="he">עברית</a>
    </div>
    <div class="theme-control"><button id="theme-toggle" type="button" role="switch" aria-label="Night theme" aria-checked="false" hidden><span class="theme-sun" aria-hidden="true">☀</span><span class="theme-moon" aria-hidden="true">☾</span><span class="theme-thumb" aria-hidden="true"></span></button><span class="visually-hidden" id="theme-status" role="status" aria-live="polite"></span></div></div></div>
  </header>''')
template = template.replace('<script src="/site-common.js', '<script src="/locales.js" defer></script>\n  <script src="/site-common.js')

template = template.replace('<meta property="og:type"', '<meta property="og:locale" content="LOCALE_VALUE">\n  <meta property="og:type"')
template = template.replace('<link rel="stylesheet"', '''<link rel="alternate" hreflang="en" href="/">
  <link rel="alternate" hreflang="ru" href="/ru/">
  <link rel="alternate" hreflang="uk" href="/uk/">
  <link rel="alternate" hreflang="he" href="/he/">
  <link rel="alternate" hreflang="x-default" href="/">
  <link rel="stylesheet"''', 1)
for marker in ('class="email-link"', 'class="wordmark"', 'class="key-label"', 'class="layer-mark"', 'class="layer-index"', 'class="project-number"', 'class="stack-no"', 'id="demo-request"', 'id="demo-response"', 'id="demo-premium"'):
    template = template.replace(marker, marker + ' dir="ltr"')
template = re.sub(r'<code(?![^>]*dir=)', '<code dir="ltr"', template)
# Navigation describes the four primary destinations on every language edition.
template=template.replace('<a href="#services">Services</a>','<a href="/">Home</a>',1)
template=re.sub(r'(<a class="(?:header-brand|wordmark)"[^>]*href=")#main',r'\1/',template)


def text_translation(match, lang, isolate=False):
    raw = match.group(0)
    key = html.unescape(raw).strip()
    if key not in translations[lang]:
        if lang == 'he' and isolate and (re.search('[A-Za-z]', key) or re.fullmatch(r'\d{4}[–-]\d{4}', key)) and '\n' not in key:
            return raw[:len(raw)-len(raw.lstrip())] + '<bdi dir="ltr">' + html.escape(key, quote=False) + '</bdi>' + raw[len(raw.rstrip()):]
        return raw
    value = html.escape(translations[lang][key], quote=False)
    if lang == 'he' and isolate:
        # Isolate Latin technology names inside Hebrew prose without mirroring them.
        value = re.sub(r'(?:\.NET|[A-Za-z][A-Za-z0-9.#/+\-]*)(?:[ \t]+[A-Za-z][A-Za-z0-9.#/+\-]*)*', lambda m: '<bdi dir="ltr">' + m.group(0) + '</bdi>', value)
    return raw[:len(raw)-len(raw.lstrip())] + value + raw[len(raw.rstrip()):]

pages = [{'route':'/','template':None,'features':['home','rooftop','city','guide','story']}] + json.loads((ROOT/'localization/pages.json').read_text(encoding='utf-8'))
def localized(lang,route):
    return ('/' if lang=='en' else '/'+lang+'/') + route.lstrip('/')
(ROOT/'insurance-demo.js').write_text("'use strict';\n(() => {\n"+(ROOT/'demo-model.mjs').read_text(encoding='utf-8').replace('export function','function')+'\n'+re.sub(r'^import[^\n]*\n','',(ROOT/'demo-ui.js').read_text(encoding='utf-8'))+'\n})();',encoding='utf-8')
urls=[]
legacy={}
for page in pages:
    route=page['route']
    page_template=template
    features=set(page['features'])
    if route != '/':
        fragment=(ROOT/'localization'/page['template']).read_text(encoding='utf-8')
        for identifier in re.findall(r'id="([^"]+)"',fragment):
            legacy[identifier]=route
        if 'primary' in features:
            main='<main id="main" class="primary-page" tabindex="-1">'+fragment+'</main>'
        else:
            current_title=re.search(r'<h1[^>]*>(.*?)</h1>',fragment,re.S)[1]
            parent_url,parent_label=('/projects/','Projects') if route.startswith('/projects/') else ('/','Home')
            main='<main id="main" class="case-main wrap" tabindex="-1"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="'+parent_url+'">'+parent_label+'</a><span aria-hidden="true"> / </span><span aria-current="page">'+current_title+'</span></nav>'+fragment+'<p class="case-contact"><a class="button primary" href="/contact/">Contact Sofia</a></p></main>'
        page_template=re.sub(r'<main\b.*?</main>',lambda m:main,page_template,flags=re.S)
        page_template=re.sub(r'<title>.*?</title>','<title>'+html.escape(page['title'])+'</title>',page_template)
        for attr,value in [('name="description"',page['description']),('property="og:description"',page['description']),('property="og:title"',page['title'])]:
            page_template=re.sub(r'(<meta '+attr+r' content=")[^"]*',lambda m:m[1]+html.escape(value,quote=True),page_template)
    # Load only the controller for the scene or interaction on this page.
    assets={
        'guide':['guide.js','drone-face.js'],
        'rooftop':['rooftop-character.js','rooftop-character.css','rooftop-clouds.css'],
        'desk':['desk-reading.js','desk-reading.css'],
        'bench':['bench-character.js','bench-character.css'],
        'city':['city-motion.js'],
        'story':['story-motion.js'],
        'walkthrough':['project-walkthrough.js'],
        'freelance':['freelance.js']
    }
    for feature,names in assets.items():
        if feature not in features:
            for name in names:
                page_template=re.sub(r'<(?:script|link)[^>]*src="/'+re.escape(name)+r'[^"]*"[^>]*></script>','',page_template)
                page_template=re.sub(r'<link[^>]*href="/'+re.escape(name)+r'[^"]*"[^>]*>','',page_template)
    if not features.intersection({'rooftop','desk','bench'}):
        page_template=re.sub(r'<link[^>]*href="/layer-rig\.css[^"]*"[^>]*>','',page_template)
    if 'guide' not in features:
        page_template=re.sub(r'<aside class="portfolio-guide".*?</aside>','',page_template,flags=re.S)
    scripts=[]
    if 'client' in features:scripts=['case-study.js','motion-stories.js']
    if 'insurance' in features:scripts=['portfolio-depth.js','motion-stories.js','insurance-demo.js']
    page_template=page_template.replace('</head>',''.join('<script src="/'+name+'?v=pages-52" defer></script>' for name in scripts)+'</head>')
    page_template=re.sub(r'href="#contact" data-service-choice="([^"]+)"',lambda m:'href="/contact/?service='+m[1]+'" data-service-choice="'+m[1]+'"',page_template)
    destinations={'services':'/','work':'/projects/','about':'/about/','contact':'/contact/'}
    for identifier,destination in destinations.items():
        page_template=page_template.replace('href="#'+identifier+'"','href="'+('' if route==destination else destination)+'#'+identifier+'"')
    active='/' if route=='/' else ('/projects/' if route.startswith('/projects/') else route)
    def active_navigation(match):
        nav=match[0]
        target='href="'+active+'"'
        # The first-level links use these exact destinations, while page anchors stay local.
        if active=='/':nav=nav.replace('href="/"','href="/" aria-current="page"',1)
        elif active=='/projects/':nav=nav.replace('href="/projects/#work"','href="/projects/#work" aria-current="page"',1).replace('href="#work"','href="#work" aria-current="page"',1)
        elif active=='/about/':nav=nav.replace('href="/about/#about"','href="/about/#about" aria-current="page"',1).replace('href="#about"','href="#about" aria-current="page"',1)
        elif active=='/contact/':nav=nav.replace('href="/contact/#contact"','href="/contact/#contact" aria-current="page"',1).replace('href="#contact"','href="#contact" aria-current="page"',1)
        return nav
    page_template=re.sub(r'<nav aria-label="Main navigation">.*?</nav>',active_navigation,page_template,flags=re.S)
    if 'gallery' not in page['features']:
        page_template=re.sub(r'<dialog id="screenshot-dialog".*?</dialog>','',page_template,flags=re.S)
        page_template=re.sub(r'<(?:script|link)[^>]*(?:gallery\.js|gallery\.css)[^>]*>(?:</script>)?','',page_template)
    for lang in ('en', 'uk', 'ru', 'he'):
        source = page_template.replace('<html lang="en">', f'<html lang="{lang}" dir="{"rtl" if lang == "he" else "ltr"}">')
        source = source.replace('HOME_URL',localized(lang,'/'))
        if route != '/':
            source = source.replace('class="wordmark" href="#main"','class="wordmark" href="'+localized(lang,'/')+'#main"')
        canonical = 'https://sofia-muse.github.io' + localized(lang, route)
        urls.append(canonical)
        source = re.sub(r'(<link rel="alternate" hreflang="([^"]+)" href=")[^"]*', lambda m: m[1]+'https://sofia-muse.github.io'+localized('en' if m[2]=='x-default' else m[2],route), source)
        source = re.sub(r'href="(/(?:projects/(?:[^/]+/)?|about/|contact/|privacy/|accessibility/|cv/))([?#][^"]*)?"',lambda m:'href="'+localized(lang,m[1])+(m[2] or '')+'"',source)
        source = source.replace('href="/"','href="'+localized(lang,'/')+'"').replace('href="/#services"','href="'+localized(lang,'/')+'#services"')
        source = re.sub(r'(<a href=")[^"]*(" hreflang="(en|uk|ru|he)" lang=)', lambda m: m[1]+localized(m[3],route)+m[2], source)
        source = source.replace('</head>', f'  <link rel="canonical" href="{canonical}">\n  <meta property="og:url" content="{canonical}">\n</head>')
        source = source.replace('LOCALE_VALUE', {'en':'en_US','uk':'uk_UA','ru':'ru_RU','he':'he_IL'}[lang])
        source = source.replace(f'data-language="{lang}"', f'data-language="{lang}" aria-current="page"')
        source = source.replace(f'<option value="{lang}">', f'<option value="{lang}" selected>')
        if lang != 'en':
            head, body = source.split('<body>', 1)
            head = re.sub(r'(?<=>)[^<>]+(?=<)', lambda m: text_translation(m, lang), head)
            body = re.sub(r'(?<=>)[^<>]+(?=<)', lambda m: text_translation(m, lang, isolate=True), body)
            source = head + '<body>' + body
            def attribute_translation(m):
                key = html.unescape(m.group(2))
                return m.group(1) + html.escape(translations[lang].get(key, key), quote=True) + m.group(3)
            source = re.sub(r'((?:aria-label|alt|content|placeholder|data-caption)=")([^\"]*)(")', attribute_translation, source)
        # Visible quotation marks are separate from the exact, approved quote text.
        def quote_feedback(match):
            opening, inner, closing = match.groups()
            marks = ('«', '»') if lang in ('ru', 'uk') and 'lang="he"' not in opening else ('“', '”')
            inner = re.sub(r'(<p[^>]*>)', lambda m: m[1]+'<span class="quote-mark" aria-hidden="true">'+marks[0]+'</span>', inner, count=1)
            end = inner.rfind('</p>')
            if end >= 0:
                inner = inner[:end]+'<span class="quote-mark" aria-hidden="true">'+marks[1]+'</span>'+inner[end:]
            return opening+inner+closing
        source = re.sub(r'(<blockquote\b[^>]*>)(.*?)(</blockquote>)', quote_feedback, source, flags=re.S)
        dest = ROOT / localized(lang, route).strip('/')
        dest.mkdir(parents=True, exist_ok=True)
        (dest / 'index.html').write_text('\n'.join(line.rstrip() for line in source.splitlines())+'\n', encoding='utf-8')

dictionary = json.dumps(translations, ensure_ascii=False)
(ROOT / 'locales.js').write_text("'use strict';\n(() => {\n const dictionaries = " + dictionary + ";\n const dictionary = dictionaries[document.documentElement.lang] || {};\n window.portfolioI18n = {t: text => dictionary[text] || text};\n document.querySelectorAll('[data-language]').forEach(link => link.addEventListener('click', () => {\n  const destination = new URL(link.href);\n  destination.hash = window.location.hash;\n  link.href = destination.href;\n }));\n})();\n", encoding="utf-8")
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+url+'</loc></url>' for url in urls)+'</urlset>',encoding='utf-8')
legacy.update({'work':'/projects/#work','about':'/about/#about','contact':'/contact/#contact','services':'/#services','notes':'/projects/#work','skills':'/#services','skill-insight':'/#services','skills-map':'/#services','project-feedback':'/#project-feedback','production-platforms':'/projects/client-dashboard/'})
(ROOT/'legacy-anchors.js').write_text("'use strict';(()=>{const routes="+json.dumps(legacy)+";function redirect(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}if(!id||document.getElementById(id)||!routes[id])return;const lang=document.documentElement.lang;const route=routes[id];const target=new URL((lang==='en'?'':'/'+lang)+route+(route.includes('#')?'':'#'+encodeURIComponent(id)),location.href);const theme=document.documentElement.dataset.themePreference;if(theme==='day'||theme==='night')target.searchParams.set('theme',theme);location.replace(target.href);}redirect();addEventListener('hashchange',redirect);})();",encoding='utf-8')
print(f'Generated {len(urls)} localized pages and sitemap.')
