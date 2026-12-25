# needs: pip install playwright pillow && playwright install chromium
import os,tempfile; ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); OUT=os.path.join(tempfile.gettempdir(),'sever-shots',''); os.makedirs(OUT,exist_ok=True)
import threading,http.server,functools,json,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8127),functools.partial(H,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
O=OUT; peers={}; log=[]
import urllib.parse as U,time
def W(g,js,timeout=30000):
  t=time.time()
  while time.time()-t<timeout/1000:
    if g.evaluate("()=>!!("+js+")"): return
    g.wait_for_timeout(60)
  raise Exception('timeout: '+js+' | '+g.evaluate("document.getElementById('wh').textContent+' / '+document.getElementById('wx').textContent+' / '+document.getElementById('msg').textContent"))
def hub(ws):
  i=U.parse_qs(U.urlparse(ws.url).query)['id'][0]; peers[i]=ws; ws.send('{"type":"OPEN"}')
  def on(m):
    d=json.loads(m)
    if d['type']=='HEARTBEAT': return
    log.append((d['type'],len(m),m[:0])); log[-1]=(d['type'],len(m),'v=0' in m or 'candidate' in m)
    if d['dst'] in peers: d['src']=i; peers[d['dst']].send(json.dumps(d))
    else: ws.send(json.dumps({'type':'EXPIRE','src':d['dst']}))
  ws.on_message(on); ws.on_close(lambda *a: peers.pop(i,None))
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  def mk(n,w,h,url='http://127.0.0.1:8127/'):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=.5,has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (Linux; Android 14) Mobile'); c.route_web_socket('wss://0.peerjs.com/**',hub)
    c.add_init_script("try{if(!localStorage.sever4)localStorage.sever4=JSON.stringify({tut:1,cutOk:1,gfx:1});localStorage.sever='{\"light\":999}'}catch(e){}")
    g=c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); g.on('console',lambda m:print(n,'C',m.text[:250]) if 'ReadPix' not in m.text and 'ERR_' not in m.text else 0); g.goto(url); W(g,"!document.getElementById('menu').hidden",timeout=60000); return g
  A=mk('A',300,560); B=mk('B',300,560)
  print('old save wiped',A.evaluate("localStorage.sever===undefined"),'light',A.evaluate("S.save.light"))
  A.tap('#versus'); A.wait_for_selector('#wa:visible'); A.tap('#wa'); W(A,"document.getElementById('wh').textContent=='Your room'",timeout=20000); code=A.inner_text('#wc'); print('code',code); A.screenshot(path=O+'w1.png')
  # wrong code
  B.tap('#versus'); B.wait_for_selector('#wb:visible'); B.tap('#wb'); B.fill('#wi','aaaaaa'); B.tap('#wa'); W(B,"document.getElementById('wx').textContent.startsWith('No room')",timeout=20000); print('wrong code ok')
  B.tap('#wb'); B.fill('#wi',code.lower()); B.screenshot(path=O+'w2.png'); B.tap('#wa')
  W(A,"document.getElementById('wh').textContent.startsWith('Someone')",timeout=20000); A.screenshot(path=O+'w3.png'); A.tap('#wa')
  W(A,"S.G.war",timeout=30000); W(B,"S.G.war",timeout=30000); print('connected; service saw plain SDP:',any(x[2] for x in log),[x[:2] for x in log],'hub sockets left',len(peers))
  A.wait_for_timeout(5200)
  st=lambda g:g.evaluate("({b:+S.G.b.toFixed(1),hull:S.G.hull,walls:S.G.haz.filter(o=>o.k=='b').length,first:S.G.haz.filter(o=>o.k=='b'&&!o.war).slice(0,3).map(o=>[+(o.d/22).toFixed(1),+o.x.toFixed(1)]),war:S.G.haz.filter(o=>o.war).length,gen:S.G.gen})")
  print('A',st(A)); print('B',st(B))
  keep="window.K=setInterval(()=>{S.G.inv=1;S.G.tx=Math.sin(S.G.b*.5)*5},30);0"
  A.evaluate(keep); B.evaluate(keep); W(A,"S.G.haz.filter(h=>h.k=='b'&&!h.war&&h.d-S.G.D>22&&h.d-S.G.D<110).length>4",timeout=60000); print('A cuts',A.evaluate("S.cut()")); W(B,"S.G.haz.some(o=>o.war)",timeout=30000); print('B got',st(B)['war'],'blue walls; ghost x on B',B.evaluate("S.G.ech[0].at(0).toFixed(1)"),'A x',A.evaluate("S.G.x.toFixed(1)")); B.wait_for_timeout(700); B.screenshot(path=O+'w4.png')
  # hole bounces queue + fires back
  B.evaluate("S.G.orbs=20;S.hole()"); W(A,"S.G.haz.some(o=>o.war)",timeout=60000); print('A got fired-back walls',st(A)['war'])
  for r in range(2):
    B.evaluate("clearInterval(K);S.G.inv=0;S.G.hull=1;S.G.haz.push({k:'b',d:S.G.D+1,x:S.G.x,w:3,h:3,z:1,s:0})"); W(A,"document.getElementById('msg').textContent=='Round won'",timeout=20000); print('round',r+1,'A won; B sees',B.inner_text('#msg'))
    if r==0: W(A,"S.G.b<3&&S.G.war",timeout=20000); W(B,"S.G.b<3&&S.G.war",timeout=20000); A.wait_for_timeout(5000); A.evaluate("clearInterval(K);"+keep); B.evaluate(keep); print('round 2 running',st(A)['b'],st(B)['b'])
  W(A,"document.getElementById('wh').textContent.includes('won the war')",timeout=20000); print(A.inner_text('#war').replace('\n',' '),'|',B.inner_text('#war').replace('\n',' '),A.evaluate("S.save.light"),B.evaluate("S.save.light")); A.screenshot(path=O+'w5.png')
  A.tap('#wa'); B.tap('#wa'); W(A,"S.G.war&&S.G.b<2",timeout=20000); print('rematch ok'); A.wait_for_timeout(4500)
  B.close(); W(A,"document.getElementById('wh').textContent=='Slab War'",timeout=40000); print('after drop:',A.inner_text('#wx'))
  # attack the parser
  print(A.evaluate("""async()=>{const n=await import('./net.js');let ok=0,bad=0,odd=0;for(let i=0;i<300000;i++){const b=new Uint8Array(Math.random()*130|0);crypto.getRandomValues(b);if(Math.random()<.8&&b.length)b[0]=1+Math.random()*11;if(b[0]===7&&b.length>4&&Math.random()<.7)b[1]=(b.length-4)/5|0;let m;try{m=n.unpack(b.buffer)}catch(e){bad++;continue}if(m){ok++;const chk=o=>Object.values(o).every(v=>v===null||typeof v==='string'||(typeof v==='number'?isFinite(v):chk(v)));if(!chk(m))odd++;if(m.t==='slab'&&(m.walls.length>24||m.walls.some(w=>Math.abs(w.x)>6.5||w.w>3||w.off>3.7)))odd++}}
    const s=n.unpack(n.pack.slab({walls:[{off:1,x:-5.8,kind:1,w:2.5,h:7}],gap:{off:1,len:1.5}}));const c=new Set();for(let i=0;i<5000;i++)c.add(n.makeCode());return JSON.stringify({fuzz:300000,accepted:ok,crashed:bad,outOfRange:odd,roundtrip:s,codes:c.size,strings:[n.unpack('x'),n.unpack(null),n.unpack({})]})}"""))
  C=mk('C',300,560,'http://127.0.0.1:8127/#'+code); C.wait_for_selector('#wi:visible',timeout=20000); print('link prefill',C.input_value('#wi')==code, C.url); b.close()
from PIL import Image
m=Image.new('RGB',(1500,560));[m.paste(Image.open(O+f'w{i+1}.png').convert('RGB').resize((300,560)),(i*300,0)) for i in range(5)];m.save(O+'ws.png')
