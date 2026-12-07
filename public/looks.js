/* LOOKS ENGINE — shared by the booth and the owner's studio (/admin). The build checks both copies match. */
const LOOK_KEYS=[['exposure',-100,100],['contrast',-100,100],['saturation',-100,100],['warmth',-100,100],['tint',-100,100],['fade',0,100],['highlights',-100,100],['shadows',-100,100],['grain',0,100],['vignette',0,100]];
const DEFAULT_LOOKS=[
 {id:'none',name:['Original','原色'],p:{}},
 {id:'bw',name:['B&W','黑白'],p:{saturation:-100,contrast:10}},
 {id:'noir',name:['Noir','硬朗黑白'],p:{saturation:-100,contrast:55,exposure:-8,vignette:35}},
 {id:'vintage',name:['Vintage','懷舊'],p:{saturation:-45,warmth:45,fade:30,contrast:-10}},
 {id:'film',name:['HK Film','港產片'],p:{contrast:12,saturation:-15,warmth:-6,tint:-8,fade:8,shadows:10,grain:25}},
 {id:'warm',name:['Warm','暖陽'],p:{warmth:45,exposure:6,saturation:5}},
 {id:'cool',name:['Cool','冷調'],p:{warmth:-45,tint:-5}},
 {id:'fade',name:['Faded','褪色'],p:{fade:55,saturation:-25,contrast:-15}},
 {id:'punch',name:['Vivid','鮮艷'],p:{contrast:20,saturation:40}},
 {id:'dreamy',name:['Dreamy','粉嫩'],p:{exposure:12,fade:35,tint:14,saturation:-12,highlights:10}},
 {id:'fisheye',name:['Fisheye','魚眼'],p:{contrast:10,fisheye:true}},
];
const clamp8=v=>v<0?0:v>255?255:v;
/* p: look settings, k: strength 0–1 (the guest's intensity slider) */
function applyLook(img,p,k,seed){
  p=p||{};const d=img.data,e=Math.pow(2,(p.exposure||0)/100*k),c=1+(p.contrast||0)/100*k,s=1+(p.saturation||0)/100*k,w=(p.warmth||0)*.35*k,t=(p.tint||0)*.3*k,
    f=(p.fade||0)/100*k,hl=(p.highlights||0)*.45*k,sh=(p.shadows||0)*.45*k,gr=(p.grain||0)*.4*k;
  let r0=(seed||1)>>>0;const rnd=()=>{r0=(r0*1664525+1013904223)>>>0;return r0/4294967296};
  for(let i=0;i<d.length;i+=4){
    let R=d[i]*e,G=d[i+1]*e,B=d[i+2]*e;
    R=(R-128)*c+128;G=(G-128)*c+128;B=(B-128)*c+128;
    const l=(.299*R+.587*G+.114*B)/255,lc=l<0?0:l>1?1:l,lift=hl*lc*lc+sh*(1-lc)*(1-lc);R+=lift;G+=lift;B+=lift;
    const m=.299*R+.587*G+.114*B;R=m+(R-m)*s;G=m+(G-m)*s;B=m+(B-m)*s;
    R+=w;B-=w;G-=t;R+=t*.4;B+=t*.4;
    if(f){R=R*(1-f*.35)+f*45;G=G*(1-f*.35)+f*42;B=B*(1-f*.35)+f*46}
    if(gr){const n=(rnd()-.5)*gr;R+=n;G+=n;B+=n}
    d[i]=clamp8(R);d[i+1]=clamp8(G);d[i+2]=clamp8(B);
  }
}
function lookVignette(x,W,H,v){if(!v)return;const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)/1.9);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${Math.min(.8,v/100*.8)})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
function lookFisheye(x,W,H){
  const src=x.getImageData(0,0,W,H),out=x.createImageData(W,H),s=src.data,o=out.data,cx=W/2,cy=H/2;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const nx=(i-cx)/cx,ny=(j-cy)/cy,r2=nx*nx+ny*ny,r=Math.sqrt(r2),idx=(j*W+i)*4,edge=Math.min(1,Math.max(0,(1.05-r)/.08));o[idx+3]=255;
    if(edge<=0){o[idx]=o[idx+1]=o[idx+2]=10;continue}
    const q=.6+.4*r2,sx=Math.min(W-1,Math.max(0,Math.round(cx+nx*q*cx))),sy=Math.min(H-1,Math.max(0,Math.round(cy+ny*q*cy))),si=(sy*W+sx)*4,dim=edge*(1-.3*r2*r2);
    o[idx]=s[si]*dim+10*(1-edge);o[idx+1]=s[si+1]*dim+10*(1-edge);o[idx+2]=s[si+2]*dim+10*(1-edge);
  }
  x.putImageData(out,0,0);
}
/* draw a look onto a canvas context that already holds the photo */
function renderLook(x,W,H,p,k,seed){p=p||{};const im=x.getImageData(0,0,W,H);applyLook(im,p,k,seed);x.putImageData(im,0,0);if(p.fisheye)lookFisheye(x,W,H);lookVignette(x,W,H,(p.vignette||0)*k)}
/* END LOOKS ENGINE */
