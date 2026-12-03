/* Pixel effects for the looks:
   - SLSO8: static space sky (#sky) + comets that fall across now and then (#sky-fx)
   - Emerald: an overworld scene behind the hero (#em-scene) with an original flying shirt sprite
   Everything is drawn at low resolution and scaled up with image-rendering: pixelated. */
(function(){
var root=document.documentElement;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function hex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
var B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function rng(seed){var s=seed;return function(){return (s=s*16807%2147483647)/2147483647}}
function skin(){return root.dataset.skin}

/* ---------------- SLSO8 sky ---------------- */
var P=['#0d2b45','#203c56','#544e68','#8d697a','#d08159','#ffaa5e','#ffd4a3','#ffecd6'].map(hex);
var S=3,lastW=0,lastH=0;
function drawSky(force){
  var cv=document.getElementById('sky');if(!cv||skin()!=='slso8')return;
  var W=Math.ceil(innerWidth/S),H=Math.ceil(innerHeight/S);
  if(!force&&W===lastW&&Math.abs(H-lastH)<40)return;lastW=W;lastH=H;
  cv.width=W;cv.height=H;var ctx=cv.getContext('2d'),img=ctx.createImageData(W,H),d=img.data;
  function set(x,y,c){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;var i=(y*W+x)*4,p=P[c];d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
  var r=rng(424242),blobs=[];
  [[.04,.06,.2],[.55,.08,.18],[.92,.35,.2],[.3,.85,.22],[.75,.95,.16]].forEach(function(c){var R=c[2]*Math.min(W,H)*1.4;for(var k=0;k<9;k++)blobs.push([c[0]*W+(r()-.5)*R*1.6,c[1]*H+(r()-.5)*R*1.1,R*(.35+r()*.45)])});
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){var v=0;for(var n=0;n<blobs.length;n++){var b=blobs[n],dx=x-b[0],dy=y-b[1],q=1-(dx*dx+dy*dy)/(b[2]*b[2]);if(q>0)v+=q*.55}
    v+=(B4[y&3][x&3]-7.5)/36;set(x,y,v>.95?3:v>.62?2:v>.3?1:0)}
  for(var i=0;i<W*H*.004;i++){var t;set(r()*W,r()*H,(t=r())>.85?7:t>.55?6:t>.25?3:2)}
  function spark(x,y,L){for(var k=1;k<=L;k++){var c=k<=L*.35?7:k<=L*.7?6:5;set(x+k,y,c);set(x-k,y,c);set(x,y+k,c);set(x,y-k,c)}
    var dg=Math.max(1,L/4|0);for(k=1;k<=dg;k++){set(x+k,y+k,5);set(x-k,y-k,5);set(x+k,y-k,5);set(x-k,y+k,5)}
    set(x,y,7);set(x+1,y,7);set(x-1,y,7);set(x,y+1,7);set(x,y-1,7)}
  [[.93,.12,9],[.86,.6,12],[.02,.75,7],[.45,.3,5],[.62,.72,6],[.97,.85,5],[.24,.06,5],[.42,.97,4],[.7,.18,4],[.16,.92,6]].forEach(function(s){spark(s[0]*W,s[1]*H,s[2])});
  function comet(x,y,len,sz){for(var k=len;k>0;k--){var t=k/len,c=t>.75?3:t>.45?4:5,w=Math.max(0,Math.round(sz*(1-t)));
      for(var j=-w;j<=w;j++){if(t>.6&&((k+j)&1))continue;set(x-k*.85+j*.5,y-k*.55-j*.8,c)}}
    for(j=-sz;j<=sz;j++)for(var ii=-sz;ii<=sz;ii++)if(ii*ii+j*j<=sz*sz)set(x+ii,y+j,ii*ii+j*j<=sz*sz*.3?7:6)}
  [[.5,.16,30,2],[.6,.4,22,1],[.47,.93,16,1],[.68,.58,12,1],[.33,.04,10,1]].forEach(function(c){comet(c[0]*W,c[1]*H,c[2]*Math.min(W,H)/170,c[3])});
  var bx=W*(W>300?.8:.7),by=H*.74,rh=Math.max(6,Math.min(W,H)*.06),ang=-.28,ca=Math.cos(ang),sa=Math.sin(ang);
  function disk(front){var RX=rh*3,RY=rh*1.05;for(var y=-RX;y<=RX;y++)for(var x=-RX;x<=RX;x++){
      var u=x*ca+y*sa,w=-x*sa+y*ca;if(front!==(w>0))continue;var e=Math.sqrt((u/RX)*(u/RX)+(w/RY)*(w/RY));if(e>1||e<.38)continue;
      var nn=e+(B4[(y+99)&3][(x+99)&3]-7.5)/60;set(bx+x,by+y,nn<.48?7:nn<.6?6:nn<.74?5:nn<.88?4:3)}}
  disk(false);
  for(y=-rh-2;y<=rh+2;y++)for(x=-rh-2;x<=rh+2;x++){var qq=Math.sqrt(x*x+y*y);if(qq<=rh)set(bx+x,by+y,0);else if(qq<=rh+1.2)set(bx+x,by+y,7)}
  for(var a=Math.PI*1.05;a<Math.PI*1.95;a+=.02)set(bx+Math.cos(a)*(rh*1.45),by+Math.sin(a)*(rh*1.45),5);
  disk(true);
  ctx.putImageData(img,0,0);
}

/* ---------------- SLSO8 falling comets ---------------- */
var comets=[],fxRun=false,spawnT=null;
function fxCanvas(){var c=document.getElementById('sky-fx');if(!c)return null;var W=Math.ceil(innerWidth/S),H=Math.ceil(innerHeight/S);if(c.width!==W||c.height!==H){c.width=W;c.height=H}return c}
function spawn(){
  spawnT=null;if(skin()!=='slso8'||reduce||document.hidden)return;
  var c=fxCanvas();if(!c)return;var W=c.width,H=c.height,big=Math.random()<.3;
  var speed=(big?1.5:2.4)+Math.random()*1.2,ang=.5+Math.random()*.25;
  comets.push({x:-10+Math.random()*W*.7,y:-8,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,len:big?38:22,sz:big?2:1,trail:[]});
  if(!fxRun){fxRun=true;requestAnimationFrame(tick)}
  spawnT=setTimeout(spawn,2500+Math.random()*4500);
}
var last=0;
function tick(t){
  var c=fxCanvas();if(!c||skin()!=='slso8'){comets=[];fxRun=false;if(c)c.getContext('2d').clearRect(0,0,c.width,c.height);return}
  if(t-last<33){requestAnimationFrame(tick);return}last=t;
  var ctx=c.getContext('2d'),W=c.width,H=c.height;ctx.clearRect(0,0,W,H);
  comets=comets.filter(function(m){return m.x-m.len<W+10&&m.y-m.len<H+10});
  comets.forEach(function(m){
    m.x+=m.vx;m.y+=m.vy;m.trail.unshift([m.x,m.y]);if(m.trail.length>m.len)m.trail.pop();
    for(var k=m.trail.length-1;k>0;k--){var p=m.trail[k],f=k/m.len;if(f>.55&&(k&1))continue;
      ctx.fillStyle=f>.7?'#8d697a':f>.4?'#d08159':'#ffaa5e';var w=f<.25&&m.sz>1?2:1;ctx.fillRect(p[0]|0,p[1]|0,w,w)}
    ctx.fillStyle='#ffd4a3';ctx.fillRect((m.x|0)-m.sz,(m.y|0)-m.sz+1,m.sz*2+1,m.sz*2-1);ctx.fillRect((m.x|0)-m.sz+1,(m.y|0)-m.sz,m.sz*2-1,m.sz*2+1);
    ctx.fillStyle='#ffecd6';ctx.fillRect(m.x|0,m.y|0,1,1);
  });
  if(comets.length){requestAnimationFrame(tick)}else{fxRun=false}
}
function startComets(){if(reduce)return;if(spawnT)clearTimeout(spawnT);spawnT=setTimeout(spawn,800)}

/* ---------------- Emerald overworld scene ---------------- */
var E={sky1:'#62acee',sky2:'#73bdf6',sky3:'#9cb4de',cloud:'#ffffff',cloudS:'#dee6ee',hill1:'#41b483',hill2:'#18a46a',g1:'#398b31',g2:'#83c562',g3:'#b4ff83',k:'#102039',red:'#ff625a',gold:'#ffc55a',white:'#ffffff'};
var ES=4,eRun=false,eLast=0,eT0=0;
/* original mascot: a little green T-shirt with leaf wings */
function shirtPix(frame){
  var px=[];
  function inside(x,y){if(y<0||y>11||x<0||x>15)return false;if(y<=4&&(x<=15&&x>=0)){if(y===0&&(x<3||x>12))return false;if(y<=1&&x>=6&&x<=9)return false;return true}return x>=3&&x<=12}
  for(var y=-1;y<=12;y++)for(var x=-1;x<=16;x++){
    if(inside(x,y)){var c=E.hill2;if(x>=10&&y>4)c=E.g1;if(y===2&&x>=6&&x<=9)c=E.g1;
      if((y===6||y===7)&&(x===6||x===7||x===8||x===9)&&!(y===6&&(x===6||x===9)&&false))c=E.red;if(y===8&&(x===7||x===8))c=E.red;if(y===6&&(x===6||x===9))c=E.red;
      px.push([x,y,c])}
    else if(inside(x-1,y)||inside(x+1,y)||inside(x,y-1)||inside(x,y+1))px.push([x,y,E.k])}
  // leaf wings from the shoulders
  var wy=frame?-5:2,wing=[];
  for(var j=0;j<5;j++)for(var i=0;i<7;i++){var dx=i-3,dy=j-2;if(dx*dx/9+dy*dy/4.2<=1)wing.push([i,j])}
  wing.forEach(function(p){px.push([-6+p[0],wy+p[1],E.g3]);px.push([15+p[0],wy+p[1],E.g3])});
  px.push([-3,wy+2,E.g1],[-2,wy+2,E.g1],[18,wy+2,E.g1],[17,wy+2,E.g1]);
  // eyes
  px.push([5,4,E.k],[10,4,E.k],[5,3,E.white],[10,3,E.white]);
  return px;
}
var SPR=[shirtPix(0),shirtPix(1)];
function drawScene(t){
  var cv=document.getElementById('em-scene');if(!cv||skin()!=='rs')return false;
  var r=cv.getBoundingClientRect(),W=Math.ceil(r.width/ES),H=Math.ceil(r.height/ES);if(W<10||H<10)return true;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  var ctx=cv.getContext('2d');
  // sky bands
  var bands=[E.sky1,E.sky2,E.sky3];var gy=H-Math.max(10,Math.round(H*.16));
  for(var y=0;y<gy;y++){var f=y/gy+(B4[y&3][0]-7.5)/80;ctx.fillStyle=f<.45?bands[0]:f<.8?bands[1]:bands[2];ctx.fillRect(0,y,W,1)}
  // clouds drift
  var drift=reduce?0:(t/1000*2)%(W+60);
  [[.12,.18,10],[.5,.1,14],[.78,.28,9],[.32,.4,7]].forEach(function(c,i){var cx=((c[0]*W+drift*(i%2?0.6:1))%(W+60))-30,cy=c[1]*H,s=c[2];
    ctx.fillStyle=E.cloudS;ctx.fillRect(cx-s,cy+1,s*2,3);ctx.fillStyle=E.cloud;ctx.fillRect(cx-s+1,cy,s*2-2,3);ctx.fillRect(cx-s/2,cy-2,s,3);ctx.fillRect(cx-s/4,cy-3,s/2,2)});
  // a strip of sea on the horizon, with drifting wave glints
  ctx.fillStyle='#528bc5';ctx.fillRect(0,gy-11,W,11);ctx.fillStyle='#62a4de';ctx.fillRect(0,gy-11,W,2);
  var wv=reduce?0:Math.floor(t/600)%8;ctx.fillStyle='#ffffff';
  for(var x=(wv%8);x<W;x+=16){ctx.fillRect(x,gy-8+((x>>4)&1)*2,3,1)}
  // hills
  for(var x=0;x<W;x++){var h1=Math.round(gy-6-4*Math.sin(x/17)-3*Math.sin(x/7+1));ctx.fillStyle=E.hill1;ctx.fillRect(x,h1,1,gy-h1);
    var h2=Math.round(gy-2-3*Math.sin(x/11+2));ctx.fillStyle=E.hill2;ctx.fillRect(x,h2,1,gy-h2)}
  // grass ground with tall-grass tufts
  ctx.fillStyle=E.g2;ctx.fillRect(0,gy,W,H-gy);
  ctx.fillStyle=E.g1;for(x=0;x<W;x++){if((x*7)%5===0)ctx.fillRect(x,gy+((x*13)%(H-gy)),1,1)}
  var sway=reduce?0:Math.round(Math.sin(t/400));
  for(x=2;x<W;x+=6){var bx=x,by=gy+3+((x*5)%Math.max(1,H-gy-6));ctx.fillStyle=E.g1;ctx.fillRect(bx,by,1,3);ctx.fillRect(bx+2,by-1,1,4);ctx.fillRect(bx+4,by,1,3);
    ctx.fillStyle=E.g3;ctx.fillRect(bx+sway,by-1,1,1);ctx.fillRect(bx+2+sway,by-2,1,1);ctx.fillRect(bx+4+sway,by-1,1,1)}
  // flying mascot: drifts across the top of the scene and wraps around
  var sx=reduce?W*.72:((t/1000*7)%(W+44))-24,sy=7+Math.round(Math.sin(t/450)*1.5);
  var fr=reduce?0:(Math.floor(t/220)%2);
  SPR[fr].forEach(function(p){ctx.fillStyle=p[2];ctx.fillRect(Math.round(sx)+p[0],Math.round(sy)+p[1],1,1)});
  // shadow on the grass
  ctx.fillStyle=E.g1;ctx.fillRect(Math.round(sx)+2,gy+2,12,1);
  return true;
}
function eLoop(t){if(!drawScene(t)){eRun=false;return}if(reduce){eRun=false;return}
  requestAnimationFrame(function(n){if(n-eLast<90){requestAnimationFrame(eLoop);return}eLast=n;eLoop(n)})}
function startScene(){if(skin()!=='rs')return;if(!eRun){eRun=true;eLoop(performance.now())}}

function all(force){drawSky(force);startComets();startScene()}
var to;addEventListener('resize',function(){clearTimeout(to);to=setTimeout(function(){drawSky(false);if(skin()==='rs'){eRun=false;startScene()}},150)});
document.addEventListener('visibilitychange',function(){if(!document.hidden)startComets()});
window.FX={redraw:function(){all(true)}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){all(true)});else all(true);
})();
