(() => {
'use strict';
const canvas = document.createElement('canvas');
canvas.id='gallery-art';
canvas.setAttribute('aria-hidden','true');
document.body.prepend(canvas);
const ctx = canvas.getContext('2d');
// Scene order: ['回路','銃弾','標的捕捉','黒い雨','紋章','時計','機密記録'];
const spans = [1.4,2.4,2.6,1.9,1.8,1.8,1.9];
const tau = Math.PI * 2;
const red = '#a12732', wine = '#64151d', gray = '#89898b', black = '#090909';
const clamp = n => Math.max(0, Math.min(1,n));
const ramp = (t,a,b) => clamp((t-a)/(b-a));
function ease(t,a=0,b=1) {
  const u = ramp(t,a,b);
  return u*u*(3-2*u);
}
function hash(i) {
  const n = Math.sin(i*71.43+2.15)*43157;
  return n-Math.floor(n);
}
let w,h,unit,offsets,parts;
function transform(x,y,angle,draw,sx=1,sy=sx) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(sx,sy);
  draw();
  ctx.restore();
}
function box(x,y,width,height,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,width,height);
}
function shape(path,fill,stroke,width=1) {
  if(fill){ctx.fillStyle=fill;ctx.fill(path)}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path)}
}
function line(points,color,width=1,progress=1) {
  if(progress<=0)return;
  const path=new Path2D();
  path.moveTo(...points[0]);
  let length=0;
  for(let i=1;i<points.length;i++){
    path.lineTo(...points[i]);
    length+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  }
  if(progress<1)ctx.setLineDash([length*progress,length+1]);
  shape(path,null,color,width);
  ctx.setLineDash([]);
}
function ring(x,y,r,color,width=1,start=0,end=tau,ratio=1) {
  const p=new Path2D();
  p.ellipse(x,y,r,r*ratio,0,start,end);
  shape(p,null,color,width);
}
function fastener(x,y,r,angle) {
  transform(x,y,angle,()=>{
    ctx.beginPath();
    ctx.arc(0,0,r,0,tau);
    ctx.fillStyle='#101014';
    ctx.fill();
    ring(0,0,r,'#55555a',1.4);
    ring(0,0,r*.75,'#96969b',2,.5,3.8);
    const socket=new Path2D();
    for(let i=0;i<6;i++)socket.lineTo(Math.cos(i*tau/6)*r*.43,Math.sin(i*tau/6)*r*.43);
    socket.closePath();
    shape(socket,black,'#656569',1);
  });
}
function circuit(t) {
  const x=w*.13, y=h*.31, bend=Math.min(w*.085,90,h*.13);
  const base=h*.61+bend, rise=Math.min(w*.09,h*.23);
  // Offset the 45-degree corners along their bisectors to keep the bevel continuous.
  function contour(d) {
    const inset=d*(Math.SQRT2-1);
    return [[0,y+d],[x-inset,y+d],[x+bend-d,y+bend+inset],
      [x+bend-d,h*.61+inset],[x+2*bend-inset,base+d],
      [w*.82+inset,base+d],[w*.82+rise+inset,base-rise+d],[w,base-rise+d]];
  }
  const seam=contour(0);
  const open=ease(t,.7,1);
  const scale=Math.min(1,unit/720);
  if(open)weapons(0);
  for(const side of [-1,1]){
    transform(0,side*open*h*.91,0,()=>{
      const plate=new Path2D();
      seam.forEach(([a,b])=>plate.lineTo(a,b));
      const edge=side<0?0:h;
      plate.lineTo(w,edge);plate.lineTo(0,edge);plate.closePath();
      ctx.clip(plate);
      box(0,0,w,h,black);
      ctx.save();
      ctx.globalAlpha=ease(t,.15,.53);
      const metal=ctx.createLinearGradient(0,0,w,h);
      metal.addColorStop(0,'#26262a');
      metal.addColorStop(.42,'#101013');
      metal.addColorStop(1,'#222226');
      box(0,0,w,h,metal);
      // Two unequal recessed panels, each closed against the viewport edge.
      const panel=new Path2D();
      const points=side<0
        ? [[w*.67,0],[w*.67,h*.16],[w*.73,h*.16+w*.06],[w*.84,h*.16+w*.06],[w*.88,h*.16+w*.02],[w,h*.16+w*.02],[w,0]]
        : [[0,h*.68],[x*.52,h*.68],[x*.52+bend*.68,h*.68+bend*.68],[x*.52+bend*.68,h*.85],[w*.34,h*.85],[w*.34+h*.07,h*.92],[w*.34+h*.07,h],[0,h]];
      points.forEach(point=>panel.lineTo(...point));
      panel.closePath();
      shape(panel,'#111114','#38383d',2);
      const bolts=side<0?[[.052,.24],[.94,.135],[.79,.19]]:[[.057,.78],[.95,.85]];
      bolts.forEach(([a,b],i)=>fastener(w*a,h*b,10*scale,i+.3));
      transform(w*.945,base-rise-55*scale,0,()=>{
        for(let i=0;i<5;i++)line([[i*11-26,0],[i*11-16,-18]],'#080809',6);
      },scale);
      ctx.restore();
      const steps=side<0?[14,22,48]:[14,32];
      steps.forEach((distance,i)=>{
        const route=contour(side*distance*scale);
        const draw=ease(t,.08+i*.072,.41+i*.09);
        line(route,i===0?'#080809':'#49494e',i===0?9*scale:1.4,draw);
        if(i===0)line(route,'#67676b',1,draw);
      });
      line(seam,wine,24*scale,ease(t,0,.34));
      line(seam,red,12*scale,ease(t,0,.34));
      line(seam,'#d39a9c',1.5,ease(t,.04,.38));
    });
  }
}
// Right-facing artwork. The centre of the exposed muzzle is local (0, 0).
function pistol(flash) {
  const steel=ctx.createLinearGradient(0,-26,0,22);
  steel.addColorStop(0,'#747478');
  steel.addColorStop(.17,'#454549');
  steel.addColorStop(.72,'#26262a');
  steel.addColorStop(1,'#171719');
  const edge='#99999d';
  const plate=(d,fill,stroke='#68686c',width=1.6)=>shape(new Path2D(d),fill,stroke,width);

  // Swept backstrap, flared base and recessed grip insert.
  plate('M-321 14 H-145 L-162 41 H-186 Q-196 82 -224 84 H-260 Q-272 85 -276 104 L-293 165 L-376 151 L-341 57 Q-335 42 -354 37 L-359 29 Z','#333338',edge,2.4);
  plate('M-247 38 H-174 L-186 63 Q-190 74 -207 74 H-253 Q-260 72 -257 61 Z',black);
  plate('M-243 38 Q-249 59 -221 66 Q-238 54 -231 38 Z','#55555b',edge);
  plate('M-335 54 L-286 51 L-273 70 L-299 152 L-364 141 Z','#141416');
  plate('M-328 61 L-295 60 L-284 72 L-306 142 L-354 134 Z','#29292b','#47474b');
  for(let i=0;i<8;i++){
    const y=75+i*7, x=-330-i*2.45;
    line([[x,y],[x+36,y+6]],'#101012',3);
    line([[x,y-1.6],[x+36,y+4.4]],'#555559',.9);
  }
  line([[-339,62],[-367,144],[-301,155]],wine,4);
  plate('M-378 145 L-291 160 L-293 173 L-384 157 Z','#19191c',edge);
  fastener(-302,69,5,.4);
  fastener(-338,130,5,.4);

  // Underframe, trigger guard and the stepped upper shell.
  plate('M-346 9 H-38 V28 L-52 39 H-163 L-178 46 H-259 L-274 34 H-331 Z','#222225');
  line([[-162,31],[-54,31],[-46,24]],'#66666b',2);
  for(let i=0;i<5;i++)box(-142+i*16,33,8,5,black);
  plate('M-38 -11 H0 V11 H-38 Z',steel,edge,1.6);
  box(-7,-10,5,20,'#171719');
  box(-2,-10,2,20,'#aaa8a6');
  plate('M-339 -24 H-32 L-20 -14 V16 L-31 23 H-328 L-352 11 V-12 Z',steel,edge,2);
  plate('M-341 -24 L-338 -33 H-311 L-305 -24 Z M-58 -24 L-54 -31 H-43 V-24 Z','#27272a');
  line([[-341,-16],[-37,-16],[-24,-6]],'#aaa9a6',1.5);
  line([[-343,11],[-299,17],[-32,17]],black,3);
  plate('M-247 -20 H-170 L-163 -13 V1 H-239 L-247 -6 Z','#101013');
  plate('M-239 -17 H-176 L-170 -11 V-5 H-234 Z','#525258',null);
  line([[-153,-9],[-77,-9],[-67,1],[-32,1]],red,4);
  for(let i=0;i<8;i++){
    const x=-339+i*9;
    line([[x,-12],[x+10,11]],black,5);
    line([[x+3,-12],[x+13,11]],'#77777a',1);
  }
  for(let i=0;i<3;i++)line([[-63+i*11,6],[-58+i*11,13]],black,4);
  plate('M-306 24 L-292 17 H-255 L-261 28 H-304 Z','#39393e');
  fastener(-276,24,6,.1);
  fastener(-203,28,5,.6);
  box(-326,-29,9,3,red);
  ctx.save();
  ctx.globalAlpha=flash;
  line([[-87,-23],[-32,-23],[-20,-12],[-2,-10]],'#ffb7af',3);
  ctx.restore();
}
function muzzleEffect(t,reach) {
  const flight=ease(t,.73,.81);
  const flash=ease(t,.73,.739)*(1-ease(t,.739,.774));
  pistol(flash);
  if(!flight)return;
  const tip=reach*flight;
  const glow=ctx.createLinearGradient(0,0,tip,0);
  glow.addColorStop(0,'#a1273277');
  glow.addColorStop(.86,'#b12431');
  glow.addColorStop(1,'#ffe1d6');
  line([[0,0],[tip,0]],glow,4);
  line([[Math.max(0,tip-94),0],[tip,0]],'#ffe1d6',1.6);
  if(flash>0){
    ctx.save();
    ctx.globalAlpha=flash;
    const halo=ctx.createRadialGradient(10,0,0,10,0,93);
    halo.addColorStop(0,'#ffd4c4');
    halo.addColorStop(.25,'#d03944b0');
    halo.addColorStop(1,'#a1273200');
    box(-83,-93,186,186,halo);
    shape(new Path2D('M0 -6 L22 -9 L50 -29 L37 -8 L111 0 L48 6 L66 19 L25 10 L13 22 L8 6 L0 6Z'),'#ed6d68');
    shape(new Path2D('M0 -5 L23 -4 L39 -12 L31 -3 L80 0 L27 5 L15 10 L0 5Z'),'#fff0e5');
    ctx.restore();
  }
  const age=ramp(t,.735,.805);
  if(age>0&&age<1){
    ctx.save();
    ctx.globalAlpha=1-age;
    for(let i=0;i<9;i++){
      const angle=(i%2?1:-1)*(.13+hash(i)*.57);
      const distance=(40+hash(i+20)*100)*age;
      transform(0,0,angle,()=>line([[distance,0],[distance+14*(1-age),0]],i%3?red:'#d9b7ab',1.7));
    }
    ctx.restore();
  }
}
function weapons(t) {
  box(0,0,w,h,black);
  const size=Math.min(w*.17,h*.17);
  for(let i=0;i<5;i++){
    const p=ramp(t,i*.065,.33+i*.065), x=w*(.085+i*.2075), y=(p*1.5-.25)*h;
    if(p===0||p===1)continue;
    for(let j=-2;j<=2;j++)line([[x+j*6,y-size*2.7],[x+j*6,y]],j?'#5a393e':red,j?1:5);
    transform(x,y,p*tau*1.35,()=>{
      shape(new Path2D('M-16 64V-16L-13-21Q-12-53 0-66Q12-53 13-21L16-16V64Z'),'#434346',gray,2);
      box(-16,-16,32,9,red);box(-17,54,34,6,gray);box(-10,-11,4,60,gray);
      line([[-7,-27],[-5,-42],[0,-56]],'#bebebe',2);
    },size/130);
  }
  const scale=Math.min(w*.00148,h*.00094,(w<900?w*.7:Math.max(190,(w-820)/2))*.92/420);
  const center=Math.max(w*.105,scale*194);
  const y=h*.46;
  const fall=ease(t,.42,.61);
  const angle=(ease(t,.61,.73)-1)*Math.PI/2;
  const muzzleX=center+212*scale;
  transform(center,(y+scale*200)*fall-scale*200,angle,()=>{
    ctx.translate(212,0);
    muzzleEffect(t,(w-muzzleX)/scale);
  },scale);
  if(t>.8){
    const zip=(t-.8)*6;
    const gap=a=>h*.6*ease(zip-Math.abs(a-muzzleX)/w*.32,0,.82);
    ctx.save();ctx.beginPath();
    for(let a=0;a<=w+5;a+=5)ctx.lineTo(a,y-gap(a));
    for(let a=w+5;a>=0;a-=5)ctx.lineTo(a,y+gap(a));
    ctx.clip();city(0);ctx.restore();
  }
}
const hits=[[.12,.3,.4],[.89,.52,.52],[.15,.78,.66]];
// Cache the architectural detail. Only the camera and traffic move on scroll.
let cityLayers;
function cityLayer(travel,paint){
  const surface=document.createElement('canvas');
  const width=Math.ceil(w+travel);
  const ratio=Math.min(1.25,canvas.width/w);
  surface.width=Math.ceil(width*ratio);
  surface.height=Math.ceil(h*ratio);
  const g=surface.getContext('2d');
  g.scale(surface.width/width,surface.height/h);
  paint(g,width);
  return {surface,width,travel};
}
function bloom(g,x,y,r,color){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);
  light.addColorStop(1,'#cc263800');
  g.fillStyle=light;
  g.fillRect(x-r,y-r,2*r,2*r);
}
// Project from the closest vertical corner. Both axes recede to the same
// pair of vanishing points throughout the panorama.
function tower(g,left,top,width,seed,far,view){
  const {west,east,horizon}=view;
  const x=left+width*(.38+.24*hash(seed+8));
  const depthL=(x-left)/(left-west);
  const depthR=(left+width-x)/(east-left-width);
  function project(u,v,z){
    const a=u*depthL,b=v*depthR;
    return [(x+a*west+b*east)/(1+a+b),horizon+(top+z-horizon)/(1+a+b)];
  }
  function polygon(corners,color){
    g.beginPath();
    for(const [u,v,z] of corners)g.lineTo(...project(u,v,z));
    g.closePath();
    g.fillStyle=color;
    g.fill();
  }
  function edge(from,to,color,weight=1){
    g.beginPath();
    g.moveTo(...project(...from));
    g.lineTo(...project(...to));
    g.strokeStyle=color;
    g.lineWidth=weight;
    g.stroke();
  }
  const lit=far?'#48232e':'#332630';
  const shade=far?'#331923':'#14131b';
  const rim=far?'#88424d':'#ae646c';
  const pitch=Math.max(5,Math.min(far?10:23,width*(.075+.045*hash(seed+19))));
  const style=seed%4;
  const bottom=(h-top)+h*(depthL+depthR);
  function block(lo,hi,z,base,windows){
    if(top+z>horizon){
      polygon([[lo,lo,z],[hi,lo,z],[hi,hi,z],[lo,hi,z]],far?'#61313b':'#51414a');
    }
    for(const right of [false,true]){
      const point=(f,y)=>right?[lo,f,y]:[f,lo,y];
      function band(start,end,y,height,color){
        polygon([point(start,y),point(end,y),point(end,y+height),point(start,y+height)],color);
      }
      band(lo,hi,z,base-z,right?shade:lit);
      edge(point(lo,z),point(hi,z),rim,far?.8:1.6);
      if(!windows)continue;
      const cols=Math.max(3,Math.round(width*(right?.42:.58)/pitch*1.65));
      for(let row=0;row*pitch+pitch<base;row++){
        const y=(row+.33)*pitch;
        const key=seed*5017+row*79+(right?37:0);
        const strip=style===1&&row%8===1;
        band(.025,.975,y,pitch*.56,right?'#100f17':far?'#331a22':'#1a151d');
        for(let col=0;col<cols;col++){
          const value=hash(key+col);
          if(!strip&&value<.69)continue;
          g.globalAlpha=far?.42:right?.54:.84;
          const color=strip?'#bb4456':value>.946?'#e7beb6':value>.81?'#ab4856':'#7e6971';
          band((col+.14)/cols,(col+.85)/cols,y+.08*pitch,pitch*(style===3?.24:.39),color);
        }
        g.globalAlpha=1;
        if(!far&&row%9===6)band(0,1,y+pitch*.66,pitch*.14,'#0c0b12');
      }
      if(!far&&style===2)band(.02,.039,1,Math.min(bottom,pitch*17),'#bb3345');
    }
    edge([lo,lo,z],[lo,lo,base],far?'#68303a':'#59404c');
  }
  block(0,1,0,bottom,true);
  const cap=width*(.08+hash(seed+11)*.15);
  block(.12,.88,-cap,0,false);
  if(style===0||style===3)block(.27,.73,-cap*1.85,-cap,false);
  if(style!==1){
    const mast=-cap*2-width*(.16+.48*hash(seed));
    const base=style===2?-cap:-cap*1.85;
    edge([.43,.43,base],[.43,.43,mast],shade,far?1.4:2.5);
    edge([.59,.59,base],[.59,.59,mast*.83],shade,1.5);
    const [a,b]=project(.43,.43,mast);
    bloom(g,a,b,far?8:17,'#ff37489a');
    g.fillStyle='#ff8084';
    g.fillRect(a-1.5,b-1.5,3,3);
  }
}
function district(g,width,far){
  const setback=Math.max(width*.42,h*.58,unit*.52);
  const view={west:-setback,east:width+setback,horizon:h*.48};
  let x=-unit*.07;
  for(let i=0;x<width;i++){
    const seed=i+(far?11:94);
    const size=unit*(far?.035:.09)*(1+hash(seed)*1.25);
    const top=h*((far?.16:.36)+hash(seed+198)*.38);
    tower(g,x,top,size,seed,far,view);
    x+=size*.87;
  }
  const haze=g.createLinearGradient(0,0,0,h);
  haze.addColorStop(.14,'#65142400');
  haze.addColorStop(.62,far?'#ae384586':'#9a263635');
  haze.addColorStop(1,'#09090e');
  g.fillStyle=haze;
  g.fillRect(0,0,width,h);
}
function streetFront(g,width){
  const scale=unit/900;
  for(const right of [false,true]){
    g.save();
    g.translate(right?width:0,h*(right?.33:.46));
    g.scale(right?-scale:scale,scale);
    g.fillStyle='#100f15';
    g.fillRect(-5,0,143,h/scale);
    g.fillRect(22,-52,70,52);
    g.fillStyle='#40333c';
    g.fillRect(0,0,140,5);
    for(let i=0;i<8;i++){
      const top=20+i*92;
      g.fillStyle='#30242b';
      g.fillRect(0,top,118,68);
      g.fillStyle='#08090d';
      g.fillRect(4,top+4,110,59);
      g.fillStyle=i%3?'#783340':'#c2716f';
      g.fillRect(16,top+9,46,35);
      g.fillStyle='#17151b';
      for(let j=0;j<5;j++)g.fillRect(16,top+11+j*6,46,2);
      g.fillStyle='#08080c';
      g.fillRect(0,top+54,147,9);
      g.strokeStyle='#66505a';
      g.lineWidth=1.5;
      g.beginPath();
      g.moveTo(0,top+31);g.lineTo(145,top+31);
      for(let j=0;j<10;j++){
        g.moveTo(j*15,top+31);g.lineTo(j*15,top+54);
      }
      g.stroke();
      g.save();
      g.translate(i%2?122:34,top+62);
      if(i%2)g.scale(-1,1);
      g.strokeStyle='#09090c';g.lineWidth=6;
      g.beginPath();g.moveTo(0,0);g.lineTo(88,85);g.stroke();
      for(let j=0;j<11;j++)g.fillRect(j*8,j*7.7,15,4);
      g.restore();
    }
    const signY=right?49:122;
    const signText=right?'東雲総合管理':'深夜営業';
    const signHeight=signText.length*32+19;
    g.fillRect(136,signY+11,50,6);
    g.fillRect(136,signY+signHeight-12,50,6);
    g.translate(181,signY);
    if(right)g.scale(-1,1);
    bloom(g,0,signHeight/2,128,'#ce1d3788');
    g.fillStyle='#270e18';g.fillRect(-23,-3,46,signHeight+8);
    g.strokeStyle='#d33a50';g.lineWidth=2;g.strokeRect(-19,0,38,signHeight);
    g.fillStyle='#f29692';g.font='bold 26px sans-serif';g.textAlign='center';
    g.shadowBlur=9;g.shadowColor='#ee213d';
    [...signText].forEach((letter,i)=>g.fillText(letter,0,33+i*32));
    g.restore();
  }
  for(let i=0;i<3;i++){
    g.strokeStyle='#100e15';g.lineWidth=(i===0?4:2)*scale;
    g.beginPath();g.moveTo(0,h*(.22+i*.022));
    g.quadraticCurveTo(width*.53,h*(.64+i*.065),width,h*(.128+i*.017));g.stroke();
  }
}
function skyline(t){
  if(!cityLayers){
    cityLayers=[
      cityLayer(unit*.094,(g,width)=>district(g,width,true)),
      cityLayer(unit*.094,(g,width)=>district(g,width,false)),
      cityLayer(unit*.155,streetFront)
    ];
  }
  const sky=ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#100f18');sky.addColorStop(.36,'#702031');sky.addColorStop(.75,'#ce5057');
  box(0,0,w,h,sky);
  bloom(ctx,w*.78,h*.32,unit*.39,'#ff686c70');
  const progress=clamp(t/.4);
  for(const [index,layer] of cityLayers.entries()){
    ctx.drawImage(layer.surface,-progress*layer.travel,0,layer.width,h);
    if(index!==1)continue;
    // An elevated road curves into the valley between the towers.
    const road=new Path2D();
    road.moveTo(-w*.06,h*.94);
    road.bezierCurveTo(w*.22,h*.61,w*.53,h*.92,w*1.1,h*.48);
    ctx.save();
    ctx.translate(0,unit*.046);
    shape(road,null,'#0c0a11',unit*.082);
    ctx.restore();
    shape(road,null,'#57303b',unit*.042);
    shape(road,null,'#160e16',unit*.037);
    ctx.save();
    ctx.shadowColor='#ff2139';ctx.shadowBlur=11;
    ctx.setLineDash([unit*.083,unit*.23,unit*.024,unit*.135]);
    ctx.lineDashOffset=-progress*unit*.86;
    shape(road,null,'#fa5360',unit*.004);
    ctx.translate(0,-unit*.011);
    ctx.lineDashOffset=progress*unit*.6;
    shape(road,null,'#e0b6b8',unit*.002);
    ctx.restore();
  }
}
function sight(t){
  let x=w*1.35,y=h*.18;
  for(const [a,b,time] of hits){
    const p=ease(t,time-(time===.4?.4:.11),time-.01);
    x+=(a*w-x)*p;y+=(b*h-y)*p;
  }
  transform(x,y,t*4,()=>{
    for(let j=0;j<80;j++)transform(0,0,j*tau/80,()=>box(183,0,j%5?10:29,2,'#afabad'));
    ring(0,0,177,gray,2);ring(0,0,145,red,10,-t*9,4.9-t*9);
    ring(0,0,39,'#bbb',2);
    for(let j=0;j<4;j++)transform(0,0,j*tau/4,()=>box(28,-2,132,4,'#d0caca'));
  },unit/700);
}
// Voronoi clipping adapted from MimmyLab ML-015, with viewport-relative impacts.
function fracture(){
  const seeds=Array.from({length:69},(_,i)=>[hash(i+44)*w,hash(i+312)*h]);
  for(const [a,b] of hits)for(let j=0;j<19;j++){
    const r=(.015+.025*Math.sqrt(j))*unit;
    seeds.push([a*w+r*Math.cos(j*2.4),b*h+r*Math.sin(j*2.4)]);
  }
  const pieces=seeds.map(([x,y],i)=>{
    let poly=[[0,0],[w,0],[w,h],[0,h]];
    seeds.forEach(([a,b],j)=>{
      if(i===j)return;
      const distance=([u,v])=>(u-(x+a)/2)*(a-x)+(v-(y+b)/2)*(b-y);
      const cut=[];
      poly.forEach((p,k)=>{
        const q=poly[(k+1)%poly.length],s=distance(p),d=distance(q);
        if(s<=0)cut.push(p);
        if((s<=0)!==(d<=0))cut.push(p.map((v,n)=>v+(q[n]-v)*s/(s-d)));
      });
      poly=cut;
    });
    const path=new Path2D();
    poly.forEach(p=>path.lineTo(...p));path.closePath();
    const dist=hit=>Math.hypot(x-hit[0]*w,y-hit[1]*h);
    const near=hits.reduce((a,b)=>dist(a)<dist(b)?a:b);
    return {x,y,path,landX:x+Math.sign(x-near[0]*w)*unit*.16*hash(i),landY:h*(.62+.3*hash(i+33)),delay:hash(i+9)*.26};
  });
  const targets=w<600?[[.19,.68],[.8,.83]]:[[.1,.72],[.88,.8],[.41,.89],[.68,.66]];
  targets.forEach(([a,b],i)=>{
    const distance=piece=>Math.hypot(piece.landX-a*w,piece.landY-b*h);
    const nearest=pieces.slice(0,69).reduce((u,v)=>distance(u)<distance(v)?u:v);
    nearest.splash=true;
    nearest.delay=.018+i*.063;
  });
  return pieces;
}
const pane=document.createElement('canvas');
function city(t){
  const drop=ramp(t,.74,1);
  const shake=hits.reduce((sum,[,,start])=>sum+(t>=start?Math.cos((t-start)*125)*(1-ease(t,start,start+.06)):0),0);
  transform(w*.5+shake*9,h*.5-shake*6,shake*.01,()=>{
    ctx.translate(-w/2,-h/2);
    skyline(Math.min(t,.4));sight(Math.min(t,.7));
    hits.forEach(([a,b,time],i)=>{
      if(t<time)return;
      transform(w*a,h*b,0,()=>{
        for(let j=0;j<18;j++)transform(0,0,j*tau/18,()=>{
          const end=unit*(.07+.2*hash(j+i*18));
          line([[0,0],[end*.3,4],[end*.65,-6],[end,1]],'#c4bfc2',1.6,ease(t,time,time+.025));
          line([[0,0],[end*.3,4],[end*.48,18]],gray,1);
        });
        ctx.beginPath();ctx.arc(0,0,unit*.026,0,tau);ctx.fillStyle=black;ctx.fill();
        ring(0,0,unit*.026,'#ddd',4);
      });
    });
  },1+Math.abs(shake)*.06);
  if(!drop)return;
  pane.getContext('2d').drawImage(canvas,0,0);
  rain(0,drop);
  parts.forEach(({x,y,path,landX,landY,delay},i)=>{
    const p=ramp(drop,delay,delay+.72);
    if(p<1)transform(x+(landX-x)*p,y+(landY-y)*p*p-Math.sin(p*Math.PI)*h*.12,p*(hash(i)-.5)*5,()=>{
      ctx.translate(-x,-y);ctx.clip(path);
      ctx.drawImage(pane,0,0,w,h);
      shape(path,null,'#aaa',2);
    },Math.cos(p*4),1);

  });
}
// The reflected city is static at the end of scene 3. Sample it in narrow
// strips for surface drift, then refract those strips at each moving crest.
let reflection;
const water=document.createElement('canvas');
function waterSurface(time){
  if(!reflection){
    reflection=document.createElement('canvas');
    reflection.width=water.width=canvas.width;
    reflection.height=water.height=canvas.height;
    ctx.save();
    ctx.translate(0,h);
    ctx.scale(1,-1);
    skyline(.4);
    ctx.restore();
    reflection.getContext('2d').drawImage(canvas,0,0);
  }
  const g=water.getContext('2d');
  const width=water.width,height=water.height;
  const scale=height/h;
  const margin=Math.ceil(12*scale);
  for(let row=0;row<height;){
    const depth=row/height;
    const band=Math.max(1,Math.round(scale*(1+depth*2)));
    const y=row/scale;
    const swell=Math.sin(y*.088-time*21)+.56*Math.sin(y*.217+time*32);
    const fine=Math.sin(y*.68-time*43+Math.sin(y*.32)*2);
    const amplitude=scale*(.42+depth*1.6);
    const dx=amplitude*(swell*1.85+fine);
    const dy=amplitude*(swell+fine*1.55);
    const sourceY=Math.max(0,Math.min(height-band,row+dy));
    g.drawImage(reflection,margin+dx,sourceY,width-2*margin,band,0,row,width,band);
    row+=band;
  }
  ctx.drawImage(water,0,0,w,h);
}
function wave(x,y,age,size){
  if(age<=0||age>=1)return;
  const radius=size*(1-(1-age)**2);
  const tilt=.16+.18*y/h;
  const strength=(1-age)*ease(age,0,.065);
  ctx.save();
  ctx.translate(x,y);
  // Closely spaced samples across the wave alternate between compression
  // and expansion. Clip each sample to the moving elliptical band.
  const spread=Math.min(radius*.28,Math.max(3,size*.075));
  for(let i=0;i<7;i++){
    const outer=radius-i*spread*.45;
    if(outer<=0)break;
    const inner=Math.max(0,outer-spread*.45-1);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0,0,outer,outer*tilt,0,0,tau);
    ctx.moveTo(inner,0);
    ctx.ellipse(0,0,inner,inner*tilt,0,0,tau);
    ctx.clip('evenodd');
    const offset=Math.sin((i+1)*1.31)*strength*spread;
    const zoom=1+offset/Math.max(radius,1);
    ctx.scale(zoom,1+(zoom-1)*1.6);
    ctx.drawImage(water,-x,-y,w,h);
    ctx.restore();
  }
  ctx.globalAlpha=.74*strength;
  ring(0,0,radius,'#f2c6bd',1.35,.23,2.86,tilt);
  ring(0,0,radius,'#b69399',.95,3.49,5.74,tilt);
  ring(0,0,radius*.85,'#140e19',1.6,.48,3.1,tilt);
  ctx.restore();
}
function raindrop(x,y,age,depth){
  const size=.56+depth*.68;
  if(age<0){
    const fall=1+age/.092;
    if(fall<=0)return;
    const remaining=y*(1-fall*fall);
    const length=(6+16*fall)*size;
    transform(x+remaining*.14,y-remaining,.139,()=>{
      ctx.globalAlpha=ease(fall,0,.18);
      const trail=ctx.createLinearGradient(0,-length,0,1);
      trail.addColorStop(0,'#b2acba00');
      trail.addColorStop(.78,'#c5bec988');
      trail.addColorStop(1,'#ffe8db');
      ctx.fillStyle=trail;
      ctx.beginPath();
      ctx.moveTo(0,-length);
      ctx.quadraticCurveTo(3*size,1,0,1);
      ctx.quadraticCurveTo(-3*size,1,0,-length);
      ctx.fill();
    });
    return;
  }
  wave(x,y,age/.112,unit*.092*size);
  const p=age/.023;
  if(p>=1)return;
  ctx.save();
  ctx.globalAlpha=1-p;
  ctx.fillStyle='#ffe0d7';
  for(let j=0;j<5;j++){
    const dx=(j-2)*8*size*p;
    const lift=(11+hash(j+2)*17)*size*4*p*(1-p);
    ctx.beginPath();
    ctx.ellipse(x+dx,y-lift,1.25*size,(2.3-p)*size,dx*.035,0,tau);
    ctx.fill();
  }
  ctx.restore();
}
// The silhouette is reflected in strips so a passing wave can interrupt its contour.
const bird=document.createElement('canvas');
bird.width=440;
bird.height=280;
const flightWing=new Path2D(
  'M-26 -7 Q-13 -35 17 -57 Q32 -73 52 -87 L89 -118 Q94 -120 91 -113 L70 -87 '+
  'Q118 -119 116 -109 L82 -78 Q133 -100 129 -90 L91 -66 Q136 -77 133 -69 L93 -52 '+
  'Q130 -56 125 -49 L79 -36 Q109 -35 104 -30 L65 -23 Q39 -7 8 -2 L-16 6Z'
);
function passingShadow(t){
  const flight=ramp(t,.115,.475);
  if(flight<=0||flight>=1)return;
  const g=bird.getContext('2d');
  g.clearRect(0,0,440,280);
  g.save();
  g.translate(220,140);
  g.rotate(.32);
  g.fillStyle='#030307';
  const beat=Math.sin(flight*tau*1.6);
  for(const side of [-1,1]){
    g.save();
    g.scale(side===1?.93:1,side*(.8+beat*.18));
    g.rotate(.16*beat);
    g.fill(flightWing);
    g.restore();
  }
  g.fill(new Path2D('M-85 1 Q-78 -6 -62 -6 Q-53 -17 -35 -12 Q-6 -22 38 -8 L89 -19 L110 -2 L93 17 L39 8 Q-5 22 -43 10 Q-57 10 -62 2Z'));
  g.restore();
  const scale=Math.min(w*.0011,h*.00145);
  const x=w*(1.28-1.56*flight),y=h*(.61-.39*flight);
  ctx.save();
  ctx.globalAlpha=.72*ease(flight,0,.18)*(1-ease(flight,.8,1));
  for(let row=0;row<280;row+=3){
    const drift=2.2*Math.sin(row*.16+t*39)+1.3*Math.sin(row*.59-t*70);
    ctx.drawImage(bird,0,row,440,3,x+(drift-220)*scale,y+(row-140)*scale,440*scale,3.1*scale);
  }
  ctx.restore();
}

