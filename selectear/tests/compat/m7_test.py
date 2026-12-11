import threading,http.server,socketserver,json
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=__import__("os").environ["SELECTEAR_PUB6"],**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open(__import__("os").environ["SELECTEAR_THREE"],"rb").read(); R={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h,t in [("pc1280",1280,720,False),("ph844",844,390,True),("ph667",667,375,True)]:
        dsf=2 if t else 1
        pg=b.new_context(viewport={"width":w,"height":h},has_touch=t,is_mobile=t,device_scale_factor=dsf).new_page(); errs=[]
        pg.on("console",lambda m: errs.append(m.text) if m.type in("error","warning") and "GPU stall" not in m.text and "ERR_FAILED" not in m.text else None); pg.on("pageerror",lambda e: errs.append(str(e)))
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
        tap=lambda x,y:(pg.touchscreen.tap(x,y) if t else pg.mouse.click(x,y))
        scr=pg.evaluate("window.__studio.screen()"); out=[]
        for i in range(6):
            s=scr[i]; done=False
            for y in range(int(s["y"]-60),int(s["fy"]+10),6):
                if pg.evaluate("([x,y])=>document.elementFromPoint(x,y).tagName",[s["x"],y])!="CANVAS": continue
                tap(s["x"],y); pg.wait_for_timeout(150)
                if pg.evaluate("window.__studio.sel().index")==i: done=True; break
            pg.wait_for_timeout(500); st=pg.evaluate("window.__studio.sel()"); rc=st["markRect"]; s=dict(s); s["mx"]=rc[0]+rc[2]/2; s["my"]=rc[1]+rc[3]/2
            path=f"shots/m7_{name}_sel{i}.png"; pg.screenshot(path=path)
            im=Image.open(path).convert("RGB"); cx,cy=int(s["mx"]*dsf),int(s["my"]*dsf); r=int(14*dsf); gold=0;tot=0
            for yy in range(max(0,cy-r),min(im.height,cy+r)):
                for xx in range(max(0,cx-r),min(im.width,cx+r)):
                    R_,G,B=im.getpixel((xx,yy)); tot+=1
                    if R_>220 and G>180 and B<170: gold+=1
            out.append({"i":i,"selected":done,"marks":st["marksInDom"],"marker_bottom_above_head":round(s["ty"]-(rc[1]+rc[3]),1),"rings":st["ringsInScene"],"markVisible":st["markVisible"],"marker_xy":[round(s["mx"]),round(s["my"])],"on_screen":0<=s["mx"]<=w and 0<=s["my"]<=h,"gold_px_near_marker":gold})
        # 解除
        tap(w*0.5,h*0.3); pg.wait_for_timeout(300); st=pg.evaluate("window.__studio.sel()")
        R[name]={"actors":out,"deselect":{"markVisible":st["markVisible"],"marks":st["marksInDom"],"marks":st["marksInDom"]},"errors":errs}; pg.close()
    b.close()
json.dump(R,open("shots/m7_results.json","w"),ensure_ascii=False,indent=1)
for k,v in R.items():
    print(k,v["errors"],v["deselect"])
    for a in v["actors"]: print("  ",a)
