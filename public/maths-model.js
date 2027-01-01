export function slices(R,n){
 const thickness=2*R/n;
 return Array.from({length:n},(_,i)=>{
  const z=-R+(i+.5)*thickness;
  const radius=Math.sqrt(R*R-z*z), area=Math.PI*radius**2;
  return {z,radius,area,volume:area*thickness};
 });
}
export function square(x,y){return [x*x,x*y,x*y,y*y]}
export function sectors(radius,n){
 const angle=Math.PI/n;
 return {halfWidth:radius*Math.sin(angle),height:radius*Math.cos(angle),angle};
}
export function corners(a,b){return [[a,0],[a+b,a],[b,a+b],[0,b]]}

export function solid(r,h,percent){
 const base=Math.PI*r*r;
 return {base,side:Math.sqrt(base),volume:base*h/3,section:base*(percent/100)**2};
}
export function equivalent(n,d,k){return [n*k,d*k]}
export function dice(target){
 return Array.from({length:36},(_,i)=>[1+i%6,1+Math.floor(i/6)]).filter(([a,b])=>a+b===target);
}
export function unit(degrees){
 const theta=degrees*Math.PI/180;
 return [Math.cos(theta),Math.sin(theta)];
}
export function roots(h,k){
 return k>0?[]:k===0?[h]:[h-Math.sqrt(-k),h+Math.sqrt(-k)];
}
export function slopes(x,step){
 return {secant:2*x+step,tangent:2*x};
}