// Local origin is the bare end of the quill, which also anchors the first ripple.
function fallingFeather(t){
  const p=ease(t,.23,.57);
  if(!p||t>=.68)return;
  const swing=Math.sin(p*2.7*Math.PI)*(1-p);
  const x=w*(.55-.19*p+.092*swing);
  const y=h*(-.06+.84*p);
  const size=Math.min(unit/940,1.1);
  ctx.save();
  ctx.globalAlpha=ease(p,0,.09)*(1-ease(t,.57,.67));
  transform(x,y,1.08+swing*.93+ease(t,.57,.67)*.32,()=>{
    drawQuill();
  },size*(.84+.26*Math.cos(p*tau*2)),size);
  ctx.restore();
}

function drawQuill(){
    const vane=new Path2D('M-1 -20 Q-12 -29 -11 -47 L-6 -42 Q-13 -55 -9 -73 L-6 -65 Q-10 -87 14 -128 Q18 -102 12 -88 L7 -82 L13 -85 Q12 -70 5 -60 L12 -66 Q10 -51 3 -45 L8 -47 Q8 -32 -1 -20Z');
    const sheen=ctx.createLinearGradient(-11,0,13,0);
    sheen.addColorStop(0,'#090913');sheen.addColorStop(.48,'#393645');sheen.addColorStop(.59,'#0a0910');sheen.addColorStop(1,'#201923');
    shape(vane,sheen,'#72616c',.65);
    ctx.save();
    ctx.clip(vane);
    for(let i=0;i<31;i++){
      const a=i/31,base=-20-a*95;
      const stem=14*a*a-4*a-1;
      line([[stem-13,base-19],[stem,base],[stem+16,base-25]],i%3?'#d8cbd51e':'#05030b80',.7);
    }
    ctx.restore();
    shape(new Path2D('M0 0 Q-7 -55 13 -122 Q-4 -57 1 0Z'),'#a69998');
    for(let i=0;i<5;i++)shape(new Path2D('M0 -24 Q'+(i*4-8)+' -21 '+(i*5-10)+' -33'),null,'#514752',.8);
}

