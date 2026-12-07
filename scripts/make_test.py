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
