import threading,http.server,socketserver,json,sys
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open("/tmp/m1/lib/node_modules/three/build/three.min.js","rb").read(); OUT={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h in [("ph844",844,390),("ph667",667,375),("pc1280",1280,720),("portrait390",390,844)]:
        ctx=b.new_context(viewport={"width":w,"height":h},has_touch=name!="pc1280",is_mobile=name!="pc1280",reduced_motion="reduce"); pg=ctx.new_page(); touch=name!="pc1280"
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2200)
        tap=lambda x,y:(pg.touchscreen.tap(x,y) if touch else pg.mouse.click(x,y))
        S=lambda: pg.evaluate("window.__studio.sel().index"); ST=lambda: pg.evaluate("window.__studio.handStow().state")
        def pick(i):
            pts=pg.evaluate("""(i)=>{const mv=window.__studio.mv,s=window.__studio.screen()[i],o=[];for(let y=s.y-70;y<=s.fy+6;y+=5)for(let x=s.x-50;x<=s.x+50;x+=5){if(x<0||y<0||x>innerWidth||y>innerHeight)continue;const e=document.elementFromPoint(x,y);if(!e||e.tagName!=='CANVAS')continue;if(mv.spriteAt(x,y)===i)o.push([x,y])}return o.slice(0,1)}""",i)
            if not pts: return False
            tap(*pts[0]); pg.wait_for_timeout(250); return S()==i
        R={}; ok=[pick(0)]; R["ally0"]=ST()
        ok.append(pick(1)); R["ally0->ally1"]=ST()
        btn=pg.evaluate("window.__studio.handStow().btnRect"); tap(btn[0]+btn[2]/2,btn[1]+btn[3]/2); pg.wait_for_timeout(250); R["peek"]=ST()
        ok.append(pick(2)); R["peek+ally2"]=(ST(),S())
        ok.append(pick(3)); R["ally->enemy3"]=(ST(),S())
        ok.append(pick(4)); R["enemy3->enemy4"]=(ST(),S())
        ok.append(pick(0)); R["enemy->ally0"]=(ST(),S())
        ok.append(pick(3)); R["ally0->enemy3"]=(ST(),S())
        R["picked_ok"]=ok; OUT[name]=R; ctx.close()
    b.close()
print(json.dumps(OUT,ensure_ascii=False,indent=1))
