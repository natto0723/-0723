import threading,http.server,socketserver,json,sys,math
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1]; TAG=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open("/tmp/m1/lib/node_modules/three/build/three.min.js","rb").read(); OUT={}
VPS=[("pc1280",1280,720,False),("ph844",844,390,True),("ph667",667,375,True),("portrait390",390,844,True)]
def ov(a,b): return not (a[0]+a[2]<=b[0] or b[0]+b[2]<=a[0] or a[1]+a[3]<=b[1] or b[1]+b[3]<=a[1])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h,touch in VPS:
        ctx=b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1); pg=ctx.new_page(); errs=[]
        pg.on("console",lambda m: errs.append(m.text) if m.type in("error","warning") and "GPU stall" not in m.text else None); pg.on("pageerror",lambda e: errs.append("PAGEERROR "+str(e)))
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
        tap=lambda x,y:(pg.touchscreen.tap(x,y) if touch else pg.mouse.click(x,y))
        S=lambda: pg.evaluate("window.__studio.sel()"); HS=lambda: pg.evaluate("window.__studio.handStow()")
        scr=pg.evaluate("window.__studio.screen()"); C={}
        def select(i):   # 頭・胴のあたりでキャンバスに当たる点をタップして選択(既に選択中なら何もしない)
            if S()["index"]==i: return True
            pt=scr[i]
            for y in range(int(pt["y"]-60),int(pt["fy"]+10),6):
                t=pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.tagName}",[pt["x"],y])
                if t!="CANVAS": continue
                tap(pt["x"],y); pg.wait_for_timeout(900)
                if S()["index"]==i: return True
            return False
        def clear():
            tap(w*.5,h*.12); pg.wait_for_timeout(1000)
        h0=HS(); C["initial"]={"state":h0["state"],"btnVisible":h0["btnVisible"],"handVis":h0["handVisibility"],"count":h0["count"]}
        old_hand=h0["handRect"]
        # 1) 味方選択→収納
        ok=select(0); pg.wait_for_timeout(1000); h1=HS()
        C["ally_select_stow"]={"selected":ok,"state":h1["state"],"btnVisible":h1["btnVisible"],"handVis":h1["handVisibility"],"handTop":h1["handRect"][1],"viewH":h,"btn":h1["btnRect"],"label":h1["label"]}
        pg.screenshot(path=f"shots/m10_{TAG}_{name}_stowed.png")
        # 2) ボタンが他UIと重ならない(HUD枠・味方枠・調整ボタン・敵枠)
        rects=pg.evaluate("[...document.querySelectorAll('.frame,#tuneBtn,#title,#gA,#gE')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.id||e.dataset.ui||e.className]})")
        bt=h1["btnRect"]; C["btn_overlap_hud"]=[r[4] for r in rects if r[2]>0 and ov(bt,r[:4])]
        C["btn_in_viewport"]=bool(bt[0]>=0 and bt[1]>=0 and bt[0]+bt[2]<=w and bt[1]+bt[3]<=h); C["btn_h_ge_44"]=bt[3]>=44
        # 3) 収納中に元の手札の位置にある足元をタップできる(別の味方へ切替)
        a1=scr[1]; top=pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return e?(e.tagName+'#'+e.id):null}",[a1["fx"],a1["fy"]])
        in_old=a1["fx"]>=old_hand[0] and a1["fx"]<=old_hand[0]+old_hand[2] and a1["fy"]>=old_hand[1] and a1["fy"]<=old_hand[1]+old_hand[3]
        tap(a1["fx"],a1["fy"]); pg.wait_for_timeout(1000); s=S(); h2=HS()
        C["foot_tap_in_old_hand_area"]={"foot":[round(a1["fx"]),round(a1["fy"])],"inside_old_hand_rect":in_old,"top":top,"sel_after":s["index"],"state":h2["state"]}
        # 4) 収納後の移動操作: 元の手札矩形の内側の床で、範囲内・重なりなしの点へ
        pg.evaluate("window.__studio.mv")  # noqa
        sel_i=S()["index"]
        cand=pg.evaluate("""([i,hr])=>{const mv=window.__studio.mv,hm=mv.home()[i],out=[];for(let dx=-4;dx<=4;dx+=.5)for(let dz=-4;dz<=4;dz+=.5){const x=hm.x+dx,z=hm.z+dz;if(!mv.inRange(i,x,z)||mv.tooClose(i,x,z))continue;const q=mv.toScreen(x,z);if(q.x<4||q.y<4||q.x>innerWidth-4||q.y>innerHeight-4)continue;if(mv.spriteAt(q.x,q.y)>=0)continue;const e=document.elementFromPoint(q.x,q.y);if(!e||e.tagName!=='CANVAS')continue;const inh=q.x>=hr[0]&&q.x<=hr[0]+hr[2]&&q.y>=hr[1]&&q.y<=hr[1]+hr[3];out.push([q.x,q.y,x,z,inh])}out.sort((a,b)=>(b[4]-a[4]));return out.slice(0,1)}""".replace("hr[","hr_[").replace("([i,hr])","([i,hr_])"),[sel_i,old_hand])
        mv0=pg.evaluate("window.__studio.mv.cur()")[sel_i]
        if cand:
            x,y,wx,wz,inh=cand[0]; tap(x,y); pg.wait_for_timeout(600); mv1=pg.evaluate("window.__studio.mv.cur()")[sel_i]
            C["move_after_stow"]={"candidate_inside_old_hand_rect":inh,"from":[round(mv0["x"],2),round(mv0["z"],2)],"to":[round(mv1["x"],2),round(mv1["z"],2)],"target":[round(wx,2),round(wz,2)],"moved":math.hypot(mv1["x"]-wx,mv1["z"]-wz)<0.05,"state":HS()["state"],"sel":S()["index"]}
        else: C["move_after_stow"]={"error":"no candidate"}
        pg.screenshot(path=f"shots/m10_{TAG}_{name}_after_move.png")
        # 5) ボタンで一時表示 → 選択維持 → もう一度で収納
        bb=HS()["btnRect"]; tap(bb[0]+bb[2]/2,bb[1]+bb[3]/2); pg.wait_for_timeout(1000); h3=HS(); s=S()
        hr=h3["handRect"]; C["peek"]={"state":h3["state"],"sel":s["index"],"handVis":h3["handVisibility"],"handBottomGap":h-(hr[1]+hr[3]),"btn":h3["btnRect"],"btn_overlaps_hand":ov(h3["btnRect"],hr),"label":h3["label"],
            "hand_overlaps_hud":pg.evaluate("[...document.querySelectorAll('.frame')].filter(f=>{const a=f.getBoundingClientRect(),b=document.getElementById('hand').getBoundingClientRect();return !(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)}).map(f=>f.dataset.ui)"),
            "btn_overlaps_hud":[r[4] for r in pg.evaluate("[...document.querySelectorAll('.frame,#tuneBtn')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.id||e.dataset.ui]})") if ov(h3["btnRect"],r[:4])]}
        pg.screenshot(path=f"shots/m10_{TAG}_{name}_peek.png")
        # 6) 一時表示中: カード詳細の開閉
        cards=pg.query_selector_all("#handRow .card"); cb=cards[0].bounding_box(); tap(cb["x"]+cb["width"]/2,cb["y"]+cb["height"]/2); pg.wait_for_timeout(500)
        det=pg.evaluate("({open:!document.getElementById('cardDetail').hidden,btnInert:document.getElementById('handBtn').inert,handInert:document.getElementById('hand').inert,sel:window.__studio.sel().index})")
        pg.screenshot(path=f"shots/m10_{TAG}_{name}_detail.png")
        tap(6,6); pg.wait_for_timeout(1000)
        det2=pg.evaluate("({open:!document.getElementById('cardDetail').hidden,btnInert:document.getElementById('handBtn').inert,handInert:document.getElementById('hand').inert,sel:window.__studio.sel().index,pressed:document.querySelectorAll('#handRow .card[aria-pressed=true]').length})")
        C["detail_in_peek"]={"opened":det,"closed":det2,"state_after":HS()["state"]}
        # 7) 詳細を開く間にキャラ選択が変わらない(キャンバス直クリック)
        # 8) 回転・リサイズ(peek中)
        pg.set_viewport_size({"width":h,"height":w}); pg.wait_for_timeout(700); hr_=HS(); rot={"state":hr_["state"],"btnInViewport":bool(hr_["btnRect"][0]>=0 and hr_["btnRect"][0]+hr_["btnRect"][2]<=h and hr_["btnRect"][1]+hr_["btnRect"][3]<=w),"sel":S()["index"]}
        pg.screenshot(path=f"shots/m10_{TAG}_{name}_rotated_peek.png")
        pg.set_viewport_size({"width":w,"height":h}); pg.wait_for_timeout(700)
        # 収納に戻す
        bb=HS()["btnRect"]; tap(bb[0]+bb[2]/2,bb[1]+bb[3]/2); pg.wait_for_timeout(1000); rot["back_state"]=HS()["state"]
        pg.set_viewport_size({"width":h,"height":w}); pg.wait_for_timeout(700); r2=HS(); rot["rotated_stowed"]={"state":r2["state"],"handVis":r2["handVisibility"],"btnInViewport":bool(r2["btnRect"][0]>=0 and r2["btnRect"][0]+r2["btnRect"][2]<=h and r2["btnRect"][1]+r2["btnRect"][3]<=w)}
        pg.set_viewport_size({"width":w,"height":h}); pg.wait_for_timeout(700); C["rotate_resize"]=rot
        # 9) 解除で復帰(空き地タップ=範囲外の床タップ / 同じキャラ再タップ)
        s=S()["index"]; reg_pt=None
        clear(); h4=HS(); C["deselect_blank_tap"]={"sel":S()["index"],"state":h4["state"],"btnVisible":h4["btnVisible"],"handVis":h4["handVisibility"],"handBottomGap":h-(h4["handRect"][1]+h4["handRect"][3])}
        # 同じキャラを再タップ
        select(0); pg.wait_for_timeout(900); st=HS()["state"]; pt=pg.evaluate("window.__studio.screen()")[0]
        tap(pt["x"],pt["y"]-20); pg.wait_for_timeout(1); 
        # 再タップは選択中キャラ上
        for dy in range(-60,12,6):
            e=pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.tagName}",[pt["x"],pt["fy"]+dy])
            if e=="CANVAS":
                tap(pt["x"],pt["fy"]+dy); pg.wait_for_timeout(1000)
                if S()["index"]==-1: break
        C["retap_deselect"]={"stowed_before":st,"sel":S()["index"],"state":HS()["state"]}
        # 10) 敵選択: 収納しない
        okE=select(3); pg.wait_for_timeout(1000); h5=HS(); C["enemy_select"]={"selected":okE,"sel":S()["index"],"state":h5["state"],"btnVisible":h5["btnVisible"],"handVis":h5["handVisibility"]}
        pg.screenshot(path=f"shots/m10_{TAG}_{name}_enemy.png")
        # 味方→敵(収納→復帰) / 味方→味方(収納維持)
        okA=select(0); pg.wait_for_timeout(900); sA=HS()["state"]; okB=select(1); pg.wait_for_timeout(900); sB=HS()["state"]; okC=select(3); pg.wait_for_timeout(900); sC=HS()["state"]
        C["switch_ally_ally_enemy"]={"ok":[okA,okB,okC],"after_ally0":sA,"after_ally1":sB,"after_enemy":sC}
        # 11) 一時表示中に味方→味方切替でも peek 維持 / 解除で shown
        select(0); pg.wait_for_timeout(900); bb=HS()["btnRect"]; tap(bb[0]+bb[2]/2,bb[1]+bb[3]/2); pg.wait_for_timeout(1000); p0=HS()["state"]
        ok1=select(2); pg.wait_for_timeout(900); C["peek_keep_on_ally_switch"]={"before":p0,"after":HS()["state"],"sel":S()["index"],"switched":ok1}
        clear(); C["peek_then_deselect"]={"sel":S()["index"],"state":HS()["state"],"btnVisible":HS()["btnVisible"]}
        # 12) 高速連打(選択/解除)
        for k in range(6):
            select(0); clear()
        C["rapid"]={"state":HS()["state"],"sel":S()["index"],"btnVisible":HS()["btnVisible"],"handVis":HS()["handVisibility"]}
        # 13) 通常状態の手札: 元の位置・見た目(収納の痕跡なし)
        hf=HS(); C["shown_rect_same_as_initial"]=(hf["handRect"]==old_hand)
        C["errors"]=[e for e in errs if "ERR_FAILED" not in e]; OUT[name]=C
json.dump(OUT,open(f"shots/m10_{TAG}_results.json","w"),ensure_ascii=False,indent=1); print("done")
