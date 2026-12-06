import threading,http.server,socketserver,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=__import__("os").environ["SELECTEAR_PUB7"],**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open(__import__("os").environ["SELECTEAR_THREE"],"rb").read()
JS="""(()=>{const mv=window.__studio.mv,W=innerWidth,H=innerHeight;
 const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};
 // 動ける領域(味方側: x<=-0.81, 壁余白0.6)をグリッドで画面へ投影し、UIに覆われる割合を出す
 const rects=['#hand','#hud .frame','#gA','#gE','#tuneBtn'].map(s=>[...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})).flat();
 let tot=0,cov=0,vis=0,off=0;
 for(let x=-15.4;x<=-0.81;x+=.4)for(let z=-6.5;z<=6.5;z+=.4){const q=mv.toScreen(x,z),p=[q.x,q.y];tot++; if(p[0]<0||p[0]>W||p[1]<0||p[1]>H){off++;continue} if(rects.some(r=>p[0]>=r[0]&&p[0]<=r[2]&&p[1]>=r[1]&&p[1]<=r[3]))cov++; else vis++;}
 const corners=[[-16,-7.2],[-16,7.2],[16,-7.2],[16,7.2],[.21,-7.2],[.21,7.2]].map(c=>(q=>[Math.round(q.x),Math.round(q.y)])(mv.toScreen(c[0],c[1])));
 return {W,H,hand:R('#hand'),gA:R('#gA'),gE:R('#gE'),allyZone:{total:tot,offscreen:off,coveredByUI:cov,visible:vis,coveredPct:Math.round(cov/(tot-off)*100)},floorCorners:corners,
  homes:mv.home().map((h,i)=>(q=>[Math.round(q.x),Math.round(q.y)])(mv.toScreen(h.x,h.z)))}})()"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for n,w,h in [("pc1280",1280,720),("ph844",844,390),("ph667",667,375),("portrait390",390,844)]:
        pg=b.new_context(viewport={"width":w,"height":h}).new_page()
        pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2200)
        try: out[n]=pg.evaluate(JS)
        except Exception as e: out[n]=str(e)[:200]
        pg.context.close()
    b.close()
print(json.dumps(out,ensure_ascii=False))