// Precompute a warped distance field. Scrolling moves a soft dye front through
// the field, so reversing the scroll reproduces the same folds and eddies.
let dye;
function prepareDye(){
  const mask=document.createElement('canvas');
  const scale=540/Math.max(w,h);
  mask.width=Math.ceil(w*scale);
  mask.height=Math.ceil(h*scale);
  const g=mask.getContext('2d');
  const pixels=g.createImageData(mask.width,mask.height);
  const field=new Float32Array(mask.width*mask.height);
  const table=Float32Array.from({length:4096},(_,i)=>hash(i)*2-1);
  function noise(x,y){
    const a=Math.floor(x),b=Math.floor(y);
    const u=ease(x-a),v=ease(y-b);
    const k=a+71*b;
    return (1-v)*((1-u)*table[k&4095]+u*table[(k+1)&4095])+
      v*((1-u)*table[(k+71)&4095]+u*table[(k+72)&4095]);
  }
  for(let i=0;i<field.length;i++){
    const x=((i%mask.width)/mask.width-.36)*w/unit;
    const y=(Math.floor(i/mask.width)/mask.height-.78)*h/unit;
    const distance=Math.hypot(x,y*1.38);
    const u=x*5+noise(4*x,5*y)*.96;
    const v=y*6+noise(5*x+17,6*y)*1.2;
    const swirl=noise(u,v)+.36*noise(3*u,3*v)+.13*noise(9*u,9*v);
    field[i]=distance*(1+.43*swirl)/(Math.hypot(w,h)/unit);
    pixels.data.set([9,9,9,0],i*4);
  }
  return {mask,g,pixels,field};
}
function inkWash(t){
  if(t<=.57)return;
  if(!dye)dye=prepareDye();
  const {mask,g,pixels,field}=dye;
  const p=ramp(t,.57,.99);
  const front=p*p*1.57;
  const softness=.013+.14*p;
  for(let i=0;i<field.length;i++){
    pixels.data[i*4+3]=255*ease(front-field[i],0,softness);
  }
  g.putImageData(pixels,0,0);
  ctx.drawImage(mask,0,0,w,h);
  box(0,0,w,h,'rgba(9,9,9,'+ease(t,.86,.98)+')');
}
function rain(t,drop=1){
  waterSurface(t+(drop-1)*.12);
  passingShadow(t);
  for(const part of parts){
    if(part.splash)wave(part.landX,part.landY,(drop-.72-part.delay+t*2)/.62,unit*.18);
  }
  const tint=ctx.createLinearGradient(0,0,0,h);
  tint.addColorStop(0,'#110e1b45');
  tint.addColorStop(.64,'#390d1e39');
  tint.addColorStop(1,'#0d0914ab');
  box(0,0,w,h,tint);
  const count=w<600?32:68;
  for(let i=0;i<count;i++){
    const impact=.105+(i+hash(i+6)*.7)*.615/count;
    const age=t-impact;
    if(age<-.092||age>.112)continue;
    const depth=hash(i+267);
    const x=w*(.026+.948*((i*.618034+.09)%1));
    raindrop(x,h*(.14+.8*depth),age,depth);
  }
  wave(w*.36,h*.78,(t-.57)/.18,unit*.21);
  fallingFeather(t);
  inkWash(t);
  ctx.save();
  ctx.globalAlpha=ease(t,.82,1);
  crest(0);
  ctx.restore();
}
// Use the same traced crest as the fanclub home page, preserving its cutouts.
const sealImage=new Image(743,959);
const seal=document.createElement('canvas');
seal.width=743;
seal.height=959;
sealImage.onload=()=>{
  const g=seal.getContext('2d');
  g.drawImage(sealImage,0,0,743,959);
  g.globalCompositeOperation='source-in';
  const silver=g.createLinearGradient(0,0,255,959);
  silver.addColorStop(0,'#77747c');
  silver.addColorStop(.32,'#e5dad1');
  silver.addColorStop(.58,'#706873');
  silver.addColorStop(.8,'#cdc0b7');
  silver.addColorStop(1,'#843540');
  g.fillStyle=silver;
  g.fillRect(0,0,743,959);
  render();
};
sealImage.src=document.currentScript.dataset.emblem;

