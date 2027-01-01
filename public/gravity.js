export const worlds=[['Earth',9.81,'#66e0b4'],['Mars',3.71,'#ff997c'],['Moon',1.62,'#cad8ff']];
export const landing=(h,g)=>Math.sqrt(2*h/g);
export const fallen=(h,g,t)=>Math.min(h,g*t*t/2);
