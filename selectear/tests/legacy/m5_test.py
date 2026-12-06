import threading,http.server,socketserver,json,sys
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1]; TAG=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open("/tmp/m1/lib/node_modules/three/build/three.min.js","rb").read(); R={}
VPS=[("pc1280",1280,720,False),("ph844",844,390,True),("ph667",667,375,True),("portrait390",390,844,True)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h,touch in VPS:
        ctx=b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1); pg=ctx.new_page(); errs=[]
        pg.on("console",lambda m: errs.append(m.text) if m.type in("error","warning") and "GPU stall" not in m.text else None); pg.on("pageerror",lambda e: errs.append("PAGEERROR "+str(e)))
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
        tap=lambda x,y:(pg.touchscreen.tap(x,y) if touch else pg.mouse.click(x,y))
        S=lambda: pg.evaluate("window.__studio.sel()")
        def hud(): return pg.evaluate("[...document.querySelectorAll('.frame.is-sel')].map(f=>f.dataset.ui)")
        scr=pg.evaluate("window.__studio.screen()")
        names=["frame-ally-0","frame-ally-1","frame-ally-2","frame-enemy-0","frame-enemy-1","frame-enemy-2"]
        ck={}; per=[]
        def reach(i):
            pt=scr[i]
            for y in range(int(pt["y"]-60),int(pt["fy"]+10),6):
                t=pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.tagName}",[pt["x"],y])
                if t!="CANVAS": continue
                tap(pt["x"],y); pg.wait_for_timeout(150)
                if S()["index"]==i:
                    tap(pt["x"],y); pg.wait_for_timeout(150)   # 解除して初期化
                    return (pt["x"],y)
            return None
        P=[reach(i) for i in range(6)]; ck["reach_points"]=P
        for i in range(6): scr[i]["fx"],scr[i]["fy"]=P[i] if P[i] else (scr[i]["fx"],scr[i]["fy"])
        tap(w*0.5,h*0.3); pg.wait_for_timeout(150)
        for i,pt in enumerate(scr):
            top="CANVAS#"; reach=True; pt=dict(pt); pt["x"],pt["y"]=pt["fx"],pt["fy"]
            r={"i":i,"pt":[round(pt["x"]),round(pt["y"])],"top":top,"reachable_head":bool(reach)}
            x,y=(pt["x"],pt["y"]) if reach else (pt["fx"],pt["fy"])
            r["tapped_at"]="head" if reach else "foot"; r["foot_top"]=pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return e?(e.tagName+'#'+e.id):null}",[pt["fx"],pt["fy"]])
            tap(x,y); pg.wait_for_timeout(250); s=S(); r["sel"]=s["index"]; r["ringOwner"]=s["ringOwner"]; r["rings"]=s["ringsInScene"]; r["hud"]=hud(); r["hud_match"]=(hud()==[names[i]] and s["index"]==i and s["ringOwner"]==i)
            per.append(r)
            if i==2 or i==5: pg.screenshot(path=f"shots/m5_{TAG}_{name}_sel{i}.png")
        ck["per_actor"]=per
        # 切替/解除
        a=scr[0]; tap(a["fx"],a["fy"]); pg.wait_for_timeout(200); tap(a["fx"],a["fy"]); pg.wait_for_timeout(200); s=S(); ck["retap_deselect"]={"sel":s["index"],"rings":s["ringsInScene"],"hud":hud()}
        tap(scr[3]["fx"],scr[3]["fy"]); pg.wait_for_timeout(200); tap(scr[4]["fx"],scr[4]["fy"]); pg.wait_for_timeout(200); s=S(); ck["switch"]={"sel":s["index"],"rings":s["ringsInScene"],"hud":hud()}
        # 空白(画面上部中央付近の空き)
        tap(w*0.5,h*0.30); pg.wait_for_timeout(200); s=S(); ck["blank_tap"]={"sel":s["index"],"vis":s["visible"],"hud":hud()}
        # 詳細表示中: 選択しておいて、詳細を開き、背後のキャラ位置タップで誤選択しないこと
        tap(scr[3]["fx"],scr[3]["fy"]); pg.wait_for_timeout(200)
        c=pg.query_selector_all("#handRow .card")[0]; bb=c.bounding_box(); tap(bb["x"]+bb["width"]/2,bb["y"]+bb["height"]/2); pg.wait_for_timeout(450)
        before=S()["index"]; opened=pg.evaluate("!document.getElementById('cardDetail').hidden")
        pg.screenshot(path=f"shots/m5_{TAG}_{name}_detail_open.png")
        pg.evaluate("document.querySelector('#view canvas').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:%f,clientY:%f}))"%(scr[0]["fx"],scr[0]["fy"]))
        s=S(); ck["detail_open_direct_canvas_click"]={"opened":opened,"before":before,"after":s["index"]}
        # 実タップ(暗幕に当たり、詳細が閉じるだけ)
        pg.wait_for_timeout(300); tap(6,6); pg.wait_for_timeout(300); s=S(); ck["detail_open_real_tap_on_dim"]={"closed":pg.evaluate("document.getElementById('cardDetail').hidden"),"sel_after":s["index"]}
        # 手札カードをタップしても3D選択は変わらない/手札の選択は従来どおり
        ck["hand_pressed_after_close"]=pg.evaluate("document.querySelectorAll('#handRow .card[aria-pressed=true]').length")
        # 使用不可カード
        c=pg.query_selector_all("#handRow .card")[3]; bb=c.bounding_box(); tap(bb["x"]+bb["width"]/2,bb["y"]+bb["height"]/2); pg.wait_for_timeout(300)
        ck["disabled_card"]={"detail":pg.evaluate("!document.getElementById('cardDetail').hidden"),"pressed":pg.evaluate("document.querySelectorAll('#handRow .card[aria-pressed=true]').length")}
        # 連打
        for _ in range(5): tap(scr[1]["fx"],scr[1]["fy"])
        pg.wait_for_timeout(300); s=S(); ck["rapid"]={"sel":s["index"],"rings":s["ringsInScene"]}
        tap(scr[2]["fx"],scr[2]["fy"]); pg.wait_for_timeout(200)
        # 回転
        pg.set_viewport_size({"width":h,"height":w}); pg.wait_for_timeout(600); s=S(); ck["rotate"]={"sel":s["index"],"hud":hud()}
        pg.screenshot(path=f"shots/m5_{TAG}_{name}_rotated.png")
        pg.set_viewport_size({"width":w,"height":h}); pg.wait_for_timeout(500)
        o={"checks":ck,"errors":errs}; R[name]=o; ctx.close()
    b.close()
json.dump(R,open(f"shots/m5_{TAG}_results.json","w"),ensure_ascii=False,indent=1); print("done")