// Start, tip, width and sweep of the separated primary feathers.
const primaries=[
  [119,306,325,22,38,64],[121,315,356,80,43,49],
  [116,327,366,154,46,36],[107,338,353,228,48,27],
  [98,350,328,298,51,19],[84,364,301,357,52,9],
  [67,380,268,406,52,5],[50,396,229,449,47,-6],
  [32,410,188,481,43,-12],[18,426,138,507,36,-15]
];
function primary([x,y,tx,ty,width,sweep],i,t){
  const p=ease(t,.09+i*.023,.49+i*.018);
  const length=Math.hypot(tx-x,ty-y);
  const angle=Math.atan2(ty-y,tx-x);
  const folded=.94-i*.019;
  transform(x,y,folded+(angle-folded)*p,()=>{
    const vane=new Path2D();
    vane.moveTo(0,0);
    vane.bezierCurveTo(length*.26,-width-sweep*.44,length*.74,-sweep*.81,length,0);
    vane.quadraticCurveTo(length*.89,4-sweep*.22,length*.68,width*.34-sweep*.45);
    vane.lineTo(length*.61,width*.22-sweep*.48);
    vane.lineTo(length*.65,width*.46-sweep*.45);
    vane.quadraticCurveTo(length*.35,width-sweep*.37,0,0);
    const wash=ctx.createLinearGradient(0,0,length,0);
    wash.addColorStop(0,'#0a090d');
    wash.addColorStop(.52,i<4?'#5d1e2b':'#302431');
    wash.addColorStop(1,'#141218');
    shape(vane,wash,'#08080a',3);
    ctx.save();
    ctx.clip(vane);
    const shaft=new Path2D();
    shaft.moveTo(0,0);
    shaft.quadraticCurveTo(length*.55,-sweep,length,0);
    shaft.quadraticCurveTo(length*.55,-sweep+5,0,3);
    shape(shaft,i<4?'#c16062':'#847681');
    for(let j=0;j<17;j++){
      const f=.22+j*.039;
      const mid=-2*sweep*f*(1-f);
      const a=f*length;
      line([[a,mid+3],[a+width*.87,mid+width*.48]],'#afa4a52e',1);
      if(j%5===i%5)line([[a,mid-4],[a+width,mid-width*.65]],'#0c090eb0',2);
    }
    ctx.restore();
  },.55+.45*p,.72+.28*p);
}
function spreadWing(t){
  const lift=ease(t,0,.39);
  ctx.save();
  ctx.globalAlpha*=ease(t,0,.15);
  transform(0,434,.49*(1-lift),()=>{
    ctx.translate(0,-434);
    for(let i=primaries.length-1;i>=0;i--)primary(primaries[i],i,t);
    // The shoulder is a continuous scalloped mantle over the feather roots.
    shape(new Path2D('M-18 456 Q12 383 52 347 Q87 308 95 267 Q101 236 148 217 L136 242 L178 217 Q173 246 151 268 L195 245 Q189 276 155 298 L201 279 Q184 318 151 327 L187 323 Q163 351 126 355 L160 359 Q138 383 101 381 L127 396 Q98 412 69 403 L89 426 Q48 420 12 456Z'),'#17151c','#100e12',3);
    shape(new Path2D('M-16 453 Q41 342 85 315 Q114 285 143 223 Q96 263 87 293 Q74 310 41 330 Q0 367 -16 453Z'),'#792330');
    shape(new Path2D('M-10 435 Q9 358 63 322 Q89 308 99 268 Q108 238 148 217 Q111 248 107 276 Q93 314 68 329 Q28 349 -10 435Z'),'#baaaa4');
    for(const [x,y,dx,dy] of [[99,288,60,-48],[98,310,79,-43],[84,334,87,-28],[65,355,84,-14],[43,377,77,-3],[20,405,64,6]]){
      const barb=new Path2D();
      barb.moveTo(x,y);
      barb.quadraticCurveTo(x+dx*.43,y+dy*.45+16,x+dx,y+dy);
      barb.quadraticCurveTo(x+dx*.55,y+dy*.5+29,x-9,y+12);
      shape(barb,'#544952','#0c0a0f',1.7);
    }
  });
  ctx.restore();
}
// Both groups follow one current. Sampling by scroll position keeps the
// spacing and the turn of each feather reversible when the reader scrolls up.
function featherCurrent(t,lane,cy,size){
  const count=w<650?7:13;
  const clearance=size*.81;
  const upper=Math.max(h*.09,(cy-clearance)*.58);
  const lower=Math.min(h*.91,h*.56+Math.min(lane/391,h/650)*235);
  function route(p){
    const bend=ease(p,.19,.84);
    return [w*(1.04-1.08*p),lower+(upper-lower)*bend+.035*h*Math.sin(tau*p)];
  }
  for(const delay of [.16,.47]){
    const lead=(t-delay)/.39;
    for(let i=0;i<count;i++){
      const id=i+(delay>.3?31:1);
      const tail=i/(count-1);
      const p=lead-.32*tail-.018*hash(id);
      if(p<=0||p>=1)continue;
      const [x,y]=route(p);
      const [nextX,nextY]=route(p+.005);
      const phase=hash(id+73)*tau;
      const spread=(.02+.055*Math.sin(Math.PI*tail))*unit;
      const offset=spread*(Math.sin(i*2.4)+.34*Math.sin(phase+9*p));
      const angle=Math.atan2(nextY-y,nextX-x)+Math.PI/2+.24*Math.sin(phase+13*p);
      const length=unit*(.038+.055*hash(id+17));
      const roll=.37+.83*Math.abs(Math.cos(phase+7*p));
      const distance=Math.hypot(x-lane*.5,y+offset-cy);
      ctx.save();
      ctx.globalAlpha*=ease(t,.15,.25)*(1-ease(t,.76,.87))*
        ease(distance,clearance,clearance+length)*(.65+.35*hash(id+5));
      transform(x,y+offset,angle,()=>{
        ctx.translate(0,64);
        drawQuill();
      },length/128*roll,length/128);
      ctx.restore();
    }
  }
}
function crest(t){
  const turn=ease(t,.76,1);
  if(turn>=.5){clock(0,-Math.cos(Math.PI*turn));return}
  const gutter=(w-820)/2;
  const compact=gutter<64;
  const lane=compact?w*.42:gutter;
  const cx=lane*.5,cy=h*(compact?.64:.49);
  const size=Math.min(lane*.56,h*.39);
  const scale=Math.min(lane/391,h/650);
  const squeeze=Math.cos(Math.PI*turn);
  const opacity=ctx.globalAlpha;
  // Carry the two red traces left by the ink across the space behind the cards.
  ctx.save();
  ctx.globalAlpha=opacity*(1-ease(t,.69,.87));
  for(const offset of [0,9]){
    const path=new Path2D();
    path.moveTo(cx,cy+offset);
    path.bezierCurveTo(w*.37,h*.22+offset,w*.59,h*.96+offset,w-lane*.9,h*.67+offset);
    shape(path,null,offset?'#54202c':'#8e2635',offset?1:3);
  }
  ctx.restore();
  featherCurrent(t,lane,cy,size);
  transform(w-lane*.97,(h-550*scale)*.5,0,()=>spreadWing(t),scale*squeeze,scale);
  transform(cx,cy,0,()=>{
    const reveal=ease(t,.02,.44);
    ctx.globalAlpha=opacity*reveal;
    const r=size*.735;
    const halo=ctx.createRadialGradient(0,0,0,0,0,r);
    halo.addColorStop(0,'#42121d');halo.addColorStop(1,'#090909');
    box(-r,-r,2*r,2*r,halo);
    for(let i=0;i<3;i++){
      const angle=-Math.PI/2+(1-reveal)*(i%2?-3:3);
      ring(0,0,r*(.96+i*.045),i===1?wine:'#6b5a61',i===1?3:1,angle,angle+tau*reveal);
    }
    for(let i=0;i<48;i++){
      const major=i%6===0;
      transform(0,0,i*tau/48+(1-reveal)*1.3,()=>{
        box(r*1.05,-.75,r*(major?.07:.025),major?2:1,major?'#b3555d':'#75626a');
      });
    }
    const height=size*seal.height/seal.width;
    ctx.drawImage(seal,-size/2,-height/2,size,height);
  },squeeze,1);
}
// Warm steel and oxidised red metal catch the light on opposite bevels.
function watchMetal(r,copper=false){
  const gradient=ctx.createLinearGradient(-r,-r,r,r);
  const tones=copper?['#551f25','#c27768','#642931','#a34843','#38181f']:
    ['#48434a','#dacbbb','#73646a','#ac9890','#403944'];
  tones.forEach((tone,i)=>gradient.addColorStop(i/4,tone));
  return gradient;
}
function watchDisc(x,y,r,fill){
  const disk=new Path2D();
  disk.arc(x,y,r,0,tau);
  shape(disk,fill);
}
function cog(teeth,pitch,angle,copper){
  const r=teeth*pitch;
  const metal=watchMetal(r,copper);
  const rim=new Path2D();
  const step=tau/teeth;
  for(let i=0;i<teeth;i++){
    for(const [phase,height] of [[-.5,-2.2],[-.32,-2.2],[-.16,1.7],[.16,1.7],[.32,-2.2]]){
      const a=angle+(i+phase)*step;
      const radius=r+pitch*height;
      rim.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);
    }
  }
  rim.closePath();
  const bore=r*.68;
  rim.moveTo(bore,0);
  rim.arc(0,0,bore,0,tau,true);
  shape(rim,metal,'#160f15',.85);
  ring(0,0,r*.79,'#21181f',1.4);
  ring(0,0,r*.74,'#ffe0c180',.9);
  const spokes=teeth>=30?8:5;
  for(let i=0;i<spokes;i++){
    transform(0,0,angle+i*tau/spokes,()=>{
      const arm=new Path2D('M0 -10 Q38 -3 70 -8 L70 8 Q38 3 0 10Z');
      shape(arm,copper?'#955048':'#988881','#31232a',1);
      line([[18,-5],[62,-3]],'#e5cec48a',1);
    },r/100);
  }
  watchDisc(0,0,r*.26,metal);
  ring(0,0,r*.24,'#2b1c1d',1.5);
  fastener(0,0,r*.16,angle);
}
// Pitch radii add up to the centre distance. A tooth on one wheel
// faces the centre of a gap on the other, even on the diagonal runs.
function movement(t){
  const teeth=[24,38,18,32,22];
  const bearings=[1.02,2.24,1.03,2.13];
  const pitch=2.25;
  let x=-38,y=-222;
  let angle=-ease(t,0,.8)*tau*1.7;
  for(let i=0;i<teeth.length;i++){
    const n=teeth[i];
    const fall=ramp(t,.48+(4-i)*.055,.75+(4-i)*.055);
    transform(x+(i%2?1:-1)*fall*70,y+fall*fall*1200,0,()=>{
      cog(n,pitch,angle+fall*(i%2?4:-4),i%2===0);
    });
    if(i===teeth.length-1)break;
    const a=bearings[i],next=teeth[i+1];
    x+=Math.cos(a)*pitch*(n+next);
    y+=Math.sin(a)*pitch*(n+next);
    angle=a+Math.PI+Math.PI/next-(angle-a)*n/next;
  }
}
function pocketWatch(t){
  const silver=watchMetal(180),copper=watchMetal(170,true);
  ring(0,-225,29,silver,8);
  ring(0,-225,23,wine,2);
  box(-12,-204,24,30,copper);
  box(-22,-214,44,21,silver);
  for(let i=-18;i<=18;i+=4)box(i,-213,1.6,19,'#372429');
  watchDisc(0,0,181,'#100f14');
  ring(0,0,176,silver,9);
  ring(0,0,165,copper,6);
  ring(0,0,157,'#78676b',1);
  ring(0,0,110,silver,3);
  ring(0,0,103,copper,4);
  for(let i=0;i<120;i++){
    transform(0,0,i*tau/120,()=>{
      const major=i%10===0;
      box(-.65,-156,major?3:1.3,major?12:i%2?4:7,major?'#e1c7af':'#827479');
      if(major)fastener(0,-165,4.5,i);
    });
  }
  ctx.save();
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 21px Georgia,serif';
  ctx.fillStyle='#d9c9b9';
  const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  hours.forEach((label,i)=>{
    const a=i*tau/12;
    ctx.fillText(label,127*Math.sin(a),-127*Math.cos(a));
  });
  ctx.restore();
  // Open heart: a coiled spring behind two meshing wheels.
  const spring=new Path2D();
  for(let i=0;i<=240;i++){
    const a=i*.15+4*t;
    spring.lineTo((9+i*.34)*Math.cos(a),(9+i*.34)*Math.sin(a));
  }
  shape(spring,null,'#54353b',2);
  const drive=-tau*ease(t,0,.77);
  transform(-38,0,0,()=>cog(24,1.8,drive,false));
  transform(34,0,0,()=>cog(16,1.8,Math.PI/16-1.5*drive,true));
  for(const sign of [-1,1]){
    transform(0,0,0,()=>{
      shape(new Path2D('M-79 44 Q0 80 79 44 L68 64 Q0 87 -68 64Z'),copper,'#130e13',2);
      fastener(-63,58,5,1);fastener(63,58,5,2);
    },1,sign);
  }
  const fade=1-ease(t,.68,.82);
  for(const [length,angle] of [[91,-.98+drive*.26],[133,1.03+drive*2]]){
    transform(0,0,angle,()=>{
      ctx.globalAlpha*=fade;
      shape(new Path2D('M-4 21 L-3 -56 Q-16 -68 0 -100 Q16 -68 3 -56 L4 21Z'),'#e1d3c4','#271e25',1.5);
      shape(new Path2D('M0 -64 L-3 -72 L0 -87 L3 -72Z'),wine);
    },1,length/100);
  }
  watchDisc(0,0,12,silver);
}
function watchChain(x,width,progress,direction,speed){
  const pitch=width*1.24;
  const travel=direction*progress*h*speed;
  const offset=travel%(pitch*2);
  const reach=h*ease(progress,0,.21);
  if(!reach)return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,direction>0?0:h-reach,w,reach);
  ctx.clip();
  ctx.translate(x,offset);
  const metal=ctx.createLinearGradient(-width*.5,0,width*.5,0);
  metal.addColorStop(0,'#493337');
  metal.addColorStop(.19,'#c3a99b');
  metal.addColorStop(.48,'#71575a');
  metal.addColorStop(.78,'#392a32');
  metal.addColorStop(1,'#96675d');
  const link=new Path2D();
  link.roundRect(-width*.4,-width*.81,width*.8,width*1.62,width*.4);
  const edge=new Path2D();
  edge.roundRect(-width*.08,-width*.83,width*.16,width*1.66,width*.08);
  const count=Math.ceil(h/pitch)+4;
  for(let i=-4;i<count;i+=2){
    ctx.save();
    ctx.translate(0,i*pitch);
    shape(link,null,'#09080b',width*.32);
    shape(link,null,metal,width*.19);
    ctx.restore();
  }
  for(let i=-3;i<count;i+=2){
    ctx.save();
    ctx.translate(0,i*pitch);
    shape(edge,'#584145','#160f14',width*.14);
    line([[-width*.045,-width*.71],[-width*.045,width*.6]],'#b69a8c',width*.085);
    ctx.restore();
  }
  ctx.restore();
}
function clock(t,squeeze=1){
  const gutter=(w-820)/2;
  const narrow=gutter<64;
  const lane=narrow?w*.48:gutter;
  const cx=lane*.5,cy=h*(narrow?.37:.49);
  const size=Math.min(lane/410,h/600)*(.86+.14*ease(t,0,.25));
  const train=Math.min(lane/325,h/690);
  const fade=1-ease(t,.78,.94);
  ctx.save();
  ctx.globalAlpha*=fade;
  const linkWidth=Math.min(18,Math.max(9,unit*.018),lane*.09);
  ctx.save();
  ctx.globalAlpha*=.84;
  watchChain(narrow?9:lane*.16,linkWidth,t,1,.54);
  watchChain(narrow?w-8:w-lane*.16,linkWidth*.69,t,-1,.46);
  watchChain(w-lane*.77,linkWidth*.51,t,-1,.32);
  ctx.restore();
  transform(cx,cy,0,()=>{
    const swing=.29*Math.sin(t*tau*3);
    transform(0,0,swing,()=>{
      box(-3,140,6,141,watchMetal(60));
      watchDisc(0,276,28,watchMetal(30,true));
      ring(0,276,22,'#24181c',2);
      fastener(0,276,10,.8);
    });
    pocketWatch(t);
  },size*squeeze,size);
  transform(w-lane*.5,h*(narrow?.62:.51),0,()=>movement(t),train*squeeze,train);
  ctx.restore();
  const stretch=ease(t,.79,.92);
  const needleX=cx+(w/2-cx)*ease(t,.91,1);
  transform(needleX,cy,-tau*3*ease(t,0,.79),()=>{
    const width=3*size+(8-3*size)*stretch;
    const tip=151*size+h*stretch;
    box(-width/2,-tip,width,tip+41*size+h*stretch,red);
    ctx.globalAlpha*=fade;
    ring(0,32*size,8*size,red,3*size);
    watchDisc(0,0,6*size,'#c34b50');
  },squeeze,1);
}
function records(t){
  box(w/2-4,0,8,h,red);
  const burn=ease(t,.66,1);
  let previous=[w/2,0];
  for(let i=0;i<10;i++){
    const side=i%2?1:-1;
    const p=ease(t,i*.041,i*.041+.16);
    const x=w*(.5+side*(.31+.1*hash(i)))+side*(1-p)*w;
    const y=h*(.14+Math.floor(i/2)*.19);
    transform(x,y,hash(i)*.54-.27,()=>{
      box(-112,-99,224,198,'#625e5e');
      box(-102,-88,70,84,'#272429');
      ring(-67,-63,14,gray,7);
      box(-90,-43,46,32,black);
      if(i%3===1){
        box(-102,-88,70,84,'#30282b');
        for(let j=1;j<9;j++)ring(-67,-46,3.4*j,gray,1,.45*j,5+.45*j,1.26);
      }
      if(i%3===2){
        box(-102,-88,70,84,'#372f31');
        for(let j=0;j<6;j++)line([[-98,-84+j*12],[-70,-75+j*10],[-36,-87+j*13]],gray,2);
        line([[-95,-81],[-82,-42],[-45,-18]],red,3);
      }
      for(let j=0;j<13;j++)box(j<6?-18:-99,-85+j*13,(j<6?115:194)*(.45+hash(j+i)*.5),j%4?3:9,black);
      if(i===9&&t>.57)transform(0,0,-.24,()=>{
        box(-86,-32,172,64,wine);ctx.fillStyle='#c19a98';ctx.font='bold 42px serif';ctx.fillText('機 密',-55,15);
      },1+.6*(1-ease(t,.57,.61)));
    },unit/730);
    if(p===1){line([previous,[x,y]],red,4);previous=[x,y]}
  }
  if(burn)for(let i=0;i<w;i+=4){
    const top=h*(1.2-1.5*burn+.08*Math.sin(i*.023+burn*9)+hash(i)*.09);
    box(i,top,4,h*1.5,black);box(i,top,4,9,red);
    box(i,top+hash(i+1)*110,3,5,gray);
  }
  box(0,0,w,h,'rgba(9,9,9,'+ease(t,.95,1)+')');
}
const scenes=[circuit,weapons,city,rain,crest,clock,records];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const grid=document.querySelector('.gallery-grid');
const toolbar=document.querySelector('.gallery-toolbar');
const sensitive=toolbar.querySelector('[data-gallery-sensitive-toggle]');
const showcase=document.createElement('section');
showcase.id='showcase';
showcase.hidden=true;
showcase.setAttribute('aria-label','演出ギャラリー');
showcase.innerHTML='<div class="stage"></div>';
grid.before(showcase);
const stage=showcase.firstElementChild;
const mobile=matchMedia('(max-width:768px)');
let works=[],showStart=0,showEnd=0,stageTop=0;
const frames=Array.from({length:5},()=>{
  const button=document.createElement('button');
  button.type='button';
  button.hidden=true;
  const picture=new Image();
  picture.decoding='async';
  const label=document.createElement('span');
  button.append(picture,label);
  stage.append(button);
  const frame={button,picture,label,source:null};
  button.onclick=()=>frame.source?.click();
  return frame;
});
function sceneOffset(number){
  return Math.floor(number/scenes.length)*offsets.at(-1)+offsets[number%scenes.length];
}
function layoutShow(){
  if(showcase.hidden)return;
  stageTop=(parseFloat(getComputedStyle(toolbar).top)||0)+toolbar.offsetHeight+8;
  showcase.style.setProperty('--stage-top',stageTop+'px');
  showStart=Math.round(showcase.getBoundingClientRect().top+scrollY-stageTop);
  const finalScene=Math.floor((works.length-1)/worksPerScene);
  const finalSlide=(works.length-1)%worksPerScene;
  showEnd=sceneOffset(finalScene)+(finalSlide+.64)*offsets[1]/worksPerScene;
  showcase.style.height=Math.ceil(showEnd+h-stageTop)+'px';
}
function syncShow(reset){
  const show=grid.dataset.galleryView==='show';
  const wasActive=!showcase.hidden;
  const shouldReset=reset && (show||wasActive) && toolbar.classList.contains("is-stuck");
  document.body.classList.toggle('show-mode',show);
  sensitive.title=sensitive.getAttribute('aria-pressed')==='true'?
    'センシティブ作品は非表示。押すと表示':'センシティブ作品を表示中。押すと非表示';
  works=show?Array.from(grid.querySelectorAll('.gallery-card:not([hidden]) .gallery-link')):[];
  showcase.hidden=!works.length;
  for(const frame of frames){
    frame.source=null;
    frame.button.hidden=true;
    frame.picture.removeAttribute('src');
    frame.label.textContent='';
  }
  if(shouldReset){
    const filter=document.querySelector('.gallery-filter');
    const top=scrollY+filter.getBoundingClientRect().top-toolbar.offsetHeight-(parseFloat(getComputedStyle(toolbar).top)||0)-16;
    scrollTo({top:Math.max(0,top),behavior:'instant'});
  }
  auto.disabled=show&&!works.length;
  setPlaying(false);
  updateOffsets();
  layoutShow();
  render();
}
// Keep the background readable while several works pass through each scene.
const worksPerScene=3;
const showSpan=1.35;
function updateArtwork(sceneNumber,t){
  const mode=sceneNumber%scenes.length;
  const last=works.length-1;
  const cursor=sceneNumber*worksPerScene+t*worksPerScene;
  const number=Math.min(last,Math.floor(cursor));
  const position=clampCursor(cursor,last);
  const flow=mode===1||mode===4||mode===6;
  const multi=flow&&!reduced.matches?ease(t,0,.18)*(1-ease(t,.82,1)):0;
  const portrait=w<720;
  const stepX=portrait?w*.14:Math.min(275,w*.22);
  const stepY=portrait?Math.min(w*.52,(h-stageTop)*.295):h*.075;
  for(let n=number-2;n<=number+2;n++){
    const frame=frames[(n+frames.length)%frames.length];
    const {button,picture,label}=frame;
    const source=works[n];
    button.hidden=!source;
    if(!source)continue;
    if(frame.source!==source){
      frame.source=source;
      picture.src=source.dataset.gallerySrc;
      picture.alt='';
      label.textContent=source.dataset.galleryTitle;
      button.setAttribute('aria-label',source.dataset.galleryTitle+'を拡大');
    }
    const distance=n-position;
    const gap=Math.abs(distance);
    const focus=1-ease(gap,.22,.78);
    const ribbon=(1-ease(gap,1.09,1.62))*(1-.31*clamp(gap));
    const alpha=reduced.matches?Number(n===number):focus*(1-multi)+ribbon*multi;
    const active=alpha>.32;
    button.tabIndex=active?0:-1;
    button.setAttribute('aria-hidden',String(!active));
    button.dataset.current=String(n===number);
    button.style.pointerEvents=active?'auto':'none';
    button.style.opacity=alpha;
    button.style.zIndex=String(1000-Math.round(gap*500));
    const sign=n%2?1:-1;
    const drift=Math.sign(distance)*(1-focus);
    let x=0,y=0,angle=0,zoom=1;
    let clip='none';
    if(!reduced.matches){
      if(flow){
        const direction=mode===4?-1:1;
        x=distance*stepX*multi*direction;
        y=distance*stepY*multi*(mode===6?-1:1);
        angle=multi*(distance*5+sign*(mode===6?5:2));
        zoom=1-multi*(.32+.19*clamp(gap));
      }else if(mode===0||mode===2){
        x=drift*sign*Math.min(170,w*.29);
        y=-drift*54;
        angle=sign*drift*6;
        const cut=(1-focus)*122;
        clip='polygon('+cut+'% 0,100% 0,100% 100%,'+(cut-22)+'% 100%)';
      }else if(mode===3){
        zoom=.92+.08*focus;
        clip='circle('+(focus*78)+'% at 50% 50%)';
      }else{
        y=drift*h*.18;
        zoom=1+.09*(1-focus);
        clip='inset('+(1-focus)*48+'% 0)';
      }
    }
    button.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+zoom+')';
    button.style.clipPath=clip;
  }
}
function clampCursor(cursor,last){
  return Math.max(0,Math.min(last,cursor-.5));
}
function updateOffsets(){
  offsets=[0];
  const distance=h;
  for(const span of spans)offsets.push(offsets.at(-1)+(showcase.hidden?span:showSpan)*distance);
}
function resize(){
  w=innerWidth;h=innerHeight;unit=Math.min(w,h);
  const scale=Math.min(devicePixelRatio,1.5);
  canvas.width=pane.width=Math.round(w*scale);
  canvas.height=pane.height=Math.round(h*scale);
  ctx.scale(canvas.width/w,canvas.height/h);
  cityLayers=null;
  reflection=null;
  dye=null;
  parts=fracture();
  updateOffsets();
  layoutShow();
  render();
}
let scheduled=false;
function render(){
  scheduled=false;
  const total=offsets.at(-1);
  const show=!showcase.hidden;
  if(mobile.matches&&!show){
    return;
  }
  const travel=show?Math.max(0,Math.min(showEnd,scrollY-showStart)):Math.max(0,scrollY);
  const y=travel%total;
  const index=offsets.findIndex(end=>end>y)-1;
  const t=(y-offsets[index])/(offsets[index+1]-offsets[index]);
  if(show)updateArtwork(Math.floor(travel/total)*scenes.length+index,t);
  box(0,0,w,h,black);
  if(reduced.matches) circuit(.65);
  else scenes[index](t);
}
const auto=toolbar.querySelector('[data-gallery-view=show]');
let animation=0, previous=0, playPosition=0;
function setPlaying(on){
  cancelAnimationFrame(animation);
  animation=0;
  const showing=grid.dataset.galleryView==='show';
  auto.setAttribute('aria-pressed',String(on));
  auto.title=showing?(on?'自動再生を停止':'自動再生を開始'):'演出';
  if(!on || showcase.hidden)return;
  layoutShow();
  previous=performance.now();
  playPosition=scrollY>=showStart+showEnd-1?0:Math.max(0,scrollY-showStart);
  animation=requestAnimationFrame(advance);
}
function advance(now){
  // Keep fractional pixels so playback speed is independent of refresh rate.
  playPosition+=Math.min(80,now-previous)*h*showSpan/worksPerScene/3000;
  previous=now;
  if(playPosition>showEnd)playPosition=0;
  scrollTo({top:showStart+playPosition,behavior:'instant'});
  animation=requestAnimationFrame(advance);
}
function stop(){if(animation)setPlaying(false)}
auto.addEventListener('gallery-autoplay',()=>setPlaying(!animation));
toolbar.querySelector('.gallery-top').addEventListener('click',()=>{
  stop();
  scrollTo({top:0,behavior:'instant'});
  toolbar.querySelector('[data-gallery-view="'+grid.dataset.galleryView+'"]').focus({preventScroll:true});
});
for(const type of ['wheel','touchmove','pagehide','resize'])addEventListener(type,stop,{passive:true});
document.addEventListener('visibilitychange',stop);
document.addEventListener('keydown',event=>{
  if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Escape',' '].includes(event.key)&&!(event.target===auto&&event.key===' '))stop();
});
stage.addEventListener('click',stop,true);
document.querySelector('.gallery-filter').addEventListener('toggle',stop);
addEventListener('scroll',()=>{
  if(!scheduled){scheduled=true;requestAnimationFrame(render)}
},{passive:true});
addEventListener('resize',resize);
reduced.addEventListener('change',render);
resize();
syncShow(false);
new MutationObserver(()=>syncShow(true)).observe(grid,{
  attributes:true,subtree:true,attributeFilter:['hidden','data-gallery-view']
});

new ResizeObserver(()=>{layoutShow();render()}).observe(toolbar);
document.querySelector('.gallery-filter').addEventListener('toggle',()=>{layoutShow();render()});
})();
