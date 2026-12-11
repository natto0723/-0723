import threading,http.server,socketserver,numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image
THREE=open(__import__("os").environ["SELECTEAR_THREE"],"rb").read()
def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**k): super().__init__(*a,directory=root,**k)
        def log_message(self,*a): pass
    s=socketserver.TCPServer(("127.0.0.1",0),Q); threading.Thread(target=s.serve_forever,daemon=True).start(); return s.server_address[1]
P6=serve(__import__("os").environ["SELECTEAR_PUB7"]); P7=serve(__import__("os").environ["SELECTEAR_PUB7"])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    for name,w,h in [("pc1280",1280,720),("ph844",844,390),("ph667",667,375),("portrait390",390,844)]:
        im={}
        for tag,port in [("m5",P6),("m6",P7)]:
            pg=b.new_context(viewport={"width":w,"height":h},reduced_motion="reduce").new_page()
            pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
            pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
            pg.add_style_tag(content="#tuneUI{display:none!important}"); pg.wait_for_timeout(300)
            pg.screenshot(path=f"shots/m8_diff_{tag}_{name}.png"); im[tag]=np.array(Image.open(f"shots/m8_diff_{tag}_{name}.png").convert("RGB")).astype(int); pg.context.close()
        d=np.abs(im["m5"]-im["m6"]).sum(2); print(name,"differing pixels:",int((d>0).sum()),"max diff",int(d.max()))
    b.close()
