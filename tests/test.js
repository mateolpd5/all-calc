const A=require('assert'),{evaluate:ev,C,U,convert}=require('../app/src/main/assets/calc.js');
const near=(x,y)=>A(Math.abs(x-y)<=1e-6*Math.max(1,Math.abs(y)),x+' != '+y);
let t=0;
for(const[e,r]of[['2+3×4',14],['-2^2',-4],['2^3^2',512],['2^-1',.5],['(2+3)(4)',20],['2π',2*Math.PI],['5!',120],['50%',.5],['sin(30)',.5],['cos(90)',0],['atan(1)',45],['sqrt(16)+abs(-2)',6],['log(1000)+ln(e)',4],['0.1+0.2',.3],['1E+3/4',250],['10÷4',2.5]]){near(ev(e),r);t++}
near(ev('sin(π/2)',false),1);
for(const e of['1/0','2+','sqrt(-1)','tan(90)','2 3)','']){A.throws(()=>ev(e),e);t++}
/* Valores calculados a mano para el ejemplo de cada fórmula */
const X={'Ecuación':[2,1],'Sistema':[2,1],'Porcentajes':[30,230,170],'Regla':[25],'MCD':[6,36],'Primos':['No','2 × 2 × 2 × 3 × 3 × 5'],'Combinaciones':[10,20],
'Estadística':[26,5.2,5,3,8,1.72046505,1.92353841],'Triángulo':[5,6,12],'Círculo':[78.5398163,31.4159265,523.598776,314.159265],'Cilindro':[282.743339,245.044227],
'Movimiento':[10,25],'Caída':[2.01961,19.80571],'Tiro':[2.884196,10.197162,40.788649],'Fuerza':[30,98.0665],'Energía':[9,98.0665,6],'Ley':[3,36],'Resistencias':[600,54.5454545],
'Gas':[1],'Molaridad':[1,1],'Interés':[1210,210],'Cuota':[888.487887,10661.8546,661.854641],'Dividir':[110,27.5],'Índice':[22.857143,'Normal'],'Días':[364],'Bases':['11111111','377','FF']};
for(const c of C){
  const out=c[3](c[2].split('|').map(s=>s.slice(s.lastIndexOf('=')+1))).split('\n').map(l=>l.split(': ')[1]);
  const exp=X[Object.keys(X).find(k=>c[1].startsWith(k))];A.equal(out.length,exp.length,c[1]);
  exp.forEach((e,i)=>{if(typeof e==='string')A.equal(out[i],e);else A(Math.abs(out[i]-e)<=1e-4*Math.max(1,e),c[1]+' '+out[i]+' != '+e)});
  A.throws(()=>c[3](c[2].split('|').map(()=>'')),c[1]+' acepta vacío');t+=2;
}
/* Segunda verificación: comprobaciones inversas */
const f=name=>C.find(c=>c[1].startsWith(name))[3];
for(const[a,b,c]of[[1,-5,6],[2,3,-7],[1,1e6,1]]){for(const l of f('Ecuación')([a,b,c].map(String)).split('\n')){const x=+l.split(': ')[1];A(Math.abs(a*x*x+b*x+c)<1e-5*Math.max(1,Math.abs(b*x)));t++}}
A(f('Ecuación')(['1','0','4']).includes('2i'));
for(const[k,u]of Object.entries(U))for(const a in u)for(const b in u){near(convert(k,convert(k,123.456,a,b),b,a),123.456);t++}
near(convert('Temperatura',100,'°C','°F'),212);near(convert('Temperatura',0,'°C','K'),273.15);near(convert('Longitud',1,'milla','km'),1.609344);near(convert('Velocidad',36,'km/h','m/s'),10);near(convert('Datos',1,'GiB','MiB'),1024);
console.log('OK:',t,'comprobaciones,',C.length,'fórmulas');
