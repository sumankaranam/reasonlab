const pi=Math.PI,g=9.81,rad=pi/180;
const white='#f5fafc',mint='#6ee4bd',sky='#83caff',gold='#ffcf69',rose='#ff937b',muted='#587488';
const num=x=>+x.toFixed(2);
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const line=(x,y,u,v,c=white,w=3)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const text=(x,y,s,c=white)=>`<text x="${x}" y="${y}" fill="${c}" font-size="17" text-anchor="middle">${s}</text>`;
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const curve=(f,c,w=3)=>`<polyline points="${list(161,i=>f(i/160).join(',')+' ')}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
export const experiments={
 pendulum:{
  formula:'T ≈ 2π√(L/g)',controls:[['Length (cm)',25,150,100],['Release angle (°)',2,15,12]],
  why:['A longer string takes more time to swing back and forth.','Gravity pulls the bob back towards the lowest point. Speed is greatest there.','This model uses small angles, a light string and no friction. The period is approximately independent of the angle.'],
  draw([l,a],p){
   const T=2*pi*Math.sqrt(l/100/g),L=1.33*l,at=t=>[210+L*Math.sin(t),37+L*Math.cos(t)];
   const [x,y]=at(a*rad*Math.cos(p*2*pi));
   return [line(110,34,310,34,muted,9)+line(210,37,210,37+L,muted,1)+curve(t=>at((2*t-1)*a*rad),mint)+line(210,37,x,y)+dot(210,37,7,mint)+dot(x,y,16,gold)+dot(x-5,y-6,4,white)+text(210,285,'One swing · '+num(T)+' s'),
    [['Period',num(T)+' s'],['Elapsed',num(T*p)+' s']],T];
  }
 },
 projectile:{
  formula:'Range = v² sin(2θ) / g',controls:[['Speed (m/s)',5,25,18],['Launch angle (°)',10,80,45]],
  why:['The launch gives the ball forward and upward speed.','Gravity slows the upward motion, then accelerates the ball down. Forward speed stays constant.','On level ground without air resistance, 45° gives the longest range for a fixed speed. Try 30° and 60°.'],
  draw([v,a],p){
   const T=2*v*Math.sin(a*rad)/g,R=v*Math.cos(a*rad)*T,H=g*T*T/8;
   const s=Math.min(350/Math.max(15,R),195/Math.max(5,H)),at=t=>[34+s*R*t,250-s*4*H*t*(1-t)];
   return [line(16,260,406,260,mint)+curve(at,muted)+curve(t=>at(t*p),gold,4)+dot(...at(p),10,gold)+text(210,293,num(R*p)+' m travelled')+text(210,28,'Peak '+num(H)+' m',sky),
    [['Range',num(R)+' m'],['Peak height',num(H)+' m'],['Flight time',num(T)+' s']],T];
  }
 },
 light:{
  formula:'sin θ₁ = n sin θ₂',controls:[['Incident angle (°)',0,75,45],['Refractive index',1,2,1.33,.01]],
  why:['Measure both angles from the vertical normal, perpendicular to the boundary.','Light slows as it enters a material with a higher refractive index. The ray bends towards the normal.','Air is treated as index 1. Try 1.33 for water and 1.5 for glass. Playback slows the ray down for visibility.'],
  draw([a,n],p){
   const b=Math.asin(Math.sin(a*rad)/n);
   const len=Math.min(130,185/Math.max(.01,Math.sin(b))),start=[210-130*Math.sin(a*rad),151-130*Math.cos(a*rad)],end=[210+len*Math.sin(b),151+len*Math.cos(b)];
   const t=p*(130+len*n),pos=t<=130?[start[0]+t*Math.sin(a*rad),start[1]+t*Math.cos(a*rad)]:[210+(t-130)/n*Math.sin(b),151+(t-130)/n*Math.cos(b)];
   return [box(3,151,414,153,'#215675')+line(3,151,417,151,sky)+line(210,8,210,298,white,1)+line(...start,210,151,gold,4)+line(210,151,...end,mint,4)+dot(...pos,8,white)+text(315,39,'Air · '+a+'°')+text(102,245,num(b/rad)+'°',mint)+text(102,270,'Index '+n),
    [['Refracted angle',num(b/rad)+'°'],['Speed in medium',num(100/n)+'% of c']],3];
  }
 },
 circuit:{
  formula:'I = V / R',controls:[['Voltage (V)',0,12,6],['Resistance (Ω)',2,30,10]],
  why:['Voltage drives electric current around a closed loop.','At fixed voltage, doubling resistance halves the current. The dots show conventional current direction.','Power is voltage times current. The resistor glow represents power. This ideal model assumes constant resistance.'],
  draw([v,r],p){
   const i=v/r,power=i*v;
   const at=t=>t<300?[60+t,68]:t<470?[360,t-232]:t<770?[830-t,238]:[60,1008-t];
   const outline=line(60,68,360,68,mint)+line(360,68,360,238,mint)+line(360,238,60,238,mint)+line(60,238,60,68,mint);
   return [outline+list(16,k=>dot(...at((k/16+p)%1*940),4,i?gold:muted))+box(143,48,134,40,rose)+dot(210,68,25+Math.sqrt(power)*6,'#ffba4638')+text(210,74,r+' Ω','#182e39')+box(35,133,50,39,'#132f40')+line(35,142,85,142)+line(47,161,73,161)+text(107,148,'+')+text(107,172,'−')+text(210,165,num(i)+' A',gold)+text(210,282,v+' V supply'),
    [['Current',num(i)+' A'],['Power',num(power)+' W']],i?4/Math.sqrt(i):4];
  }
 },
 sound:{
  formula:'λ = speed / frequency',controls:[['Frequency (Hz)',100,500,200,10],['Amplitude (%)',10,100,65]],
  why:['The dots represent air particles vibrating back and forth. Crowded regions are compressions.','The graph below shows pressure changes along the same distance. Increase amplitude to make the peaks taller.','At a fixed sound speed of 343 m/s, doubling frequency halves wavelength. Playback shows one slowed cycle without audio.'],
  draw([f,a],p){
   const wave=343/f,phase=x=>2*pi*(x*4/wave-p);
   return [text(210,25,'Air particles · 4 m')+list(56,j=>list(5,k=>dot(22+375*j/55-6*a/100*Math.sin(phase(j/55)),49+k*12,2.6,sky)))+line(22,209,397,209,muted)+curve(x=>[22+375*x,209-.58*a*Math.cos(phase(x))],gold)+text(210,297,'Pressure along the wave'),
    [['Wavelength',num(wave)+' m'],['Period',num(1000/f)+' ms']],4];
  }
 },
 floating:{
  formula:'Floating fraction = ρblock / ρliquid',controls:[['Block density (kg/m³)',200,1400,700,10],['Liquid density (kg/m³)',800,1250,1000,10]],
  why:['A block pushes liquid aside. The weight of that displaced liquid equals the upward buoyant force.','A floating block settles when buoyancy balances its weight. A denser liquid can support the same block with less of it submerged.','Playback illustrates settling, without modelling time or drag. At equal density a fully immersed block can rest anywhere.'],
  draw([b,l],p){
   const ratio=b/l,y=ratio>1?178:ratio===1?140:119-98*(1-ratio);
   const pos=6+(y-6)*(1-(1-p)**3),sub=Math.max(0,Math.min(1,(pos+98-119)/98));
   return [box(36,119,348,158,'#21678a')+box(161,pos,98,98,gold)+line(174,pos+15,245,pos+83,'#b97829',5)+box(36,119,348,158,'#319aca55')+line(36,119,384,119,sky)+line(36,277,384,277,white)+text(210,304,num(sub*100)+'% submerged'),
    [['Outcome',ratio>1?'Sinks':ratio===1?'Neutral':'Floats'],['Final submerged',num(Math.min(1,ratio)*100)+'%']],3];
  }
 },
 force:{
  formula:'a = (Fright − Fleft) / m',controls:[['Push right (N)',0,20,15],['Push left (N)',0,20,5],['Mass (kg)',1,10,5]],
  why:['Opposing forces subtract. Equal pushes keep a stationary cart at rest.','A larger net force creates more acceleration. More mass reduces it for the same force.','This cart starts from rest on a frictionless track. In two seconds its displacement is twice the numerical value of its acceleration in SI units.'],
  draw([r,l,m],p){
   const a=(r-l)/m,d=2*a*p*p,x=210+143*d/Math.max(5,2*Math.abs(a));
   const arrow=(sign,f,c)=>f?line(210,55,210+sign*f*8,55,c,5)+line(210+sign*f*8,55,210+sign*(f*8-7),48,c)+line(210+sign*f*8,55,210+sign*(f*8-7),62,c):'';
   return [text(90,27,l+' N',rose)+text(330,27,r+' N',mint)+arrow(-1,l,rose)+arrow(1,r,mint)+line(20,219,400,219,muted,5)+line(210,129,210,228,muted,1)+box(x-43,153,86,46,gold)+text(x,182,m+' kg','#182e39')+dot(x-26,207,11,sky)+dot(x+26,207,11,sky)+text(210,273,num(d)+' m after '+num(p*2)+' s'),
    [['Net force',(r-l)+' N'],['Acceleration',num(a)+' m/s²']],2];
  }
 },
 orbit:{
  formula:'T² = r³',controls:[['Orbit radius (AU)',.5,2,1.5,.1]],
  why:['An astronomical unit (AU) is approximately the distance from Earth to the Sun. The blue planet follows a one-year reference orbit.','The mint planet moves more slowly on a larger circular path because the pull of gravity is weaker there.','Kepler’s third law links years and AU around a Sun-like star. Sizes are exaggerated and planets do not pull on each other here.'],
  draw([r],p){
   const T=r**1.5;
   const planet=(d,t,c,size)=>`<circle cx="210" cy="148" r="${64*d}" fill="none" stroke="${muted}"/>`+dot(210+64*d*Math.cos(t),148-64*d*Math.sin(t),size,c);
   return [dot(210,148,25,'#ffcc6326')+dot(210,148,17,gold)+planet(1,p*T*2*pi,sky,10)+planet(r,p*2*pi+pi,mint,8)+text(210,303,'Earth (blue) · '+num(p*T)+' years elapsed'),
    [['Orbital period',num(T)+' years'],['Earth years elapsed',num(T*p)]],6*T];
  }
 }
};
