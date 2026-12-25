"""Generates the Rill concept screens (design/project/*.dc.html). All channels and videos are invented samples."""
import json, sys
from html import escape as e
FONT="Inter,'IBM Plex Sans Arabic',system-ui,sans-serif"; HEAD="'Inter Tight',Inter,'IBM Plex Sans Arabic',sans-serif"
L=dict(shell='#1a0f1f',bg='#f6f3ef',surf='#ffffff',ink='#1a0f1f',mut='#6c5f70',line='#e6dfdb',rose='#d92f58',on='#ffffff',warn='#8f5500',good='#0b7553',flow='#cfc4cb')
D=dict(shell='#1a0f1f',bg='#110a14',surf='#1c1221',ink='#f4ecf6',mut='#b3a1ba',line='#35263c',rose='#ff8fa3',on='#1a0f1f',warn='#f6b94e',good='#5fe0b5',flow='#4b3a53')
P={ # icon paths, 24px, stroke
'home':'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>','lib':'<path d="M5 4h4v16H5zM10.500 4h4v16h-4zM16 5l3.500-.8L22 19l-3.500.8z"/>','chan':'<circle cx="9" cy="9" r="3.500"/><path d="M3 20c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500M16 6a3 3 0 010 6M18 15c2 .7 3 2.500 3 5"/>',
'plus':'<path d="M12 5v14M5 12h14"/>','search':'<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>','filter':'<path d="M4 7h16M7 12h10M10 17h4"/>','sync':'<path d="M19 8a8 8 0 00-14 2M5 5v5h5M5 16a8 8 0 0014-2M19 19v-5h-5"/>',
'more':'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>','down':'<path d="M6 9l6 6 6-6"/>','next':'<path d="M9 6l6 6-6 6"/>','back':'<path d="M15 6l-6 6 6 6"/>','clock':'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
'heart':'<path d="M12 20s-7-4.500-7-10a4 4 0 017-2.500A4 4 0 0119 10c0 5.500-7 10-7 10z"/>','check':'<path d="M5 12l5 5 9-10"/>','star':'<path d="M12 4l2.500 5 5.500.8-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.500-.8z"/>','save':'<path d="M7 4h10v16l-5-4-5 4z"/>','out':'<path d="M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5"/>','close':'<path d="M6 6l12 12M18 6L6 18"/>','folder':'<path d="M4 6h6l2 2h8v11H4z"/>','people':'<circle cx="12" cy="8" r="4"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>','gear':'<circle cx="12" cy="12" r="3"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.500 6.500l2 2M15.500 15.500l2 2M17.500 6.500l-2 2M8.500 15.500l-2 2"/>'}
def ic(n,c='currentColor',s=22,flip=False): return f'<svg aria-hidden="true" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none{";transform:scaleX(-1)" if flip else ""}">{P[n]}</svg>'
ART={ # small drawn stand-ins for real YouTube thumbnails
'code':('#243b53','<path d="M14 18h30M20 27h44M20 36h26M14 45h38" stroke="#9fd3c7" stroke-width="4" stroke-linecap="round"/><rect x="74" y="14" width="26" height="36" rx="3" fill="#f0b429"/>'),
'graph':('#e7edf3','<path d="M28 32L56 16M28 32l28 16M56 16l28 16M56 48l28-16" stroke="#334e68" stroke-width="2.500"/><circle cx="28" cy="32" r="8" fill="#ba2525"/><circle cx="56" cy="16" r="7" fill="#334e68"/><circle cx="56" cy="48" r="7" fill="#334e68"/><circle cx="84" cy="32" r="8" fill="#2680c2"/>'),
'star':('#0f5c56','<path d="M56 8l7 14 15-4-4 15 14 7-14 7 4 15-15-4-7 14-7-14-15 4 4-15-14-7 14-7-4-15 15 4z" fill="none" stroke="#f3d9a4" stroke-width="2.500" transform="translate(0 -8)"/><circle cx="56" cy="32" r="8" fill="#f3d9a4"/>'),
'talk':('#c65d3b','<circle cx="78" cy="26" r="11" fill="#fbe3d0"/><path d="M56 63c0-14 10-21 22-21s22 7 22 21z" fill="#3e2723"/><rect x="10" y="16" width="34" height="6" rx="3" fill="#fff"/><rect x="10" y="28" width="26" height="6" rx="3" fill="#fbe3d0"/>'),
'chart':('#f7e3a1','<rect x="18" y="36" width="12" height="18" fill="#7b3f61"/><rect x="38" y="26" width="12" height="28" fill="#7b3f61"/><rect x="58" y="32" width="12" height="22" fill="#7b3f61"/><rect x="78" y="12" width="12" height="42" fill="#d6455d"/>'),
'book':('#3b3561','<path d="M56 20c-10-7-24-7-34-4v32c10-3 24-3 34 4 10-7 24-7 34-4V16c-10-3-24-3-34 4z" fill="#f4efe6"/><path d="M56 20v32" stroke="#3b3561" stroke-width="2"/>'),
'box':('#d8e8dc','<rect x="14" y="22" width="24" height="20" rx="3" fill="#2f6f4f"/><rect x="50" y="10" width="24" height="16" rx="3" fill="#e08e45"/><rect x="50" y="38" width="24" height="16" rx="3" fill="#e08e45"/><path d="M38 32h6V18h6M44 32v14h6M74 18h10v28H74" fill="none" stroke="#1d3b2c" stroke-width="2"/>')}
def art(k,st): b,s=ART[k]; return f'<svg aria-hidden="true" viewBox="0 0 112 63" preserveAspectRatio="xMidYMid slice" style="display:block;background:{b};flex:none;{st}">{s}</svg>'
AV=['#7b3f61','#0f5c56','#334e68','#a34a28','#5a4e8c','#8a6d1a']
def av(t,i,s=36): return f'<span aria-hidden="true" style="width:{s}px;height:{s}px;border-radius:50%;background:{AV[i%6]};color:#fff;display:flex;align-items:center;justify-content:center;font:600 {int(s*.4)}px {HEAD};flex:none">{t}</span>'
def page(name,title,body,c,lang='en',w=390,h=844,root=''):
    d=' dir="rtl"' if lang=='ar' else ''
    size=f'width:{w}px;height:{h}px;overflow:hidden' if w<1000 else f'width:100%;min-height:{h}px'
    open(f'project/{name}.dc.html','w').write(f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600&display=swap">
<style>
body{{margin:0}}
a{{color:inherit;text-decoration:none}}a:hover{{color:inherit}}
button,input{{font:inherit;color:inherit}}
</style>
</helmet>
<div{d} lang="{lang}" style="{size};box-sizing:border-box;position:relative;display:flex;flex-direction:column;background:{c['bg']};color:{c['ink']};font:400 13.5px/18px {FONT};{root}">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script>
</body>
</html>
''')
BTN='border:0;background:none;padding:0;cursor:pointer;'
def ib(n,label,col,flip=False,s=44): return f'<button aria-label="{label}" style="{BTN}width:{s}px;height:44px;display:flex;align-items:center;justify-content:center;color:{col};flex:none">{ic(n,flip=flip)}</button>'
T={'en':dict(nav=['Home','Library','Channels','Add'],date='Date',chan='Channel',sync='4 min',credit='Videos from YouTube',menu='More actions'),
   'ar':dict(nav=['الرئيسية','المكتبة','القنوات','إضافة'],date='التاريخ',chan='القناة',sync='4 د',credit='الفيديوهات من YouTube',menu='إجراءات أخرى')}
def top(c,on=0,lang='en',sync=None):
    t=T[lang]; a,b=('Home','HomeChannels') if lang=='en' else ('HomeArabic','HomeArabic')
    seg=''.join(f'<a href="{"Main" if f=="Home" else f}.dc.html" style="height:44px;display:flex;align-items:center"><span style="padding:5px 12px;border-radius:999px;font-weight:600;font-size:13px;{"background:#f6f3ef;color:#1a0f1f" if i==on else "color:#d9cdde"}">{x}</span></a>' for i,(x,f) in enumerate([(t['date'],a),(t['chan'],b)]))
    return f'''<header style="background:{c['shell']};color:#f4ecf6;padding-block:12px 0;padding-inline:12px 4px;height:60px;box-sizing:border-box;display:flex;align-items:center;flex:none;border-bottom:1px solid {c['line'] if c is D else c['shell']}">
<button aria-label="Switch profile or open settings" style="{BTN}width:44px;height:44px;display:flex;align-items:center">{av('M' if lang=='en' else 'م',0,32)}</button>
<nav aria-label="View by" style="display:flex">{seg}</nav><span style="flex:1"></span>
<button style="{BTN}height:44px;display:flex;align-items:center;gap:4px;color:#d9cdde;font-size:12px;white-space:nowrap">{ic('sync',s=16)}{t['sync']}</button>{ib('search','Search','#f4ecf6',s=40)}{ib('filter','Filters','#f4ecf6',s=40)}</header>'''
def chips(c,xs,on=0):
    return f'<div style="display:flex;gap:6px;padding:0 12px;height:44px;align-items:center;overflow:hidden;flex:none">'+''.join(f'<button style="{BTN}height:44px;display:flex;align-items:center;flex:none"><span style="padding:6px 12px;border-radius:999px;font-weight:500;font-size:13px;white-space:nowrap;border:1px solid {c["ink"] if i==on else c["line"]};background:{c["ink"] if i==on else c["surf"]};color:{c["bg"] if i==on else c["ink"]}">{x}</span></button>' for i,x in enumerate(xs))+'</div>'
def nav(c,on=0,lang='en'):
    t=T[lang]['nav']; fs=[('home','Main' if lang=='en' else 'HomeArabic'),('lib','Library'),('chan','Channels')]
    out=''.join(f'<a href="{f}.dc.html"{" aria-current=page".replace("page",chr(34)+"page"+chr(34)) if i==on else ""} style="flex:1;height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:12px;font-weight:{600 if i==on else 500};color:{c["ink"] if i==on else c["mut"]}">{ic(n,c["rose"] if i==on else "currentColor")}{t[i]}</a>' for i,(n,f) in enumerate(fs))
    return f'''<nav aria-label="Main" style="margin-top:auto;background:{c['surf']};border-top:1px solid {c['line']};padding:0 8px 20px;display:flex;align-items:center;flex:none;position:relative">{out}
<a href="QuickAdd.dc.html" style="flex:1.1;height:44px;margin-inline-start:6px;border-radius:10px;background:{c['rose']};color:{c['on']};display:flex;align-items:center;justify-content:center;gap:4px;font-weight:600;font-size:13.5px">{ic('plus',s=20)}{t[3]}</a></nav>'''
def row(c,k,title,meta,new=False,state='',lang='en',flow=True,watched=False):
    dot=f'<span role="img" aria-label="New" style="width:7px;height:7px;border-radius:50%;background:{c["rose"]};flex:none"></span>' if new else ''
    st=f'<span style="color:{c["good"]};font-weight:500;white-space:nowrap">{state}</span>' if state else ''
    ts='font-size:14.5px;line-height:22px' if lang=='ar' else 'font-size:13.5px;line-height:18px'
    al='right' if lang=='ar' else 'left'
    return f'''<div style="height:80px;display:flex;align-items:center;background:{c['surf']};border-bottom:1px solid {c['line']};flex:none;border-inline-start:3px solid {(c['rose'] if new else c['flow']) if flow else 'transparent'}">
<a href="Player.dc.html" style="display:flex;gap:10px;align-items:center;flex:1;min-width:0;padding-inline-start:9px">{art(k,'width:112px;height:63px;border-radius:8px')}
<span style="min-width:0;flex:1"><span dir="auto" style="{ts};font-weight:600;text-align:{al};color:{c['mut'] if watched else c['ink']};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{title}</span>
<span style="display:flex;gap:5px;align-items:center;margin-top:3px;font-size:12px;line-height:16px;color:{c['mut']};white-space:nowrap;overflow:hidden">{dot}<span dir="auto" style="overflow:hidden;text-overflow:ellipsis">{meta.split(" · ")[0].replace("<bdi>","").replace("</bdi>","")}</span><span style="flex:none">· {" · ".join(meta.split(" · ")[1:])}</span>{st}</span></span></a>{ib('more',T[lang]['menu'],c['mut'],s=40)}</div>'''
def sec(c,name,cnt,open_=True,credit='',lang='en',h=44):
    return f'<button style="{BTN}width:100%;box-sizing:border-box;height:{h}px;padding:0 12px;display:flex;align-items:center;gap:6px;text-align:start;flex:none"><span style="font:600 17px/22px {HEAD}">{name}</span><span style="font-size:12px;color:{c["mut"]}">{cnt}</span><span style="flex:1"></span><span style="font-size:12px;color:{c["mut"]}">{credit}</span>{ic("down" if open_ else ("back" if lang=="ar" else "next"),c["mut"],18)}</button>'
def fold(c,k,name,txt,lang='en'):
    return f'''<button style="{BTN}width:100%;box-sizing:border-box;height:56px;display:flex;align-items:center;gap:10px;background:{c['surf']};border-bottom:1px solid {c['line']};border-inline-start:3px solid {c['rose']};padding-inline:9px 11px;text-align:start;flex:none">
<span style="position:relative;width:112px;height:40px;flex:none">{''.join(art(x,f"position:absolute;inset-inline-start:{i*20}px;top:0;width:71px;height:40px;border-radius:6px;box-shadow:0 0 0 2px {c['surf']}") for i,x in enumerate(k))}</span><span style="flex:1;min-width:0"><span style="font-weight:600;display:block">{name}</span><span style="font-size:12px;color:{c['mut']}">{txt}</span></span>{ic('down',c['mut'],18)}</button>'''
def here(c,t): return f'<div style="height:28px;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:12px;font-weight:500;color:{c["mut"]};flex:none"><span style="width:8px;height:8px;border-radius:50%;border:2px solid {c["rose"]};flex:none"></span>{t}<span style="flex:1;height:1px;background:{c["line"]}"></span></div>'
def home(c):
    return top(c)+chips(c,['All','Tech','Religion','Business','Education','Politics'])+sec(c,'Today','14 videos, 9 unwatched',credit=T['en']['credit'])+\
    row(c,'graph','Build a RAG pipeline that cites its sources','Practical AI Lab · 2 h · 24:10',True)+\
    row(c,'code','Next.js caching, explained with one small app','Frontend Kitchen · 3 h · 18:42',True)+\
    fold(c,['chart','talk','box'],'Market Morning','4 new videos · 38 min in total')+\
    row(c,'star','Seerah, part 12: the journey to Madinah','Lantern Studies · 5 h · 41:07',True)+\
    here(c,'You were here')+\
    row(c,'box','System design: a queue that never loses a job','Whiteboard Hour · 8 h · 32:55',False,'· Saved')+\
    row(c,'talk','How I review pull requests in ten minutes','Quiet Engineer · 9 h · 11:20',False,'· ✓ Watched',watched=True)+\
    row(c,'code','GraphQL resolvers without the N+1 trap','Schema Street · 11 h · 21:33')+\
    sec(c,'Yesterday','11 videos, 6 unwatched',False)+nav(c,0)
page('Main','Home by date',home(L),L); page('HomeDark','Home by date, dark',home(D),D)
A=L; t=T['ar']
page('HomeArabic','Home in Arabic',top(A,0,'ar')+chips(A,['الكل','تقنية','الدين','الأعمال','التعليم','السياسة'])+sec(A,'اليوم','14 فيديو، 9 لم تُشاهد',credit=t['credit'],lang='ar')+
 row(A,'graph','Build a RAG pipeline that cites its sources','<bdi>Practical AI Lab</bdi> · قبل ساعتين · <bdi>24:10</bdi>',True,lang='ar')+
 row(A,'star','السيرة النبوية، الجزء 12: الطريق إلى المدينة','<bdi>دراسات الفانوس</bdi> · قبل 5 ساعات · <bdi>41:07</bdi>',True,lang='ar')+
 fold(A,['chart','talk','box'],'<bdi>صباح الأسواق</bdi>','4 فيديوهات جديدة · 38 دقيقة','ar')+
 row(A,'code','شرح التخزين المؤقت في Next.js بتطبيق صغير','<bdi>مطبخ الواجهات</bdi> · قبل 6 ساعات · <bdi>18:42</bdi>',True,lang='ar')+
 here(A,'وصلت إلى هنا')+
 row(A,'book','قواعد التجويد للمبتدئين: أحكام النون الساكنة','<bdi>بيت القرآن</bdi> · قبل 8 ساعات · <bdi>27:15</bdi>',False,'· محفوظ',lang='ar')+
 row(A,'talk','How I review pull requests in ten minutes','<bdi>Quiet Engineer</bdi> · قبل 9 ساعات · <bdi>11:20</bdi>',False,'· ✓ شوهد',lang='ar',watched=True)+
 row(A,'box','تصميم الأنظمة: طابور لا يفقد أي مهمة','<bdi>ساعة السبورة</bdi> · قبل 11 ساعة · <bdi>32:55</bdi>',lang='ar')+
 sec(A,'أمس','11 فيديو، 6 لم تُشاهد',False,lang='ar')+nav(A,0,'ar'),A,'ar')
c=L
def field(ph,c=L): return f'<label style="display:flex;align-items:center;gap:8px;height:44px;margin:0 12px;padding:0 12px;border:1px solid {c["line"]};border-radius:10px;background:{c["surf"]};color:{c["mut"]};flex:none">{ic("search",s=18)}<input aria-label="{ph}" placeholder="{ph}" style="border:0;outline:0;background:none;flex:1;min-width:0;font-size:16px"></label>'
def crow(t,i,n,m,new,open_=False): return f'<button style="{BTN}width:100%;box-sizing:border-box;height:56px;padding:0 12px;display:flex;align-items:center;gap:10px;text-align:start;background:{c["surf"]};border-bottom:{0 if open_ else 1}px solid {c["line"]};flex:none">{av(t,i)}<span style="flex:1;min-width:0"><span style="font-weight:600;display:block">{n}</span><span style="font-size:12px;color:{c["mut"]}">{m}</span></span><span style="font-weight:600;font-size:12px;color:{c["rose"]}">{new}</span>{ic("down" if open_ else "next",c["mut"],18)}</button>'
def vcard(k,t,m,new=True): return f'<a href="Player.dc.html" style="width:156px;flex:none">{art(k,"width:156px;height:88px;border-radius:8px")}<span style="display:block;margin-top:6px;font-weight:600;height:36px;overflow:hidden">{t}</span><span style="display:flex;align-items:center;gap:5px;font-size:12px;color:{c["mut"]}">{f"<span style={chr(34)}width:7px;height:7px;border-radius:50%;background:{c[chr(114)+chr(111)+chr(115)+chr(101)]}{chr(34)}></span>" if new else ""}{m}</span></a>'
page('HomeChannels','Home by channel',top(c,1)+chips(c,['All','Tech','Religion','Business','Education','Politics'])+field('Find a channel')+f'<div style="padding:6px 12px;font-size:12px;color:{c["mut"]};display:flex;justify-content:space-between;flex:none"><span>32 channels with new videos</span><span>Videos from YouTube</span></div>'+
 crow('P',0,'Practical AI Lab','Artificial Intelligence, RAG','3 new',True)+
 f'<div style="background:{c["surf"]};border-bottom:1px solid {c["line"]};padding:2px 0 12px 12px;display:flex;gap:10px;overflow:hidden;flex:none">'+vcard('graph','Build a RAG pipeline that cites its sources','2 h · 24:10')+vcard('box','Agents or workflows? A simple test','1 d · 16:28')+vcard('chart','Measuring retrieval quality','3 d · 29:01')+'</div>'+
 ''.join(crow(*x) for x in [('F',1,'Frontend Kitchen','Next.js, React','2 new'),('M',2,'Market Morning','Business','4 new'),('L',3,'Lantern Studies','Seerah','1 new'),('W',4,'Whiteboard Hour','System Design','1 new'),('S',5,'Schema Street','GraphQL','1 new')])+
 f'<button style="{BTN}height:44px;padding:0 12px;display:flex;align-items:center;gap:6px;color:{c["mut"]};font-weight:500;flex:none">168 channels with nothing new {ic("down",s=18)}</button>'+nav(c,0),c)
# Quick Add
def tchip(t,on): return f'<button aria-pressed="{str(on).lower()}" style="{BTN}height:44px;display:flex;align-items:center"><span style="display:flex;align-items:center;gap:4px;padding:7px 12px;border-radius:999px;font-weight:500;border:1px solid {c["ink"] if on else c["line"]};background:{c["ink"] if on else c["surf"]};color:{c["surf"] if on else c["ink"]}">{ic("check",s=16) if on else ""}{t}</span></button>'
page('QuickAdd','Quick Add',f'''<div style="position:absolute;inset:0;background:#2b1d31"></div>
<section style="position:relative;margin-top:auto;background:{c['bg']};border-radius:18px 18px 0 0;padding:8px 16px 28px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:center;justify-content:space-between"><h1 style="margin:0;font:600 20px/26px {HEAD}">Add to Rill</h1><a href="Main.dc.html" aria-label="Close" style="width:44px;height:44px;margin-inline-end:-10px;display:flex;align-items:center;justify-content:center">{ic('close')}</a></div>
<div style="display:flex;align-items:center;gap:8px;height:48px;padding:0 6px 0 12px;background:{c['surf']};border:1px solid {c['line']};border-radius:10px"><input aria-label="YouTube link" value="https://youtu.be/sample-link" style="border:0;outline:0;background:none;flex:1;min-width:0;font-size:16px"><button style="{BTN}height:44px;padding:0 10px;font-weight:600;color:{c['ink']}">Paste</button></div>
<div style="display:flex;gap:12px;align-items:center;background:{c['surf']};border-radius:14px;padding:10px;border:1px solid {c['line']}">{art('graph','width:128px;height:72px;border-radius:8px')}<div><div style="font-weight:600">Build a RAG pipeline that cites its sources</div><div style="font-size:12px;color:{c['mut']};margin-top:4px">Practical AI Lab · 24:10<br>Video from YouTube</div></div></div>
<div><div style="font-weight:600">Topics <span style="font-weight:400;color:{c['mut']}">optional</span></div>
<div style="display:flex;flex-wrap:wrap;gap:0 6px">{tchip('RAG',True)}{tchip('Hot Topics',True)}{tchip('AI Agents',False)}{tchip('LLMs',False)}{tchip('System Design',False)}<button style="{BTN}height:44px;padding:0 8px;display:flex;align-items:center;gap:4px;font-weight:600">{ic('search',s=18)}All topics</button></div>
<div style="font-size:12px;color:{c['mut']}">RAG comes from this channel. The rest are recent.</div></div>
<div style="background:{c['surf']};border:1px solid {c['line']};border-radius:14px;padding:0 12px">
<label style="display:flex;align-items:center;height:48px;gap:10px;border-bottom:1px solid {c['line']}">{ic('clock',c['mut'])}<span style="flex:1">Watch Later</span><input type="checkbox" checked style="width:22px;height:22px;accent-color:{c['ink']}"></label>
<label style="display:flex;align-items:center;height:48px;gap:10px;border-bottom:1px solid {c['line']}">{ic('chan',c['mut'])}<span style="flex:1">Track this channel</span><input type="checkbox" style="width:22px;height:22px;accent-color:{c['ink']}"></label>
<button style="{BTN}width:100%;height:48px;display:flex;align-items:center;gap:10px;text-align:start">{ic('more',c['mut'])}<span style="flex:1">More options<span style="display:block;font-size:12px;line-height:14px;color:{c['mut']}">Favourite, note, collection, who can see it</span></span>{ic('down',c['mut'],18)}</button></div>
<a href="Main.dc.html" style="height:50px;border-radius:10px;background:{c['rose']};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:15.5px">Save video</a>
</section>''',c)
def bar(title,right='',back=None):
    b=f'<a href="{back}.dc.html" aria-label="Back" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">{ic("back")}</a>' if back else f'<button aria-label="Switch profile or open settings" style="{BTN}width:44px;height:44px;display:flex;align-items:center">{av("M",0,32)}</button>'
    return f'<header style="background:{c["shell"]};color:#f4ecf6;height:60px;box-sizing:border-box;padding:12px 4px 0 {4 if back else 12}px;display:flex;align-items:center;flex:none">{b}<h1 style="margin:0;flex:1;font:600 20px/26px {HEAD}">{title}</h1>{right}</header>'
def tile(i,n,k): return f'<button style="{BTN}height:56px;background:{c["surf"]};border:1px solid {c["line"]};border-radius:12px;padding:0 12px;display:flex;align-items:center;gap:10px;text-align:start">{ic(i,c["mut"])}<span style="flex:1;font-weight:600">{n}</span><span style="color:{c["mut"]}">{k}</span></button>'
def trow(n,s,k,last=False): return f'<button style="{BTN}width:100%;box-sizing:border-box;height:52px;padding:0 12px;display:flex;align-items:center;gap:10px;text-align:start;border-bottom:{0 if last else 1}px solid {c["line"]}"><span style="flex:1;min-width:0"><span style="display:block;font-weight:600">{n}</span><span style="display:block;font-size:12px;line-height:15px;color:{c["mut"]};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{s}</span></span><span style="color:{c["mut"]}">{k}</span>{ic("next",c["mut"],18)}</button>'
page('Library','Library',bar('Library',ib('search','Search your library','#f4ecf6'))+f'''<main style="padding:12px;display:flex;flex-direction:column;gap:10px;min-height:0">
<button style="{BTN}height:48px;border-radius:12px;border:1px solid {c['ink']};padding:0 12px;display:flex;align-items:center;gap:10px;text-align:start">{ic('folder')}<span style="flex:1"><b style="font-weight:600">3 to sort</b> · saved without a topic</span>{ic('next',c['mut'],18)}</button>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">{tile('clock','Watch Later',18)}{tile('star','Interested',7)}{tile('heart','Favourites',42)}{tile('check','Watched',316)}</div>
<button style="{BTN}height:44px;display:flex;align-items:center;gap:6px;font-weight:600">All collections <span style="font-weight:400;color:{c['mut']}">5 custom, 2 family, Dismissed</span></button>
<div style="display:flex;align-items:center;justify-content:space-between"><h2 style="margin:0;font:600 17px/22px {HEAD}">Family topics</h2><button style="{BTN}height:44px;font-weight:600;padding:0 4px">New topic</button></div>
<div style="background:{c['surf']};border:1px solid {c['line']};border-radius:14px;overflow:hidden">{trow('Tech','Artificial Intelligence, Software Engineering, Hot Topics',284)}{trow('Religion','Quran, Hadith, Seerah, Islamic Education',131)}{trow('Politics','No subtopics',22)}{trow('Business','No subtopics',64)}{trow('Education','No subtopics',39)}{trow('Personal Development','No subtopics',27,True)}</div>
</main>'''+nav(c,1),c)
def chrow(t,i,n,m,new): return f'<div style="height:64px;display:flex;align-items:center;background:{c["surf"]};border-bottom:1px solid {c["line"]};flex:none"><button style="{BTN}flex:1;min-width:0;height:64px;padding-inline-start:12px;display:flex;align-items:center;gap:10px;text-align:start">{av(t,i,40)}<span style="flex:1;min-width:0"><span style="display:block;font-weight:600">{n}</span><span style="display:block;font-size:12px;color:{c["mut"]};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{m}</span></span><span style="font-size:12px;font-weight:600;color:{c["rose"]};white-space:nowrap">{new}</span></button>{ib("more","More actions",c["mut"])}</div>'
page('Channels','Channels',bar('Channels <span style="font:400 13.5px Inter,sans-serif;color:#d9cdde">200 tracked</span>',f'<button style="{BTN}height:44px;padding:0 12px;font-weight:600">Select</button>')+'<div style="height:10px;flex:none"></div>'+field('Search channels')+chips(c,['Latest upload','Topic','New videos','Family','Paused'])+
 ''.join(chrow(*x) for x in [('P',0,'Practical AI Lab','RAG, AI Agents · 2 h ago','3 new'),('F',1,'Frontend Kitchen','Next.js, React · 3 h ago','2 new'),('M',2,'Market Morning','Business · 4 h ago','4 new'),('L',3,'Lantern Studies','Seerah · 5 h ago','1 new'),('W',4,'Whiteboard Hour','System Design · 8 h ago','1 new'),('Q',0,'Quiet Engineer','Software Engineering · 9 h ago',''),('S',5,'Schema Street','GraphQL · 11 h ago','1 new'),('B',1,'Bayt al-Quran','Quran · yesterday',''),('T',2,'Type Safe Tales','TypeScript · 2 days ago','')])+nav(c,2),c)
def act(i,t,on=False): return f'<button style="{BTN}flex:1;height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;font-weight:500">{ic(i,c["good"] if on else c["ink"])}{t}</button>'
page('Player','Player',f'''<div style="position:relative;height:219px;flex:none;background:#000">{art('graph','width:390px;height:219px')}<span role="img" aria-label="YouTube player" style="position:absolute;left:161px;top:86px;width:68px;height:48px;border-radius:12px;background:#111;display:flex;align-items:center;justify-content:center"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff"/></svg></span></div>
<main style="padding:4px 16px 0;display:flex;flex-direction:column;gap:12px;flex:1;min-height:0">
<div style="display:flex;align-items:center;justify-content:space-between"><a href="Main.dc.html" style="height:44px;display:flex;align-items:center;gap:4px;font-weight:600;margin-inline-start:-6px">{ic('back')}Back to Today</a><span style="font-size:12px;color:{c['mut']}">Playing on YouTube’s player</span></div>
<div><h1 style="margin:0;font:600 20px/25px {HEAD}">Build a RAG pipeline that cites its sources</h1><div style="color:{c['mut']};margin-top:4px">2 hours ago · 24:10 · RAG, Hot Topics</div></div>
<div style="display:flex;align-items:center;gap:10px">{av('P',0,40)}<span style="flex:1;font-weight:600">Practical AI Lab</span><button style="{BTN}height:44px;padding:0 14px;border:1px solid {c['line']};border-radius:10px;background:{c['surf']};font-weight:600;display:flex;align-items:center;gap:5px">{ic('check',c['good'],18)}Tracked</button></div>
<button style="{BTN}height:48px;border-radius:10px;background:{c['rose']};color:#fff;font-weight:600;font-size:15.5px;flex:none">Mark watched</button>
<div style="display:flex;background:{c['surf']};border:1px solid {c['line']};border-radius:14px;flex:none">{act('save','Saved',True)}{act('heart','Favourite')}{act('folder','Topics')}{act('out','YouTube')}</div>
<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">My note <textarea style="height:66px;box-sizing:border-box;resize:none;border:1px solid {c['line']};border-radius:10px;background:{c['surf']};padding:10px 12px;font:400 16px/22px {FONT};color:{c['ink']}">Try the reranking step on our own docs. Starts at 12:30.</textarea></label>
<div><h2 style="margin:0 0 6px;font:600 17px/22px {HEAD}">More from this channel</h2><div style="margin:0 -16px;border-top:1px solid {c['line']}">{row(c,'box','Agents or workflows? A simple test','1 d · 16:28',True,flow=False)}{row(c,'chart','Measuring retrieval quality','3 d · 29:01',False,'· Saved',flow=False)}</div></div>
</main>''',c)
# Desktop
def side(i,t,on,f): return f'<a href="{f}.dc.html" style="height:44px;border-radius:10px;padding:0 12px;display:flex;align-items:center;gap:10px;font-weight:{600 if on else 500};{"background:#34233c;color:#fff" if on else "color:#d9cdde"}">{ic(i,"#ff8fa3" if on else "currentColor")}{t}</a>'
def tree(d,t,k,o=None): return f'<button style="{BTN}height:34px;padding-inline:{12+d*16}px 12px;display:flex;align-items:center;gap:6px;color:#d9cdde;text-align:start">{ic("down" if o else "next",s=14) if o is not None else "<span style=width:14px></span>".replace("width:14px",chr(34)+"width:14px"+chr(34))}<span style="flex:1">{t}</span><span style="font-size:12px;color:#a996b0">{k}</span></button>'
def dc(k,t,m,tag,new=False,st=''): return f'''<article style="background:{c['surf']};border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(26,15,31,.06),0 6px 16px rgba(26,15,31,.05)"><a href="Player.dc.html" style="display:block">{art(k,'width:100%;aspect-ratio:16/9;height:auto')}<span style="display:block;padding:10px 12px 0;font:600 15.5px/20px {FONT};height:40px;overflow:hidden">{t}</span></a><div style="padding:6px 2px 6px 12px;display:flex;align-items:center;gap:6px;font-size:12px;color:{c['mut']}">{f'<span role="img" aria-label="New" style="width:7px;height:7px;border-radius:50%;background:{c["rose"]};flex:none"></span>' if new else ''}<span style="flex:1;min-width:0"><span style="display:flex;white-space:nowrap"><span style="overflow:hidden;text-overflow:ellipsis">{m.split(" · ")[0]}</span><span style="flex:none;padding-inline-start:4px">· {" · ".join(m.split(" · ")[1:])}</span></span><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-weight:500;color:{c['good']}">{st}</b>{tag}</span></span>{ib('more','More actions',c['mut'])}</div></article>'''
G='display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px'
page('Desktop','Home on desktop',f'''<div style="display:flex;min-height:900px;align-items:stretch">
<aside style="width:236px;flex:none;box-sizing:border-box;background:{c['shell']};color:#f4ecf6;padding:16px 12px;display:flex;flex-direction:column;gap:4px">
<div style="font:700 24px/30px {HEAD};padding:0 12px 10px;display:flex;align-items:center;gap:8px"><svg aria-hidden="true" width="18" height="26" viewBox="0 0 18 26" fill="none" stroke="#ff8fa3" stroke-width="3" stroke-linecap="round"><path d="M9 2c-9 7 9 13 0 22"/></svg>Rill</div>
<a href="QuickAdd.dc.html" style="height:44px;border-radius:10px;background:{c['rose']};color:#fff;font-weight:600;display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:8px">{ic('plus',s=20)}Add video or channel</a>
{side('home','Home',True,'Main')}{side('lib','Library',False,'Library')}{side('chan','Channels',False,'Channels')}
<div style="font-size:12px;color:#a996b0;padding:14px 12px 4px">Family topics</div>
{tree(0,'Tech',284,True)}{tree(1,'Artificial Intelligence',142,True)}{tree(2,'RAG',38)}{tree(2,'AI Agents',51)}{tree(2,'LLMs',27)}{tree(1,'Software Engineering',118,False)}{tree(1,'Hot Topics',24)}{tree(0,'Religion',131,False)}{tree(0,'Business',64)}{tree(0,'Education',39)}
<span style="flex:1"></span><button style="{BTN}height:44px;padding:0 12px;display:flex;align-items:center;gap:10px;color:#d9cdde;font-weight:500">{ic('gear')}Settings</button>
<button style="{BTN}height:48px;padding:0 8px;display:flex;align-items:center;gap:10px;color:#f4ecf6;font-weight:600">{av('M',0,32)}Mona{ic('down',s=16)}</button></aside>
<main style="flex:1;min-width:0;padding:16px 24px 32px">
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px"><div style="display:flex;border:1px solid {c['line']};border-radius:999px;background:{c['surf']};padding:3px"><span style="padding:8px 16px;border-radius:999px;background:{c['ink']};color:#fff;font-weight:600">Date</span><a href="HomeChannels.dc.html" style="padding:8px 16px;font-weight:600">Channel</a></div>
<label style="flex:1;min-width:220px;display:flex;align-items:center;gap:8px;height:44px;padding:0 14px;box-sizing:border-box;border:1px solid {c['line']};border-radius:10px;background:{c['surf']};color:{c['mut']}">{ic('search',s=18)}<input aria-label="Search your library" placeholder="Search your videos, channels, topics and notes" style="border:0;outline:0;background:none;flex:1;min-width:0;font-size:15px"></label>
<button style="{BTN}height:44px;display:flex;align-items:center;gap:6px;color:{c['mut']}">{ic('sync',s=16)}Updated 4 min ago</button><button style="{BTN}height:44px;padding:0 14px;border:1px solid {c['line']};border-radius:10px;background:{c['surf']};font-weight:600;display:flex;align-items:center;gap:6px">{ic('filter',s=18)}Filters</button></div>
<div style="display:flex;align-items:baseline;gap:8px;margin:20px 0 12px"><h1 style="margin:0;font:600 20px/26px {HEAD}">Today</h1><span style="color:{c['mut']}">14 videos, 9 unwatched</span><span style="flex:1"></span><span style="font-size:12px;color:{c['mut']}">Videos from YouTube</span></div>
<div style="{G}">{dc('graph','Build a RAG pipeline that cites its sources','Practical AI Lab · 2 h · 24:10','RAG, Hot Topics',True)}{dc('code','Next.js caching, explained with one small app','Frontend Kitchen · 3 h · 18:42','Next.js',True)}{dc('chart','What the rate decision means for savers','Market Morning · 4 h · 9:48','Business',True)}{dc('star','Seerah, part 12: the journey to Madinah','Lantern Studies · 5 h · 41:07','Seerah',True)}</div>
<div style="display:flex;align-items:center;gap:8px;margin:20px 0 16px;color:{c['mut']};font-weight:500"><span style="width:8px;height:8px;border-radius:50%;border:2px solid {c['rose']}"></span>You were here<span style="flex:1;height:2px;background:{c['flow']}"></span></div>
<div style="{G}">{dc('box','System design: a queue that never loses a job','Whiteboard Hour · 8 h · 32:55','System Design',st='Saved · ')}{dc('talk','How I review pull requests in ten minutes','Quiet Engineer · 9 h · 11:20','Software Engineering',st='✓ Watched · ')}{dc('code','GraphQL resolvers without the N+1 trap','Schema Street · 11 h · 21:33','GraphQL')}{dc('book','Tajweed for beginners: the silent noon','Bayt al-Quran · 12 h · 27:15','Quran')}</div>
<button style="{BTN}margin-top:20px;width:100%;height:48px;border-top:1px solid {c['line']};display:flex;align-items:center;gap:8px;text-align:start"><span style="font:600 17px/22px {HEAD}">Yesterday</span><span style="color:{c['mut']}">11 videos, 6 unwatched</span><span style="flex:1"></span>{ic('next',c['mut'],18)}</button>
</main></div>''',c,w=1300,h=900)
rows=[['Main','HomeChannels','QuickAdd','Library'],['Channels','Player','HomeArabic','HomeDark'],['Desktop']]
names=dict(Main='Home by date',HomeChannels='Home by channel',QuickAdd='Quick Add',Library='Library',Channels='Channels',Player='Player',HomeArabic='Home in Arabic',HomeDark='Home, dark',Desktop='Home on desktop')
boards={}
for r,ns in enumerate(rows):
    for i,n in enumerate(ns): boards[n+'.dc.html']=dict(x=i*470,y=r*964,w=1300 if n=='Desktop' else 390,h=900 if n=='Desktop' else 844,title=names[n],is_interactive=True,**({'expand':'fill'} if n=='Desktop' else {}))
json.dump({"v":3,"createdOnFiles":{"v":1,"at":"2026-12-25T04:00:00Z"},"title":"Rill mobile screens","launch":{"view":"canvas"},"pages":[],"boards":boards,"order":list(boards),
 "notes":{"sample":{"x":0,"y":-560,"w":620,"text":"Phase 1 screens for review. Every channel, video and count here is invented sample content, and the drawings stand in for real YouTube thumbnails. Press Play on any screen to tap through the main navigation."}},"designSystems":[]},open('project/canvas.json','w'),indent=1)
