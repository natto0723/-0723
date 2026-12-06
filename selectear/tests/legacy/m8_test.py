import threading,http.server,socketserver,json,sys
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1]; TAG=sys.argv[2]; ONLY=sys.argv[3:]
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open("/tmp/m1/lib/node_modules/three/build/three.min.js","rb").read(); R={}
VPS=[("pc1280",1280,720,False),("ph844",844,390,True),("ph667",667,375,True),("portrait390",390,844,True)]
def close(a,b,e=0.02): return abs(a-b)<=e
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h,touch in VPS:
        if ONLY and name not in ONLY: continue
        ctx=b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1); pg=ctx.new_page(); errs=[]
        pg.on("console",lambda m: errs.append(m.text) if m.type in("error","warning") and "GPU stall" not in m.text and "ERR_FAILED" not in m.text else None); pg.on("pageerror",lambda e: errs.append("PAGEERROR "+str(e)))
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
        tap=lambda x,y:(pg.touchscreen.tap(x,y) if touch else pg.mouse.click(x,y))
        E=lambda s,a=None: pg.evaluate(s,a) if a is not None else pg.evaluate(s)
        MV=lambda: E("({pos:window.__studio.mv.pos(),cur:window.__studio.mv.cur(),busy:window.__studio.mv.busy(),sel:window.__studio.sel().index,vis:window.__studio.mv.rangeVisible()})")
        scr=E("window.__studio.screen()"); ck={}
        def sel_ally(i):
            s=scr[i]
            for y in range(int(s["y"]-60),int(s["fy"]+10),6):
                if E("([x,y])=>(document.elementFromPoint(x,y)||{}).tagName",[s["x"],y])!="CANVAS": continue
                tap(s["x"],y); pg.wait_for_timeout(150)
                if E("window.__studio.sel().index")==i: return True
            return False
        def floor_tap(x,z):
            c=x if isinstance(x,list) else [(x,z)]
            for (a,bz) in c:
                q=E("([x,z])=>window.__studio.mv.toScreen(x,z)",[a,bz]); top=E("([x,y])=>(document.elementFromPoint(x,y)||{}).tagName",[q["x"],q["y"]])
                if top!="CANVAS": continue
                tap(q["x"],q["y"]); q["at"]=[a,bz]; return q
            return None
        import math
        JS="""(()=>{const o=[],W=innerWidth,H=innerHeight;for(let xi=-56;xi<3;xi++)for(let zi=-24;zi<25;zi++){const x=xi*0.25,z=zi*0.25,q=window.__studio.mv.toScreen(x,z);
          if(!(q.x>=2&&q.x<=W-2&&q.y>=2&&q.y<=H-2))continue;const e=document.elementFromPoint(q.x,q.y);if(!e||e.tagName!=="CANVAS")continue;if(window.__studio.mv.spriteAt(q.x,q.y)!==-1)continue;o.push([x,z])}return o})()"""
        def regrid(): return [tuple(g) for g in E(JS)]
        GRID=regrid()
        ck["reachable_floor_points"]=len(GRID)
        HOME=E("window.__studio.mv.home()")
        def find(pred,n=1):
            c=[g for g in regrid() if pred(g)]; return c[:n] if n!=1 else (c[len(c)//2:len(c)//2+1] if c else [])
        def D(g,h): return math.hypot(g[0]-h["x"],g[1]-h["z"])
        def far_from_others(g,i,gap=1.4):
            P=MV()['pos']; return all(math.hypot(g[0]-P[j]['x'],g[1]-P[j]['z'])>gap for j in range(6) if j!=i)
        # UI(折りたたみ)
        r0=E("(()=>{const b=document.getElementById('tuneBtn').getBoundingClientRect();const p=document.getElementById('tunePanel');return {btn:[b.x,b.y,b.width,b.height],panelHidden:p.hidden}})()")
        ck["ui_initial"]={"collapsed":r0["panelHidden"],"btn_min_h":round(r0["btn"][3]),"btn_in_view":r0["btn"][0]>=0 and r0["btn"][1]>=0}
        # 味方選択→範囲表示
        ck["select_a0"]=sel_ally(0); m=MV(); ck["range_only_selected"]=m["vis"]
        pg.screenshot(path=f"shots/m8_{TAG}_{name}_range_a0.png")
        # 移動(範囲内)
        res={}
        cm=find(lambda g:1.5<D(g,HOME[0])<3.6 and g[0]<-1.5 and far_from_others(g,0))
        for tx,tz,key in [(cm[0][0],cm[0][1],"in_range_a0")] if cm else [(0,0,"in_range_a0")]:
            q=floor_tap(tx,tz) if cm else None
            if q is None: res[key]="unreachable(tap point covered by UI)"; continue
            pg.wait_for_timeout(90); mid=MV()["cur"][0]; pg.wait_for_timeout(450); m=MV()
            res[key]={"dest":m["pos"][0],"cur":m["cur"][0],"busy":m["busy"],"mid_x":round(mid["x"],2),"mid_between":min(-4.6,tx)<mid["x"]<max(-4.6,tx),"sel":m["sel"],"ok":close(m["pos"][0]["x"],tx,.06) and close(m["pos"][0]["z"],tz,.06) and close(m["cur"][0]["x"],tx,.06) and not m["busy"] and m["sel"]==0}
        ck["move"]=res
        # リング・マーカーの追従
        st=E("window.__studio.sel()"); sc=E("window.__studio.screen()")[0]; mk=st["markRect"]
        ck["follow"]={"ringOwner":st["ringOwner"],"marker_x_diff":round(mk[0]+mk[2]/2-sc["x"],1),"marker_above_head":round(sc["ty"]-(mk[1]+mk[3]),1)}
        pg.screenshot(path=f"shots/m8_{TAG}_{name}_after_move.png")
        # 選び直し(範囲内で別の位置)
        q=floor_tap(find(lambda g:0.5<D(g,HOME[0])<3.6 and abs(g[0]-MV()["pos"][0]["x"])>0.8 and g[0]<-1.5 and far_from_others(g,0),n=1) or [(0,0)],0); pg.wait_for_timeout(450); m=MV(); ck["retarget"]={"reachable":q is not None,"dest":m["pos"][0] if q else None,"sel":m["sel"]}
        # 重なる目的地(a1 の初期位置のすぐ近く)→移動せず選択維持
        before=MV()["pos"][0]; q=floor_tap(find(lambda g:0.5<D(g,HOME[1])<1.1 and D(g,HOME[0])<3.8,n=1) or [(0,0)],0); pg.wait_for_timeout(450); m=MV()
        ck["overlap_reject"]={"at":(q or {}).get("at"),"sel_after":m["sel"],"reachable":q is not None,"unmoved":m["pos"][0]==before,"sel_kept":m["sel"]==0}
        # 範囲外(円の外)→解除
        q=floor_tap(find(lambda g:D(g,HOME[0])>4.4 and g[0]<-1,n=1) or [(0,0)],0); pg.wait_for_timeout(300); m=MV(); ck["outside_circle_deselect"]={"reachable":q is not None,"sel":m["sel"]}
        # 境界を越える(円は十分大きくして a2)
        E("document.getElementById('tuneBtn').click()"); 
        E("(()=>{const r=document.getElementById('tuR2');r.value=10;r.dispatchEvent(new Event('input',{bubbles:true}))})()")
        E("document.getElementById('tuneBtn').click()")
        ok2=sel_ally(2); before2=MV()["pos"][2]
        q=floor_tap(find(lambda g:g[0]>1.0 and D(g,HOME[2])<9,n=1) or [(0,0)],0); pg.wait_for_timeout(350); m=MV()
        ck["enemy_side_reject"]={"at":(q or {}).get("at"),"sel_after":m["sel"],"sel_a2":ok2,"reachable":q is not None,"unmoved":m["pos"][2]==before2,"deselected":m["sel"]==-1}
        # 境界の手前(x=-0.5)は可 / x=-0.2 は不可
        ok2=sel_ally(2); q=floor_tap(find(lambda g:-0.9<g[0]<-0.4 and D(g,HOME[2])<9 and far_from_others(g,2),n=1) or [(0,0)],0); pg.wait_for_timeout(450); m=MV()
        ck["boundary_inside"]={"reachable":q is not None,"dest":m["pos"][2],"sel":m["sel"]}
        poly=E("window.__studio.mv.region(2)"); xs=[p[0] for p in poly["poly"]]; zs=[p[1] for p in poly["poly"]]
        ck["region_a2_r10"]={"max_x":round(max(xs),3),"min_x":round(min(xs),3),"min_z":round(min(zs),3),"max_z":round(max(zs),3),"clipped":poly["clipped"]}
        # 敵選択→範囲なし/地面タップで解除/移動しない
        s4=scr[3]; ok=False
        for y in range(int(s4["y"]-40),int(s4["fy"]),6):
            tap(s4["x"],y); pg.wait_for_timeout(120)
            if E("window.__studio.sel().index")==3: ok=True; break
        v=MV()["vis"]; before=MV()["pos"][3]; q=floor_tap(find(lambda g:g[0]>2 and far_from_others(g,3),n=1) or [(0,0)],0); pg.wait_for_timeout(300); m=MV()
        ck["enemy_select"]={"at":(q or {}).get("at"),"sel_after":m["sel"],"selected":ok,"no_range_shown":not any(x for x in v if x),"ground_tap_deselects":m["sel"]==-1,"enemy_unmoved":m["pos"][3]==before,"reachable":q is not None}
        # 全員表示
        E("document.getElementById('tuneBtn').click()"); E("document.getElementById('tuAll').click()"); ck["all_ranges"]=MV()["vis"]
        pg.screenshot(path=f"shots/m8_{TAG}_{name}_panel_all.png")
        E("document.getElementById('tuAll').click()")
        # 値を小さくして現在位置が範囲外でも強制移動しない
        sel_ally(0); cm2=find(lambda g:1.0<D(g,HOME[0])<3.6 and g[0]<-1.5 and far_from_others(g,0)); 
        if cm2: floor_tap(cm2[0][0],cm2[0][1]); pg.wait_for_timeout(450)
        pos0=MV()["pos"][0]
        E("(()=>{const r=document.getElementById('tuR0');r.value=0.5;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300); m=MV()
        rd=E("document.getElementById('tuRead').textContent")
        ck["shrink_no_force"]={"unmoved":m["pos"][0]==pos0,"cur_unmoved":close(m["cur"][0]["x"],pos0["x"]),"moveOf":E("window.__studio.mv.moveOf(0)"),"readout_has_outside_note":"範囲外" in rd,"readout":rd}
        # 保存→再読込
        pg.reload(); pg.wait_for_timeout(2500); ck["persist"]={"a0":E("window.__studio.mv.moveOf(0)"),"a1":E("window.__studio.mv.moveOf(1)")}
        # JSON 書き出し/読み込み/不正
        E("document.getElementById('tuneBtn').click()"); E("document.getElementById('tuExp').click()"); js=E("document.getElementById('tuJson').value")
        E("document.getElementById('tuJson').value=JSON.stringify({version:1,move:{a0:7.3,a1:99,zz:3,a2:'x'}})"); E("document.getElementById('tuImp').click()")
        ck["json"]={"export":json.loads(js),"after_import":[E("window.__studio.mv.moveOf(0)"),E("window.__studio.mv.moveOf(1)"),E("window.__studio.mv.moveOf(2)")],"msg":E("document.getElementById('tuMsg').textContent")}
        E("document.getElementById('tuJson').value='{bad'"); E("document.getElementById('tuImp').click()"); ck["json"]["bad_msg"]=E("document.getElementById('tuMsg').textContent")
        # 位置初期化(設定は不変)・設定初期化(位置は不変)
        sel_ally(1); q=floor_tap(find(lambda g:g[0]<-6 and far_from_others(g,1) and D(g,HOME[1])<9,n=1) or [(0,0)],0); pg.wait_for_timeout(450); moved=MV()["pos"][1]
        mv_before=[E("window.__studio.mv.moveOf(%d)"%i) for i in range(3)]
        E("document.getElementById('tuPos').click()"); pg.wait_for_timeout(100); m=MV()
        ck["pos_reset"]={"moved_before":q is not None and moved!=m["pos"][1] or q is None,"all_home":m["pos"]==E("window.__studio.mv.home()"),"settings_unchanged":[E("window.__studio.mv.moveOf(%d)"%i) for i in range(3)]==mv_before}
        E("document.getElementById('tuRst').click()"); first=E("document.getElementById('tuRst').textContent"); E("document.getElementById('tuRst').click())".replace("))",")")) if False else E("document.getElementById('tuRst').click()")
        ck["settings_reset"]={"first_click_label":first,"values":[E("window.__studio.mv.moveOf(%d)"%i) for i in range(3)]}
        pg.reload(); pg.wait_for_timeout(2500); ck["settings_reset"]["after_reload"]=[E("window.__studio.mv.moveOf(%d)"%i) for i in range(3)]
        # カード詳細表示中: 調整UIは操作不可・地面タップで移動しない
        E("document.getElementById('tuneBtn').click()"); c=pg.query_selector_all("#handRow .card")[0]; bb=c.bounding_box(); tap(bb["x"]+bb["width"]/2,bb["y"]+bb["height"]/2); pg.wait_for_timeout(450)
        sel_ok=E("!document.getElementById('cardDetail').hidden"); inert=E("document.getElementById('tuneUI').inert")
        E("document.querySelector('#view canvas').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:300,clientY:300}))")
        ck["detail_open"]={"open":sel_ok,"tune_inert":inert,"unchanged_sel":MV()["sel"]}
        pg.keyboard.press("Escape"); pg.wait_for_timeout(250); ck["detail_open"]["inert_restored"]=not E("document.getElementById('tuneUI').inert")
        # 回転(選択して移動範囲表示のまま)
        E("document.getElementById('tuneBtn').click()"); sel_ally(0); pg.set_viewport_size({"width":h,"height":w}); pg.wait_for_timeout(600)
        st=E("window.__studio.sel()"); sc=E("window.__studio.screen()")[0]; mk=st["markRect"]
        ck["rotate"]={"sel":st["index"],"marker_x_diff":round(mk[0]+mk[2]/2-sc["x"],1),"range_visible":MV()["vis"][0]}
        pg.screenshot(path=f"shots/m8_{TAG}_{name}_rotated.png"); pg.set_viewport_size({"width":w,"height":h})
        R[name]={"checks":ck,"errors":errs}; ctx.close()
    # 動きを減らす
    ctx=b.new_context(viewport={"width":1280,"height":720},reduced_motion="reduce"); pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e))); pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
    pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
    scr=pg.evaluate("window.__studio.screen()"); s=scr[0]
    for y in range(int(s["y"]-60),int(s["fy"]+10),6):
        if pg.evaluate("([x,y])=>(document.elementFromPoint(x,y)||{}).tagName",[s["x"],y])!="CANVAS": continue
        pg.mouse.click(s["x"],y); pg.wait_for_timeout(150)
        if pg.evaluate("window.__studio.sel().index")==0: break
    q=pg.evaluate("window.__studio.mv.toScreen(-2.4,2.2)"); pg.mouse.click(q["x"],q["y"]); pg.wait_for_timeout(60)
    R["reduced_motion"]={"cur":pg.evaluate("window.__studio.mv.cur()[0]"),"busy":pg.evaluate("window.__studio.mv.busy()"),"errors":errs}
    ctx.close(); b.close()
json.dump(R,open(f"shots/m8_{TAG}_results.json","w"),ensure_ascii=False,indent=1); print("done")
