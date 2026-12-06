import threading,http.server,socketserver,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=__import__("os").environ["SELECTEAR_PUB7"],**k)
    def log_message(self,*a): pass
srv=socketserver.TCPServer(("127.0.0.1",0),Q); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
THREE=open(__import__("os").environ["SELECTEAR_THREE"],"rb").read()
JS="""(()=>{const mv=window.__studio.mv,out={};
 // 境界の手前/奥(a2: 半径10, home(-1.8,6.2))
 const set=(i,v)=>{const r=document.getElementById('tuR'+i);r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))};
 set(2,10);
 out.boundary={x_minus_0_40:mv.inRange(2,-0.40,3), x_minus_0_39:mv.inRange(2,-0.39,3), x_minus_0_38:mv.inRange(2,-0.38,3), x_0_21:mv.inRange(2,0.21,3), x_plus_2:mv.inRange(2,2,3)};
 out.wall={z_max_ok:mv.inRange(2,-3,6.575), z_over:mv.inRange(2,-3,6.58), x_min_ok:mv.inRange(2,-11.8,6.2)===true, x_over_wall:mv.inRange(2,-15.5,3)};
 set(0,4); out.circle={on_edge:mv.inRange(0,-4.6+4,3.6), just_out:mv.inRange(0,-4.6+4.01,3.6), center:mv.inRange(0,-4.6,3.6)};
 set(0,0); out.zero_radius={center:mv.inRange(0,-4.6,3.6),other:mv.inRange(0,-4.5,3.6)};
 out.overlap={gap_1_19:mv.tooClose(0,-7.6+1.19,1.2), gap_1_20:mv.tooClose(0,-7.6+1.2,1.2), self_ignored:mv.tooClose(0,-4.6,3.6), enemy_pos:mv.tooClose(0,4.6,-3.6)};
 // ランダム: 範囲ポリゴンの頂点(内側へ微小に寄せた点)はすべて inRange
 let bad=0,n=0; for(const i of [0,1,2]){ for(const r of [0.5,2,4,7.25,10]){ set(i,r); const reg=mv.region(i); const h=mv.home()[i];
   for(const p of reg.poly){ const k=0.999; const q=[h.x+(p[0]-h.x)*k,h.z+(p[1]-h.z)*k]; n++; if(!mv.inRange(i,q[0],q[1])) bad++; } } }
 out.region_vertices_inRange={checked:n,bad:bad};
 // 範囲ポリゴンの外側の点は inRange false
 let bad2=0,n2=0; for(const i of [0,1,2]){ set(i,4); const h=mv.home()[i]; for(let k=0;k<360;k+=7){const a=k*Math.PI/180,q=[h.x+Math.cos(a)*4.05,h.z+Math.sin(a)*4.05]; n2++; if(mv.inRange(i,q[0],q[1])) bad2++;} }
 out.outside_ring_all_false={checked:n2,bad:bad2};
 // 敵(e0)側: 境界の奥に入れない設計(region)
 const re=mv.region(3); out.enemy_region_min_x=re.poly.length?Math.min(...re.poly.map(p=>p[0])):null;
 return out})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    pg=b.new_context(viewport={"width":1280,"height":720}).new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.route("**/three.min.js",lambda r: r.fulfill(body=THREE,content_type="application/javascript")); pg.route("**/fonts.g*/**",lambda r: r.abort())
    pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_timeout(2500)
    print(json.dumps(pg.evaluate(JS),ensure_ascii=False,indent=1)); print(errs); b.close()
