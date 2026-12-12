(()=>{
const root = document.documentElement;
const $ = selector=>document.querySelector(selector);
// 用参数曲线建立管状曲面，按深度绘制网格。
const canvas = $('#knot'), ctx = canvas.getContext('2d');
const {sin,cos,PI,hypot} = Math, tau=2*PI;
const shapes = [
  {name:['三叶结','Trefoil knot'], radius:.68, count:168, tilt:-.29, spin:.16,
   at:t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)]},
  {name:['环面','Torus'], radius:1.08, count:112, tilt:.88, spin:-.4,
   at:t=>[2.25*cos(t),2.25*sin(t),0]},
  {name:['八字结','Figure-eight knot'], radius:.42, count:224, tilt:.12, spin:.48,
   at:t=>[(2+cos(2*t))*cos(3*t),(2+cos(2*t))*sin(3*t),sin(4*t)]}
];
let shape=0, ax=0, ay=0, mesh=[];
const unit=v=>v.map(n=>n/hypot(...v));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const sides=32;
function build(i) {
  shape = (i+shapes.length)%shapes.length;
  const s=shapes[shape];
  ax=s.tilt; ay=0;
  mesh=Array.from({length:s.count},(_,k)=>{
    const t=tau*k/s.count, p=s.at(t), q=s.at(t+.0001);
    const tangent=unit(q.map((n,j)=>n-p[j]));
    const normal=unit(cross(tangent,[0,0,1])), binormal=cross(tangent,normal);
    return Array.from({length:sides},(_,j)=>{
      const u=tau*j/sides;
      return p.map((n,d)=>n+s.radius*(normal[d]*cos(u)+binormal[d]*sin(u)));
    });
  });
  caption();draw();
}
function caption(){
  $('#caption').innerHTML='FIG. 0'+(shape+1)+'<span>'+shapes[shape].name[Number(root.lang==='en')]+'</span>';
}
function draw() {
  const style=getComputedStyle(root);
  const ink=style.getPropertyValue('--ink').trim(), paper=style.getPropertyValue('--paper').trim();
  const accent=style.getPropertyValue('--accent').trim();
  const az=shapes[shape].spin, sx=sin(ax),cx=cos(ax),sy=sin(ay),cy=cos(ay),sz=sin(az),cz=cos(az);
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  const points=mesh.map(row=>row.map(([x,y,z])=>{
    const u=x*cy+z*sy, v=z*cy-x*sy, w=y*cx-v*sx;
    const a=u*cz-w*sz,b=u*sz+w*cz;
    left=Math.min(left,a);right=Math.max(right,a);top=Math.min(top,b);bottom=Math.max(bottom,b);
    return [a,b,y*sx+v*cx];
  }));
  const zoom=Math.min(425/(right-left),355/(bottom-top));
  for(const row of points) for(const p of row){
    p[0]=280+zoom*(p[0]-(left+right)/2);
    p[1]=207+zoom*(p[1]-(top+bottom)/2);
  }
  ctx.setTransform(canvas.width/560,0,0,canvas.height/420,0,0);
  ctx.clearRect(0,0,560,420);
  function dot(x,y,r){
    ctx.fillStyle=accent;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  ctx.strokeStyle=ink;ctx.lineWidth=1.2;ctx.beginPath();
  for(const [x,y] of [[83,83],[477,336],[66,267],[470,52]]){
    ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);
  }
  ctx.stroke();
  ctx.save();ctx.translate(280,207);ctx.rotate(-.38);
  ctx.setLineDash([5,6]);ctx.lineWidth=1;ctx.globalAlpha=.64;
  ctx.beginPath();ctx.ellipse(0,0,259,106,0,0,tau);ctx.stroke();
  ctx.globalAlpha=1;dot(259,0,9);dot(-259,0,6);ctx.restore();
  const faces=[];
  for(let i=0;i<points.length;i++){
    const row=points[i],next=points[(i+1)%points.length];
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides, a=row[j],b=next[j],c=next[k],d=row[k];
      if ((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>0) continue;
      faces.push([a,b,c,d,a[2]+b[2]+c[2]+d[2],j]);
    }
  }
  faces.sort((a,b)=>a[4]-b[4]);
  ctx.lineJoin='round';ctx.lineCap='round';ctx.fillStyle=paper;
  for(const [a,b,c,d,depth,j] of faces){
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
    ctx.fill();
    ctx.strokeStyle=ink;ctx.lineWidth=1.12;
    if(j%2===0){
      ctx.beginPath();ctx.moveTo(d[0],d[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);
    }else{
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(d[0],d[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(b[0],b[1]);
    }
    ctx.stroke();
  }
  dot(112,65,11);dot(496,285,5);
}
let drag, pending=false;
function redraw(){
  if(pending)return;
  pending=true;requestAnimationFrame(()=>{draw();pending=false});
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,a:ax,b:ay,id:e.pointerId};
};
canvas.onpointermove=e=>{
  if(!drag || drag.id!==e.pointerId)return;
  ax=drag.a-(e.clientY-drag.y)*.012;
  ay=drag.b+(e.clientX-drag.x)*.012;
  redraw();
};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onkeydown=e=>{
  const offsets={ArrowRight:[0,.14],ArrowLeft:[0,-.14],ArrowUp:[.14,0],ArrowDown:[-.14,0]};
  if(!offsets[e.key])return;
  e.preventDefault();ax+=offsets[e.key][0];ay+=offsets[e.key][1];redraw();
};
$('#prev').onclick=()=>build(shape-1);
$('#next').onclick=()=>build(shape+1);
addEventListener('settings',()=>{caption();redraw()});
build(0);
})();
