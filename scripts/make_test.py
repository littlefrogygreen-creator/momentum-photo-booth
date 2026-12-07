# Builds momentum-test.html from the main booth page: same booth, but the owner's demo photo stands in for the camera.
import base64, io
from PIL import Image
src='gege-booth.html'
s=open(src,encoding='utf8').read()
im=Image.open('/tmp/claude-0/-home-user/21edfcfc-1cc9-5e85-8752-a1b0689a789f/images/9.webp').convert('RGB')
im.thumbnail((1000,1000))
buf=io.BytesIO();im.save(buf,'JPEG',quality=86);b64=base64.b64encode(buf.getvalue()).decode()
test_js='''
/* ---------- TEST PAGE ONLY: a demo photo replaces the camera so the whole flow can be tried without one ---------- */
const TEST_IMG=new Image();
function testCrop(seed,mirror){
  const W=1200,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const r=rng(seed),iw=TEST_IMG.naturalWidth,ih=TEST_IMG.naturalHeight,z=1+r()*.28,cw=iw/z,ch=cw*H/W;
  const sx=Math.max(0,Math.min(iw-cw,(iw-cw)*r())),sy=Math.max(0,Math.min(ih-ch,(ih-ch)*(.2+r()*.6)));
  if(mirror){x.translate(W,0);x.scale(-1,1)}x.drawImage(TEST_IMG,sx,sy,cw,ch,0,0,W,H);return c;
}
TEST_IMG.onload=()=>{
  for(let i=0;i<6;i++)DEMOS[i]={id:'tdemo'+i,src:testCrop(i*17+3,i%2===1),demo:true};
  S.photos=S.photos.map((p,i)=>p&&p.demo?DEMOS[i%6]:p);
  baseKey='';S.gridsDirty=true;buildDoor();if(S.scr!=='door')draw();if(S.scr==='frame')buildGrids();
};
TEST_IMG.src='data:image/jpeg;base64,__B64__';
let testShot=0,fakeRAF=null;
openCam=async function(){
  const cam=$('#camOn');let fc=$('#fakecam');
  if(!fc){fc=document.createElement('canvas');fc.id='fakecam';fc.width=640;fc.height=480;fc.style.cssText='width:100%;height:100%;display:block';cam.insertBefore(fc,cam.firstChild)}
  $('#video').hidden=true;stream={getTracks:()=>[{stop(){cancelAnimationFrame(fakeRAF)}}]};
  const fx=fc.getContext('2d'),t0=performance.now();
  const loop=()=>{const tm=(performance.now()-t0)/1000,iw=TEST_IMG.naturalWidth||1,ih=TEST_IMG.naturalHeight||1,z=1.05+.04*Math.sin(tm*.8),cw=iw/z,ch=cw*.75;
    fx.save();if($('#mirror').checked){fx.translate(640,0);fx.scale(-1,1)}fx.drawImage(TEST_IMG,(iw-cw)/2+Math.sin(tm*.6)*12,(ih-ch)/2,cw,ch,0,0,640,480);fx.restore();fakeRAF=requestAnimationFrame(loop)};
  loop();
  $('#camOn').hidden=false;$('#camOff').hidden=true;$('#shootWrap').hidden=false;$('#camOpts').hidden=false;updateShootBtns();
};
$('#openCam').onclick=()=>openCam();
grab=function(){testShot++;return testCrop(1000+testShot*31,$('#mirror').checked)};
S.timer=3;$$('#timerSeg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t==='3')));
/* the demo photo counts as the guest's own shots: skip the camera and print straight after the layout step */
afterLayout=function(){const seed=Math.floor(Math.random()*1000);S.photos=[];for(let i=0;i<L.n;i++)S.photos[i]={id:'tp'+i+'-'+Date.now(),src:testCrop(500+seed+i*29,i%2===1),demo:false};
  S.sel=0;lockAgain();baseKey='';track('first_photo');show('done',{print:true})};
$('#quickBtn').onclick=()=>afterLayout();
'''.replace('__B64__',b64)
banner='<div class="testbar">TEST PAGE · your demo photo is used as the shots · payments are simulated</div>\n'
s=s.replace('<title>Momentum Booth</title>','<title>Momentum Booth Test</title>',1)
s=s.replace('<header class="bar">',banner+'<header class="bar">',1)
s=s.replace('@keyframes nudge{','.testbar{width:100%;background:#1D1D1B;color:#F6F6F2;font:600 12px var(--f-mono);text-align:center;padding:6px 10px;border-radius:8px;margin-bottom:8px}\n@keyframes nudge{',1)
assert '/* ---------- boot ---------- */' in s
s=s.replace('/* ---------- boot ---------- */',test_js+'\n/* ---------- boot ---------- */',1)
open('momentum-test.html','w',encoding='utf8').write(s)
print('test page', len(s)//1024, 'KB')

# ---- phone preview: the test page is shown inside a phone-sized frame on wide screens ----
inner='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>
</head><body>
'''+s+'''
</body></html>
'''
open('test-inner.html','w',encoding='utf8').write(inner)
wrapper='''<title>Momentum Booth Test</title>
<style>
/* Layout: a single phone-sized viewport centred on the booth's graph paper; on a real phone the booth fills the screen. Deliberately light-only. */
:root{--paper:#F6F6F2;--ink:#1D1D1B;color-scheme:light}
html,body{height:100%}
body{margin:0;background:var(--paper);overflow:hidden;
  background-image:linear-gradient(rgba(29,29,27,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(29,29,27,.055) 1px,transparent 1px);background-size:32px 32px}
.stage{position:fixed;inset:0;display:flex;align-items:flex-start;justify-content:center;padding-top:16px}
.phone{width:390px;height:844px;border:12px solid var(--ink);border-radius:52px;overflow:hidden;background:var(--paper);padding-top:44px;box-sizing:content-box;box-shadow:0 24px 60px rgba(0,0,0,.25);transform-origin:top center;position:relative;flex:none}
.phone::before{content:"";position:absolute;top:8px;left:50%;width:110px;height:28px;margin-left:-55px;background:var(--ink);border-radius:20px;z-index:2;pointer-events:none}
.phone iframe{display:block;width:100%;height:100%;border:0;padding-top:0}
@media (max-width:520px){.stage{padding:0}.phone{width:100%;height:100%;border:0;border-radius:0;box-shadow:none;padding-top:0}.phone::before{display:none}}
</style>
<div class="stage"><div class="phone" id="phone"><iframe src="booth.html" title="Momentum Booth on a phone"></iframe></div></div>
<script>
(function(){const ph=document.getElementById('phone');
  function fit(){if(window.innerWidth<=520){ph.style.transform='';return}const h=844+44+24+32,s=Math.min(1,(window.innerHeight-24)/h);ph.style.transform='scale('+s+')'}
  fit();window.addEventListener('resize',fit);})();
</script>
'''
open('test-phone.html','w',encoding='utf8').write(wrapper)
print('phone preview written')
