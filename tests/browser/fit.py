# needs: pip install playwright pillow && playwright install chromium
import os,tempfile; ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); OUT=os.path.join(tempfile.gettempdir(),'sever-shots',''); os.makedirs(OUT,exist_ok=True)
import threading,http.server,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8129),functools.partial(H,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
O=OUT
SZ=[(280,600,1),(320,454,1),(320,568,1),(344,740,1),(360,560,1),(360,616,1),(360,740,1),(360,800,1),(393,852,1),(384,700,1),(393,660,1),(412,780,1),(430,932,1),(540,620,1),(768,900,1),(1280,480,0),(1024,560,0),(1366,650,0),(1920,950,0)]
JS="""async()=>{const zs=window.zs={};const bad=[],W=innerWidth,H=innerHeight;const chk=async(name,root)=>{await null;await new Promise(r=>setTimeout(r));{const e=document.querySelector(root);if(e&&e.style)for(const q of e.querySelectorAll('p,b,button,li,small,em')){if(!q.getClientRects().length||!q.textContent.trim())continue;const f=parseFloat(getComputedStyle(q).fontSize)*(+e.style.zoom||1);zs.minfont=Math.min(zs.minfont||99,Math.round(f*10)/10)}if(e&&e.style&&e.style.zoom){const k=name.replace(/[0-9]+$/,'');zs[k]=Math.min(zs[k]||1,+(+e.style.zoom).toFixed(2))}}const L=[...document.querySelectorAll(root+' button,'+root+' h1,'+root+' h2,'+root+' p,'+root+' b,'+root+' small,'+root+' li,'+root+' span,'+root+' em')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!='hidden');for(const e of L){const r=document.createRange();r.selectNodeContents(e);const a=e.getBoundingClientRect(),t=r.getBoundingClientRect(),x0=Math.min(a.left,t.width?t.left:a.left),x1=Math.max(a.right,t.width?t.right:a.right);if(a.width&&(x0<-1||x1>W+1||a.top<-1||a.bottom>H+1))bad.push(name+':'+(e.id||e.tagName+' '+e.textContent.slice(0,12))+'['+[x0,x1,a.top,a.bottom].map(Math.round)+']')}};
 const {WHY:W_}=await import('/data.js');const S_=S;S_.save.tut=1;S_.save.cutOk=1;S_.save.reach=10;S_.save.best=1234567;for(let i=0;i<31;i++)S_.save.top[i]=1234567;S_.save.sent=128;S_.save.streak=12;S_.save.day=S_.day().day;S_.save.dayBest=1234567;S_.save.won=S_.day().day;S_.save.log[S_.day().day]=[1,9];S_.save.light=12345;S_.save.fails={0:9,1:9,2:9,3:9,4:9,5:9,6:9,7:9,8:9,9:9,30:9};S_.save.scare=true;const $=i=>document.getElementById(i);
 for(const m of [0,1,2]){S_.save.mode=m;S_.menu();for(let i=0;i<11;i++)$('zl').click();for(let z=0;z<11;z++){await chk('menu'+m+z,'#title');$('zr').click()}}
 for(const id of ['hangar','missions','settings']){S_.menu();S_.openSheet(id);chk(id,'#'+id);if(id=='hangar')for(let i=0;i<4;i++){$('sr').click();await chk('ship'+i,'#hangar')}}
 S_.save.fps=true;S_.save.cap=60;S_.menu();S_.openSheet('settings');for(let i=0;i<3;i++){$('tabs').children[i].click();await chk('settings'+i,'#settings')}
 S_.dayUI();await chk('day','#day');S_.menu();S_.warn(()=>{});await chk('warn','#warn');
 S_.menu();S_.save.mode=1;S_.go(false);S_.G.zone=4;S_.G.pre=0;S_.G.score=1234567;S_.pause();await chk('pause','#over');$('again').click();
 for(const k in W_){S_.G.why=k;S_.end();await chk('why '+k,'#over');S_.menu();S_.go(false);S_.G.zone=4}S_.G.score=1234567;S_.G.why='gapNone';S_.G.hits=['mv','sl','mine','ham','ball'];S_.G.t=754;S_.G.lights=400;S_.G.ncut=9;S_.G.holes=2;S_.G.up=1;S_.end();await chk('over','#over');$('share').click();await chk('card','#card');
 S_.menu();location.hash='v=9.2.gjdgxr.5yc1z';await new Promise(r=>setTimeout(r,80));if(!S_.dare)bad.push('dare did not open');await chk('dare','#dare');S_.menu();
 S_.teach();for(let i=0;i<9;i++){S_.lesson(i);await chk('tut'+i,'#tut')}
 $('tut').hidden=true;$('hud').hidden=false;const {ZONES:Z_}=await import('/data.js');for(const z of Z_)if(z.say){$('toast').textContent='Customer: '+z.say;$('toast').className='on';const b=$('toast').getBoundingClientRect();if(b.left<2||b.right>W-2||b.height>85)bad.push('toast '+z.say+' '+Math.round(b.height))}$('toast').className='';for(const t of [...Z_.map(z=>z.boss),'He resigns. Again.\\nEvent Horizon','Riddle solved\\nEvent Horizon','Your last lap\\nis hunting you','The walls went home','Left-handed motorway','It’s watching you','+1,23,45,678','Event Horizon\\nMedium']){$('msg').textContent=t;$('msg').className='on';await chk('msg','body>#msg');const r=document.createRange();r.selectNodeContents($('msg'));const b=r.getBoundingClientRect();if(b.left<4||b.right>W-4)bad.push('msg "'+t.slice(0,14)+'" '+Math.round(b.left)+'..'+Math.round(b.right)+'/'+W)}
 return bad.join('\\n')}"""
SHIP="""()=>{S.save.tut=1;const o=[];for(const x of [-6.9,6.9]){S.menu();S.go(false);S.G.haz=[];for(let i=0;i<90;i++){S.G.tx=x;S.G.haz=[];S.G.gaps=[];S.G.inv=1;S.update(1/60)}for(let i=0;i<30;i++)S.draw();o.push([-1.9,1.9].map(d=>S.cam.project(S.G.x+d,.4,1.6)[0].toFixed(2)))}return JSON.stringify(o)}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); n=0
  for w,h,t in SZ:
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=bool(t),is_mobile=bool(t),user_agent='Mozilla/5.0 (Linux; Android 14) Mobile' if t else None); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); g.add_init_script('window.HOLD=1'); g.goto('http://127.0.0.1:8129/')
    for _ in range(100):
      if g.evaluate('!!window.S'): break
      g.wait_for_timeout(100)
    g.evaluate("S.draw();document.getElementById('load').hidden=true;document.getElementById('menu').hidden=false;0"); g.wait_for_timeout(200)
    r=g.evaluate(JS); s=g.evaluate(SHIP); k=len(r.split('\n')) if r else 0; n+=k; print(w,h,g.evaluate('JSON.stringify(zs)'),'problems',k,'ship edges',s); print('   ',r[:420].replace('\n',' | ')) if r else 0
    c.close()
  print('TOTAL',n); b.close()
