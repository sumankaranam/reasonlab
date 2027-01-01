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
