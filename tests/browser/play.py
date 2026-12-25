# needs: pip install playwright pillow && playwright install chromium
import os,tempfile; ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); OUT=os.path.join(tempfile.gettempdir(),'sever-shots',''); os.makedirs(OUT,exist_ok=True)
import threading,http.server,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8126),functools.partial(H,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
O=OUT
def mk(b,w,h,touch,dpr=1.2):
  c=b.new_context(user_agent='Mozilla/5.0 (Linux; Android 14) Mobile' if touch else None,viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=touch,is_mobile=touch);pg=c.new_page()
  pg.on('pageerror',lambda e:print('ERR',str(e)[:400]));pg.on('console',lambda m:print('C',m.text[:300]) if 'ReadPix' not in m.text and 'ERR_' not in m.text else 0)
  pg.add_init_script("window.HOLD=1");pg.goto('http://127.0.0.1:8126/');pg.wait_for_function('window.S',timeout=60000)
  pg.evaluate("S.draw();document.getElementById('load').hidden=true;document.getElementById('menu').hidden=false;S.save.story=1;window.run=n=>{for(let i=0;i<n;i++)S.update(1/60)};window.D=n=>{for(let i=0;i<(n||40);i++)S.draw()};0");return pg
BOT="""(maxs)=>{const log=[];let n=0;while(S.G.tut&&!S.STEPS[S.G.tut.i].end&&n++<maxs*60){const g=S.G,i=g.tut.i;
 let best=1e9,bx=g.tx;for(let x=-6.6;x<=6.6;x+=.4){let c=Math.abs(x-g.x)*.1;for(const h of g.haz){if(h.dead||h.leave)continue;const r=h.d-g.D;if(r<-2||r>40)continue;const o=h.w/2+(i==5?.9:1.2)-Math.abs(x-h.x);if(o>0)c+=20*(2-r/22)}for(const q of g.coins){const r=q.d-g.D;if(r>0&&r<14&&Math.abs(q.x-x)<1)c-=2}if(i==5)for(const h of g.haz){const r=h.d-g.D;if(r>0&&r<50)c+=Math.abs(Math.abs(x-h.x)-h.w/2-.95)}if(c<best){best=c;bx=x}}
 if(i==0)bx=Math.sin(n/40)*6.9;g.tx+=Math.max(-.45,Math.min(.45,bx-g.tx));
 if((i==4||i==7)&&S.G.slow)S.cut();if(i==3&&S.G.slow)S.pull();if(log[log.length-1]!==i)log.push(i);S.update(1/60)}return[log.join(''),n/60|0,S.G.tut&&S.STEPS[S.G.tut.i].t]}"""
import re; ONE=[bool(re.search(r"k: 'score'.*one: 1",m)) for m in re.findall(r"\{ t: '.*?\}",open(ROOT+'/data.js').read().split('MISSIONS')[1])].index(True)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  pg=mk(b,390,800,True); pg.evaluate("D(1)"); pg.screenshot(path=O+'a0.png')
  for _ in range(7): pg.tap('#title h1')
  print('7 taps on the title open every stage',pg.evaluate("[S.save.any,S.open(10)]")); pg.evaluate("S.save.any=0;S.menu();0")
  pg.tap('#ride'); pg.evaluate("run(60);D()"); pg.screenshot(path=O+'a1.png')
  # skipping the tutorial starts a real run, and the first broken road still teaches the cut
  pg.evaluate("S.menu();0"); pg.evaluate("S.teach();run(30);D(1)"); pg.tap('#ts'); print('tutorial skipped',pg.evaluate("[S.mode,!S.G.tut,S.save.tut,S.save.cutOk]"))
  # a new player who lets go is not carried past stage 1; after a crash the riddle works
  I="(()=>{S.save.reach=0;S.save.found=[];S.save.fails=%s;S.save.mode=0;S.menu();const m=document.getElementById('zq').textContent;S.go(false);S.G.q.moved=1;for(let i=0;i<900;i++){S.G.inv=1;S.G.gaps=[];S.G.hull=3;S.update(1/60)}return[S.G.zone,m]})()"
  print('let go: new player, then after a crash',pg.evaluate(I%"{}"),pg.evaluate(I%"{10:1}")); pg.evaluate("S.save.reach=0;S.save.found=[];S.save.fails={};S.save.tut=0;S.menu();S.teach();0")
  # untouched: must not skip
  print('idle 60s stays on step',pg.evaluate("run(3600),S.G.tut.i")); print('tutorial bot',pg.evaluate("("+BOT+")(400)"))
  pg.evaluate("D()"); pg.screenshot(path=O+'a2.png'); pg.tap('#tut button'); print('after',pg.evaluate("[S.mode,S.save.tut,S.G.tut]"))
  # capture cut step
  pg.evaluate("S.teach();S.lesson(4);{let n=0;while(!S.G.slow&&n++<2000)S.update(1/60)}run(20);D()"); pg.screenshot(path=O+'a3.png')
  # riddles
  J="S.menu();S.save.mode=1;S.save.reach=10;S.save.pre=1;S.save.scare=true;S.go(false);S.G.zone=%d;S.G.pre=0;S.G.zb=0;run2=n=>{for(let i=0;i<n;i++){S.G.inv=1;S.update(1/60)}};run2(150);"
  A=["S.G.q.moved=1;run2(400)","S.G.orbs=0;S.pull();S.pull();S.pull();run2(5)","S.G.tx=6.9;run2(400)","{let n=0;while(S.G.zone==3&&n++<4000){S.G.coins.forEach(c=>c.x=S.G.x>0?-6:6);S.G.inv=1;S.update(1/60)}}","for(let i=0;i<3;i++){S.pause();document.getElementById('again').click()}run2(5)"]
  for z,a in enumerate(A): print('riddle',z,pg.evaluate("window.run2=0;"+J%z+a+";[S.G.zone,S.save.found.join(),+(S.G.b).toFixed(0),S.G.pre]"))
  pg.evaluate("window.run2=0;S.menu();S.save.pre=0;S.save.any=2;S.menu();document.getElementById('zr').click();for(let i=0;i<12;i++)document.getElementById('zr').click();S.go(false);S.G.inv=9;run(150);D()"); pg.evaluate("{let n=0;while(S.G.pre&&n++<9000){S.G.inv=1;S.update(1/60);if(n==700){D();}}}0"); print('prelude done',pg.evaluate("[S.G.zone,S.G.pre,S.save.pre]"))
  # chaos: every event on, run, off
  print('events',pg.evaluate("""(()=>{const c=S.G.c,o=[];for(const e of c.EV){c.start(e);for(let i=0;i<40;i++){S.G.inv=1;S.update(1/60)}}for(let k=0;k<60;k++){c.start(c.law());for(let i=0;i<10;i++){S.G.inv=1;S.update(1/60)}}const n=c.EV.length;c.stop();const g=S.G;return [n,g.roll,g.size,g.surge,g.steerK,g.rev,g.homing,g.fps,g.bob,g.hush,S.FX.x,S.FX.y,S.FX.z,S.FY.x,S.FY.y,S.FY.z,document.getElementById('mess').children.length].join()})()"""))
  for i,n in enumerate(['Lights out','Fish eye','Bad tape','Emoji weather','Credits','Sideways']):
    pg.evaluate(f"document.getElementById('mess').textContent='';S.G.boss=null;S.G.c.stop();S.G.c.start(S.G.c.EV.find(e=>e.n=='{n}'));for(let i=0;i<110;i++){{S.G.inv=1;S.update(1/60)}}document.getElementById('msg').className='';D(60)"); pg.wait_for_timeout(900); pg.screenshot(path=O+f'v{i}.png')
  # the ending: beating the last Warden or ringing the bell delivers the pizza, and unlocks Anything
  print('ending',pg.evaluate("(()=>{S.menu();S.save.home=[];S.save.mode=1;S.go(false);S.G.zone=9;S.G.score=1;run2=n=>{for(let i=0;i<n;i++){S.G.inv=1;S.G.gaps=[];S.G.hull=3;S.update(1/60)}};run2(200);S.push();run2(8);S.pull();run2(8);S.push();run2(8);const g=S.G.goal>0;let n=0;while(S.G.goal<=7&&n++<3000)run2(1);S.deliver();n=0;while(S.film&&n++<3000){S.update(1/60);S.film&&S.film.tick()}return [g,S.mode,S.save.home.join(),document.getElementById('oh').textContent].join()})()"))
  # limits: two cuts can't follow each other at once, a cut on a closed Warden does nothing, a cut on an open one does
  print('limits',pg.evaluate("(()=>{window.run2=n=>{for(let i=0;i<n;i++){S.G.inv=1;S.G.gaps=[];S.G.haz=[];S.update(1/60)}};S.menu();S.save.mode=2;S.go(false);run2(60);const a=S.cut();run2(40);const b=S.cut();let n=0;while(!(S.G.boss&&S.G.boss.t>5&&!S.G.boss.open)&&n++<9000){S.G.cuts=3;run2(1)}const h=S.G.boss.hp;S.G.lock=0;S.cut();const c=S.G.boss.hp===h;n=0;while(!S.bossIn()&&n++<9000)run2(1);S.G.cuts=3;S.G.lock=0;S.cut();return 'cut '+a+', again at once '+b+', closed Warden unharmed '+c+', open Warden hurt '+(S.G.boss.hp===h-1)})()"))
  # Laser Choir's Warden always leaves a lane: his laser rows never land on top of each other
  print('laser rows, and rows with no safe lane (want 0)',pg.evaluate("""(()=>{const o=[];for(const md of [0,1,2]){let rows=0,bad=0;for(let k=0;k<8;k++){S.menu();S.save.mode=md;S.go(false);const g=S.G;g.zone=7;g.pre=0;g.zb=0;const seen=new Set;for(let i=0;i<1900;i++){g.inv=1;g.hull=3;g.gaps=[];g.haz=g.haz.filter(h=>h.las&&g.boss);g.b>66||(g.b=66,g.D=66*22,g.gen=88);g.tx=Math.sin(i/50)*6;S.update(1/60);
    for(const a of g.haz){if(seen.has(a)||a.dead||a.d-g.D>40)continue;seen.add(a);rows++;let ok=0;for(let x=-6.6;x<=6.6;x+=.2)if(!g.haz.some(h=>!h.dead&&Math.abs(h.d-a.d)<(h.z+a.z)/2&&Math.abs(h.x-x)<h.w/2+.72))ok=1;if(!ok)bad++}}}o.push(rows+'/'+bad)}S.save.mode=1;return o.join(' ')})()"""))
  # Anything keeps climbing past its Wardens, and its own rows turn up
  print('Anything: rows seen, slowest late tempo (want 160 or more)',pg.evaluate("""(()=>{S.menu();S.save.pre=1;S.go(false);const g=S.G;g.zone=10;g.pre=0;let sp=new Set,low=999,kills=0;for(let i=0;i<60*200;i++){g.inv=1;g.hull=3;g.gaps=[];g.surge=0;if(g.boss&&!g.boss.dead&&g.boss.r<130){g.boss=null;g.zb=Math.ceil(g.b/4)*4;kills++}S.update(1/60);if(!g.boss)for(const h of g.haz)if(h.vr===undefined&&!h.hot)for(const k of['jaw','las','dim','tk','gr'])if(h[k])sp.add(k);if(g.b>330)low=Math.min(low,g.bpm)}return[[...sp].join(' '),low|0,kills]})()"""))
  # the Signal Lost riddle counts only fakes chosen over a real opening, and stays solvable
  print('Signal Lost, rows that count per stage by mode (want 3 5 7 or more)',pg.evaluate("""(()=>[0,1,2].map(md=>{const n=[];for(let k=0;k<20;k++){S.menu();S.save.mode=md;S.go(false);const g=S.G;g.zone=5;g.pre=0;g.zb=0;const s=new Set;for(let i=0;i<60*75;i++){g.inv=1;g.hull=3;g.gaps=[];g.q={};S.update(1/60);for(const h of g.haz)if(h.fk&&h.opt!==false)s.add(h)}n.push(s.size)}S.save.mode=1;return n.sort((a,b)=>a-b)[10]}).join(' '))()"""))
  # results: this run's number for a single-run mission, and the next ride keeps the ground won
  print('results',pg.evaluate("""(()=>{S.menu();const keep=S.save.done,r=S.save.reach,a=S.save.any;S.save.done=[...Array(60).keys()].filter(i=>i!==ONE);S.save.count={};S.save.reach=1;S.save.any=0;S.menu();S.go(false);S.G.score=12345;S.G.zone=1;S.G.up=1;S.save.reach=2;S.G.why='wall';S.end();const x=document.getElementById('ob').textContent;S.menu();const z=document.getElementById('zn').textContent;S.save.done=keep;S.save.reach=r;S.save.any=a;S.menu();return x.replace(/\\n/g,' | ')+' >> '+z})()""".replace('ONE',str(ONE))))
  # the chain cools without risk on Medium, not on Easy; a late cut pays; near misses heat it up again
  print('chain after 20 calm beats, Easy then Medium',pg.evaluate("""(()=>[0,1].map(md=>{S.menu();S.save.mode=md;S.go(false);const g=S.G;g.b=20;g.D=440;g.gen=24;g.chain=24;g.hb=20;while(g.b<40){g.haz=[];g.gaps=[];g.coins=[];S.update(1/60)}S.save.mode=1;return g.chain|0}).join(' '))()"""))
  print('cut early, then late: chain and cuts left',pg.evaluate("""(()=>[2.6,1.4].map(k=>{S.menu();S.go(false);const g=S.G;run(60);g.haz=[];g.ech=[];g.boss=null;g.cuts=3;g.lock=0;g.chain=0;g.gaps=[{a:g.D+22*k,b:g.D+22*(k+1.5)}];S.cut();return[g.chain,g.cuts]}).join(' | '))()"""))
  # an old daily link opens that day, and leaves today's record and streak alone
  print('past dare',pg.evaluate("""(async()=>{S.menu();S.save.tut=1;S.save.streak=3;S.save.won='';S.save.day='';S.save.dayBest=0;S.save.log={};location.hash='d=2026-1-5.2s';await new Promise(r=>setTimeout(r,120));const o=S.dare&&S.dare.day,t=document.getElementById('et').textContent;document.getElementById('ey').click();const g=S.G;g.score=999;g.won=1;const d=g.dl.day,l=S.result().url.split('#')[1];S.end();const r=[o,t,d,l,'streak '+S.save.streak,'log '+Object.keys(S.save.log).length,'best '+S.save.dayBest];S.menu();S.go(true);S.G.score=500;S.G.won=1;S.end();r.push('today '+Object.values(S.save.log).join('/')+' sent '+S.save.sent);S.menu();S.dayUI();r.push(document.getElementById('db').textContent);location.hash='d=2031-1-5.2s';await new Promise(r=>setTimeout(r,120));r.push('future '+!!(S.dare&&S.dare.day==='2031-1-5'));S.menu();return r.join(' ; ')})()"""))
  # deaths
  for z,k in ((0,'gapHad'),(2,'mv')):
    pg.evaluate(f"S.save.fails={{}};S.menu();S.go(false);S.G.zone={z};run(60);S.G.hull=1;S.G.inv=0;S.G.hits=['ham','mine'];S.G.zb=0;S.G.haz=[{{k:'b',d:S.G.D+1,x:S.G.x,w:3,h:3,z:1,s:0,mv:1,ph:1}}];run(4);S.G.why='{k}';S.G.hits[2]='{k}';run(60);S.end();D(1)"); pg.wait_for_timeout(250); pg.screenshot(path=O+f'o{z}.png')
  print(pg.inner_text('#over')); pg.close()
  # soak + fuzz in the last stage
  pg=mk(b,360,640,True); print('fuzz',pg.evaluate("""(()=>{S.save.tut=1;S.save.reach=10;S.save.pre=1;S.save.scare=true;S.save.cutOk=1;let runs=0,t=performance.now(),fr=0;for(let z=0;z<11;z++)for(let r=0;r<4;r++){S.menu();S.go(r==3);S.G.zone=Math.max(S.G.zone,r==3?0:z);S.G.pre=0;let n=0;while(!S.G.dead&&n++<60*70){fr++;if(Math.random()<.02)S.cut();if(Math.random()<.01)S.pull();S.G.tx=Math.max(-6.9,Math.min(6.9,S.G.tx+(Math.random()-.5)*2.4));if(S.G.hull<2&&Math.random()<.8)S.G.hull=2;S.update(1/60);if(![S.G.x,S.G.D,S.G.score,S.G.b].every(isFinite))throw 'NaN'}run(110);if(S.G.dead)S.end();runs++}return runs+' runs, '+((performance.now()-t)/fr).toFixed(3)+' ms per update, bits '+S.bits.length})()""")); pg.close()
  # desktop
  pg=mk(b,1366,768,False,1); pg.evaluate("D(1)"); pg.screenshot(path=O+'d0.png'); print('pc',pg.evaluate('S.pc')); pg.evaluate("S.save.tut=S.save.cutOk=1;S.menu();D(1)"); pg.click('#ride'); pg.evaluate("run(200)"); x0=pg.evaluate("S.G.tx"); pg.mouse.move(300,400); pg.mouse.move(900,400); print('mouse',x0,pg.evaluate("S.G.tx.toFixed(1)")); c=pg.evaluate("S.G.cuts"); pg.mouse.click(900,420); print('click cut',c,pg.evaluate("S.G.cuts")); pg.evaluate("S.G.orbs=20"); pg.mouse.click(900,420,button='right'); print('right hole',pg.evaluate("!!S.G.hole")); pg.evaluate("for(let i=0;i<500;i++){S.G.inv=1;S.update(1/60)}S.G.cuts=3"); pg.keyboard.press('w'); print('W',pg.evaluate("S.G.cuts")); pg.keyboard.press('Escape'); print('esc paused',pg.evaluate("S.paused")); pg.screenshot(path=O+'d2.png'); pg.keyboard.press('Escape'); print('resumed',pg.evaluate("!S.paused")); pg.evaluate("run(60);D()"); pg.screenshot(path=O+'d1.png'); pg.close()
  for w,h,t in ((320,568,True),(768,1024,True),(1920,1080,False),(430,932,True)):
    pg=mk(b,w,h,t,1); pg.evaluate("S.save.tut=1;S.save.best=48200;S.save.reach=4;S.save.mode=2;S.save.clear={0:[0,1]};S.menu();D(1)"); pg.screenshot(path=O+f'm{w}.png'); r=pg.evaluate("""(()=>{const bad=[];for(const id of ['title','hangar','missions','settings','warn']){if(id!='title'&&id!='warn')S.openSheet(id);if(id=='warn')S.warn(()=>{});for(const e of document.querySelectorAll('#'+id+' button,#'+id+' h1,#'+id+' h2,#'+id+' p')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-2||r.right>innerWidth+2||r.top<-2||r.bottom>innerHeight+2))bad.push(id+':'+(e.id||e.textContent.slice(0,14)))}S.menu()}return bad.join(' ')})()"""); print(w,h,'overflow:',r or 'none'); pg.close()
  b.close()
from PIL import Image
def sheet(names,wh,out):
  a=[Image.open(O+n).convert('RGB').resize(wh) for n in names];m=Image.new('RGB',(wh[0]*len(a),wh[1]));[m.paste(x,(i*wh[0],0)) for i,x in enumerate(a)];m.save(O+out)
sheet(['a0.png','a1.png','a2.png','a3.png','o0.png','o2.png'],(330,677),'s1.png');sheet([f'v{i}.png' for i in range(6)],(330,677),'s2.png');sheet(['d0.png','d1.png'],(960,540),'s3.png')
