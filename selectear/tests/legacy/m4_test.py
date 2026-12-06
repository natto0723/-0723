import threading,http.server,socketserver,json,sys
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1]; TAG=sys.argv[2]; ONLY=sys.argv[3:] 
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open("/tmp/m1/lib/node_modules/three/build/three.min.js","rb").read(); R={}
VPS=[("pc1280",1280,720,False),("ph844",844,390,True),("ph667",667,375,True),("portrait390",390,844,True)]
def inside(bb,w,h): return bb["x"]>=-0.5 and bb["y"]>=-0.5 and bb["x"]+bb["width"]<=w+0.5 and bb["y"]+bb["height"]<=h+0.5
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h,touch in VPS:
        if ONLY and name not in ONLY: continue
        ctx=b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1); pg=ctx.new_page(); errs=[]
        pg.on("console",lambda m: errs.append(m.text) if m.type in("error","warning") and "GPU stall" not in m.text else None); pg.on("pageerror",lambda e: errs.append("PAGEERROR "+str(e)))
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
        o={}; ck={}
        def tapel(sel_or_el):
            el=sel_or_el
            el.scroll_into_view_if_needed(); bb=el.bounding_box(); x=bb["x"]+bb["width"]/2; y=bb["y"]+bb["height"]/2
            (pg.touchscreen.tap(x,y) if touch else pg.mouse.click(x,y))
        def card(i): return pg.query_selector_all("#handRow .card")[i]
        def st(): return pg.evaluate("""()=>({open:!document.getElementById('cardDetail').hidden,pressed:document.querySelectorAll('#handRow .card[aria-pressed=true]').length,handInert:document.getElementById('hand').inert,hudInert:document.getElementById('hud').inert,cards:document.querySelectorAll('#handRow .card').length,
          kind:document.getElementById('cdKind').textContent,title:document.getElementById('cdTitle').textContent,cost:document.getElementById('cdCost').textContent,noteHidden:document.getElementById('note').hidden,noteText:document.getElementById('note').textContent,active:document.activeElement&&document.activeElement.id})""")
        def geo():
            return pg.evaluate("""()=>{const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}};const t=document.getElementById('cdText');return {panel:r('.cd-panel'),use:r('#cdUse'),back:r('#cdBack'),text:r('#cdText'),card:r('#cdCard'),textScroll:[t.scrollHeight,t.clientHeight]}}""")
        # 1) 3種を開く
        for i,(nm,kind) in enumerate([("item",0),("spell",1),("quick",2)]):
            tapel(card(kind)); pg.wait_for_timeout(450); s=st(); g=geo()
            ck[f"open_{nm}"]={"open":s["open"],"kind":s["kind"],"title":s["title"],"cost":s["cost"],"pressed":s["pressed"],"handInert":s["handInert"],"hudInert":s["hudInert"],"panel_in_viewport":inside(g["panel"],w,h),"btn_in_viewport":inside(g["use"],w,h) and inside(g["back"],w,h),"btn_h":round(min(g["use"]["height"],g["back"]["height"])),"panel":[round(g["panel"]["width"]),round(g["panel"]["height"])],"card":[round(g["card"]["width"]),round(g["card"]["height"])],"active":s["active"]}
            pg.screenshot(path=f"shots/m4_{TAG}_{name}_open_{nm}.png")
            pg.click("#cdBack") if not touch else tapel(pg.query_selector("#cdBack")); pg.wait_for_timeout(300)
            s=st(); ck[f"back_{nm}"]={"closed":not s["open"],"pressed":s["pressed"],"handInert":s["handInert"],"hudInert":s["hudInert"]}
        # 2) 暗幕タップで閉じる
        tapel(card(0)); pg.wait_for_timeout(450)
        (pg.touchscreen.tap(6,6) if touch else pg.mouse.click(6,6)); pg.wait_for_timeout(300); s=st(); ck["dim_close"]={"closed":not s["open"],"pressed":s["pressed"],"handInert":s["handInert"]}
        # 3) Escで閉じる
        tapel(card(1)); pg.wait_for_timeout(450); pg.keyboard.press("Escape"); pg.wait_for_timeout(250); s=st(); ck["esc_close"]={"closed":not s["open"],"pressed":s["pressed"],"handInert":s["handInert"],"hudInert":s["hudInert"]}
        # 4) 使用不可は何も起きない
        tapel(card(3)); pg.wait_for_timeout(400); s=st(); ck["disabled_tap"]={"open":s["open"],"pressed":s["pressed"]}
        pg.screenshot(path=f"shots/m4_{TAG}_{name}_disabled_tap.png")
        # 5) 開いた直後(250ms以内)の「使用する」は無視される
        tapel(card(2)); pg.wait_for_timeout(60)
        pg.evaluate("document.getElementById('cdUse').click()"); s1=st()
        pg.wait_for_timeout(450); s2=st(); ck["arming_ignore_use"]={"still_open_after_early_click":s1["open"] and s2["open"],"note_not_shown":s1["noteHidden"] and s2["noteHidden"]}
        # 6) Tab で閉じ込め
        seq=[]
        for _ in range(4): pg.keyboard.press("Tab"); seq.append(pg.evaluate("document.activeElement.id||document.activeElement.className"))
        ck["tab_trap"]=seq
        # 7) 使用する → 仮通知、手札はそのまま
        pg.wait_for_timeout(100); pg.evaluate("document.getElementById('cdUse').focus()")
        tapel(pg.query_selector("#cdUse")); pg.wait_for_timeout(500); s=st()
        ck["use"]={"closed":not s["open"],"cards_still":s["cards"],"pressed":s["pressed"],"noteShown":not s["noteHidden"],"noteText":s["noteText"],"handInert":s["handInert"],"hudInert":s["hudInert"]}
        pg.screenshot(path=f"shots/m4_{TAG}_{name}_use_note.png")
        pg.wait_for_timeout(2900); s=st(); ck["use"]["note_restored_hidden"]=s["noteHidden"]
        # 8) 連続タップ(ダブルタップ)でも1回だけ開いて壊れない
        c=card(0); c.scroll_into_view_if_needed(); bb=c.bounding_box(); x=bb["x"]+bb["width"]/2; y=bb["y"]+bb["height"]/2
        if touch: pg.touchscreen.tap(x,y); pg.touchscreen.tap(x,y)
        else: pg.mouse.dblclick(x,y)
        pg.wait_for_timeout(500); s=st(); ck["double_tap"]={"open":s["open"],"pressed":s["pressed"],"handInert":s["handInert"]}
        # 9) 長文
        pg.keyboard.press("Escape"); pg.wait_for_timeout(250)
        pg.evaluate("HAND_DUMMY[0].text='これは長い効果説明のテストです。'.repeat(14)+'\\n二段落目の説明が続きます。'.repeat(6)")
        tapel(card(0)); pg.wait_for_timeout(450); g=geo(); s=st()
        ck["long_text"]={"panel_in_viewport":inside(g["panel"],w,h),"btn_in_viewport":inside(g["use"],w,h) and inside(g["back"],w,h),"text_scrolls":g["textScroll"][0]>g["textScroll"][1],"scroll":g["textScroll"],"text_in_panel":inside(g["text"],w,h)}
        pg.screenshot(path=f"shots/m4_{TAG}_{name}_long_text.png")
        # 10) 開いたまま回転(縦横入れ替え)
        pg.set_viewport_size({"width":h,"height":w}); pg.wait_for_timeout(500); g=geo(); s=st()
        ck["rotate_while_open"]={"open":s["open"],"panel_in_viewport":inside(g["panel"],h,w),"btn_in_viewport":inside(g["use"],h,w) and inside(g["back"],h,w)}
        pg.screenshot(path=f"shots/m4_{TAG}_{name}_rotated_open.png")
        pg.set_viewport_size({"width":w,"height":h}); pg.wait_for_timeout(400); pg.keyboard.press("Escape"); pg.wait_for_timeout(250); s=st()
        ck["after_rotate_close"]={"closed":not s["open"],"pressed":s["pressed"],"handInert":s["handInert"],"hudInert":s["hudInert"]}
        pg.evaluate("HAND_DUMMY[0].text='表示用の仮カード。'")
        # 11) 閉じた後はMISSION 03どおり: もう一度タップで再び開く/使用不可は無反応
        tapel(card(4)); pg.wait_for_timeout(450); s=st(); ck["reopen_after_close"]={"open":s["open"],"title":s["title"]}
        pg.keyboard.press("Escape"); pg.wait_for_timeout(250)
        o["checks"]=ck; o["errors"]=errs; R[name]=o; ctx.close()
    b.close()
json.dump(R,open(f"shots/m4_{TAG}_results.json","w"),ensure_ascii=False,indent=1)
print("done")
