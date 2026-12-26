const fmt=n=>{if(!isFinite(n))throw Error('Resultado fuera de rango');return String(+n.toPrecision(12)).replace('e','E')};
const need=(c,m)=>{if(!c)throw Error(m)};
const num=s=>{const t=String(s).trim().replace(',','.'),n=Number(t);need(t&&isFinite(n),'Completa todos los campos con números');return n};
const list=s=>{const a=String(s).trim().split(/[;\s]+/).map(num);return a};
const int=n=>need(Number.isInteger(n)&&n>=0&&n<=1e12,'Usa un entero de 0 o más');
const pos=(...a)=>need(a.every(x=>x>0),'Los valores deben ser mayores que 0');
const nn=(...a)=>need(a.every(x=>x>=0),'No se admiten negativos');
function evaluate(src,deg=true){
  const s=src.replace(/×/g,'*').replace(/÷/g,'/').replace(/,/g,'.').replace(/\s/g,'');
  const t=s.match(/(\d+(\.\d*)?|\.\d+)(E[+-]?\d+)?|asin|acos|atan|sin|cos|tan|sqrt|abs|log|ln|π|e|./g)||[];
  let i=0;const k=d=>d*(deg?Math.PI/180:1),inv=r=>r*(deg?180/Math.PI:1),z=v=>Math.abs(v)<1e-12?0:v;
  const F={sin:x=>z(Math.sin(k(x))),cos:x=>z(Math.cos(k(x))),tan:x=>{const v=Math.tan(k(x));need(Math.abs(v)<1e12,'Tangente indefinida');return z(v)},asin:x=>inv(Math.asin(x)),acos:x=>inv(Math.acos(x)),atan:x=>inv(Math.atan(x)),sqrt:Math.sqrt,abs:Math.abs,log:Math.log10,ln:Math.log};
  const eat=c=>t[i]===c&&++i;
  const expr=()=>{let v=term();for(;;){if(eat('+'))v+=term();else if(eat('-'))v-=term();else return v}};
  const term=()=>{let v=unary();for(;;){if(eat('*'))v*=unary();else if(eat('/'))v/=unary();else if(t[i]&&(t[i]==='('||t[i]==='π'||t[i]==='e'||F[t[i]]))v*=unary();else return v}};
  const unary=()=>eat('-')?-unary():eat('+')?unary():power();
  const power=()=>{const v=post();return eat('^')?v**unary():v};
  const post=()=>{let v=prim();for(;;){if(eat('!'))v=fact(v);else if(eat('%'))v/=100;else return v}};
  const prim=()=>{const c=t[i++];
    if(c==='('){const v=expr();eat(')');return v}
    if(c==='π')return Math.PI;if(c==='e')return Math.E;
    if(F[c]){need(t[i]==='(','Falta un paréntesis');return F[c](prim())}
    const n=Number(c);need(c!==undefined&&isFinite(n),'Expresión incompleta o inválida');return n};
  const v=expr();need(i===t.length,'Expresión inválida');fmt(v);return v;
}
function fact(n){int(n);need(n<=170,'Máximo 170');let r=1;for(let i=2;i<=n;i++)r*=i;return r}
const gcd=(a,b)=>b?gcd(b,a%b):a;
const R=(...p)=>p.map(([l,v])=>l+': '+(typeof v==='number'?fmt(v):v)).join('\n');
const G=9.80665;
/* [categoría, nombre, campos "etiqueta=ejemplo|...", función(textos)] */
const n=f=>a=>f(...a.map(num));
const C=[
['Matemáticas','Ecuación cuadrática','a=1|b=-3|c=2',n((a,b,c)=>{need(a!==0,'"a" no puede ser 0');const d=b*b-4*a*c;if(d<0){const re=-b/(2*a)+0,im=Math.sqrt(-d)/Math.abs(2*a);return R(['x₁',fmt(re)+' + '+fmt(im)+'i'],['x₂',fmt(re)+' − '+fmt(im)+'i'])}const q=-(b+(b<0?-1:1)*Math.sqrt(d))/2,x=q/a,y=q?c/q:0;return R(['x₁',Math.max(x,y)],['x₂',Math.min(x,y)])})],
['Matemáticas','Sistema 2×2 (ax+by=c, dx+ey=f)','a=2|b=1|c=5|d=1|e=-1|f=1',n((a,b,c,d,e,f)=>{const D=a*e-b*d;need(D!==0,'Sin solución única');return R(['x',(c*e-b*f)/D],['y',(a*f-c*d)/D])})],
['Matemáticas','Porcentajes','Cantidad=200|Porcentaje=15',n((a,p)=>R(['El porcentaje',a*p/100],['Con aumento',a*(1+p/100)],['Con descuento',a*(1-p/100)]))],
['Matemáticas','Regla de tres directa','Si A=2|equivale a B=10|entonces C=5',n((a,b,c)=>{need(a!==0,'A no puede ser 0');return R(['X',b*c/a])})],
['Matemáticas','MCD y MCM','Entero 1=12|Entero 2=18',n((a,b)=>{int(a);int(b);const g=gcd(a,b);return R(['MCD',g],['MCM',g?a/g*b:0])})],
['Matemáticas','Primos y factores','Entero (2 o más)=360',n(x=>{int(x);need(x>=2,'Mínimo 2');const f=[];let m=x;for(let p=2;p*p<=m;p++)while(m%p===0){f.push(p);m/=p}if(m>1)f.push(m);return R(['¿Es primo?',f.length===1?'Sí':'No'],['Factores',f.join(' × ')])})],
['Matemáticas','Combinaciones y permutaciones','n=5|r=2',n((x,r)=>{int(x);int(r);need(r<=x&&x<=170,'Requiere r ≤ n ≤ 170');let p=1,c=1;for(let i=0;i<r;i++){p*=x-i;c=c*(x-i)/(i+1)}return R(['Combinaciones',Math.round(c)],['Permutaciones',p])})],
['Matemáticas','Estadística','Datos separados por espacio o ;=4 8 6 5 3',a=>{const d=list(a[0]).sort((x,y)=>x-y),N=d.length,s=d.reduce((x,y)=>x+y),m=s/N,q=d.reduce((x,y)=>x+(y-m)**2,0);return R(['Suma',s],['Media',m],['Mediana',(d[(N-1)>>1]+d[N>>1])/2],['Mínimo',d[0]],['Máximo',d[N-1]],['Desv. poblacional',Math.sqrt(q/N)],['Desv. muestral',N>1?Math.sqrt(q/(N-1)):'requiere 2 datos'])}],
['Geometría','Triángulo rectángulo','Cateto a=3|Cateto b=4',n((a,b)=>{pos(a,b);const h=Math.hypot(a,b);return R(['Hipotenusa',h],['Área',a*b/2],['Perímetro',a+b+h])})],
['Geometría','Círculo y esfera','Radio=5',n(r=>{pos(r);return R(['Área del círculo',Math.PI*r*r],['Circunferencia',2*Math.PI*r],['Volumen de esfera',4/3*Math.PI*r**3],['Área de esfera',4*Math.PI*r*r])})],
['Geometría','Cilindro','Radio=3|Altura=10',n((r,h)=>{pos(r,h);return R(['Volumen',Math.PI*r*r*h],['Área total',2*Math.PI*r*(r+h)])})],
['Física','Movimiento acelerado (MRUA)','Velocidad inicial m/s=0|Aceleración m/s²=2|Tiempo s=5',n((v,a,t)=>{nn(t);return R(['Velocidad final m/s',v+a*t],['Desplazamiento m',v*t+a*t*t/2])})],
['Física','Caída libre','Altura m=20',n(h=>{nn(h);return R(['Tiempo s',Math.sqrt(2*h/G)],['Velocidad de impacto m/s',Math.sqrt(2*G*h)])})],
['Física','Tiro parabólico (suelo plano)','Velocidad m/s=20|Ángulo °=45',n((v,g)=>{nn(v);need(g>=0&&g<=90,'Ángulo entre 0 y 90');const r=g*Math.PI/180,vy=v*Math.sin(r),t=2*vy/G;return R(['Tiempo de vuelo s',t],['Altura máxima m',vy*vy/(2*G)],['Alcance m',g===90?0:v*Math.cos(r)*t])})],
['Física','Fuerza y peso','Masa kg=10|Aceleración m/s²=3',n((m,a)=>{nn(m);return R(['Fuerza N',m*a],['Peso en la Tierra N',m*G])})],
['Física','Energía','Masa kg=2|Velocidad m/s=3|Altura m=5',n((m,v,h)=>{nn(m);return R(['Cinética J',m*v*v/2],['Potencial J',m*G*h],['Momento kg·m/s',m*v])})],
['Física','Ley de Ohm y potencia','Voltaje V=12|Resistencia Ω=4',n((v,r)=>{pos(r);return R(['Corriente A',v/r],['Potencia W',v*v/r])})],
['Física','Resistencias serie y paralelo','Valores en Ω=100 200 300',a=>{const d=list(a[0]);pos(...d);return R(['Serie Ω',d.reduce((x,y)=>x+y)],['Paralelo Ω',1/d.reduce((x,y)=>x+1/y,0)])}],
['Química','Gas ideal (presión)','Moles=1|Temperatura K=273.15|Volumen L=22.414',n((m,t,v)=>{pos(m,t,v);return R(['Presión atm',m*0.082057366*t/v])})],
['Química','Molaridad','Masa g=58.44|Masa molar g/mol=58.44|Volumen L=1',n((m,M,v)=>{nn(m);pos(M,v);return R(['Moles',m/M],['Molaridad mol/L',m/M/v])})],
['Finanzas','Interés compuesto','Capital=1000|Tasa anual %=10|Años=2|Capitalizaciones por año=1',n((p,r,t,k)=>{nn(p,r,t);pos(k);const f=p*(1+r/100/k)**(k*t);return R(['Monto final',f],['Interés ganado',f-p])})],
['Finanzas','Cuota de préstamo','Monto=10000|Tasa anual % (TNA)=12|Meses=12',n((p,r,m)=>{pos(p,m);nn(r);int(m);const i=r/1200,c=i?p*i/(1-(1+i)**-m):p/m;return R(['Cuota mensual',c],['Total pagado',c*m],['Intereses',c*m-p])})],
['Finanzas','Dividir cuenta con propina','Total=100|Propina %=10|Personas=4',n((t,p,k)=>{nn(t,p);int(k);pos(k);return R(['Total con propina',t*(1+p/100)],['Cada persona',t*(1+p/100)/k])})],
['Salud','Índice de masa corporal (adultos)','Peso kg=70|Estatura cm=175',n((p,h)=>{pos(p,h);const i=p/(h/100)**2;return R(['IMC',i],['Categoría OMS',i<18.5?'Bajo peso':i<25?'Normal':i<30?'Sobrepeso':'Obesidad'])})],
['Utilidades','Días entre fechas','Fecha inicial=2026-01-01|Fecha final=2026-12-31',a=>{const d=a.map(s=>{const x=new Date(s+'T00:00:00Z');need(!isNaN(x)&&x.toISOString().slice(0,10)===s,'Usa el formato AAAA-MM-DD');return x});return R(['Días',(d[1]-d[0])/864e5])}],
['Utilidades','Bases numéricas','Número entero decimal=255',n(x=>{int(x);return R(['Binario',x.toString(2)],['Octal',x.toString(8)],['Hexadecimal',x.toString(16).toUpperCase()])})],
];
/* factores respecto a la primera unidad */
const U={Longitud:{m:1,km:1000,cm:.01,mm:.001,pulgada:.0254,pie:.3048,yarda:.9144,milla:1609.344},
Masa:{kg:1,g:.001,mg:1e-6,tonelada:1000,libra:.45359237,onza:.028349523125},
Área:{'m²':1,'km²':1e6,'cm²':1e-4,hectárea:1e4,acre:4046.8564224},
Volumen:{L:1,mL:.001,'m³':1000,'galón (EE. UU.)':3.785411784},
Velocidad:{'m/s':1,'km/h':1/3.6,mph:.44704,nudo:1852/3600},
Tiempo:{s:1,min:60,h:3600,día:86400,semana:604800},
Datos:{B:1,KB:1e3,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1048576,GiB:1073741824},
Temperatura:{'°C':0,'°F':0,K:0}};
function convert(cat,v,a,b){
  if(cat!=='Temperatura')return v*U[cat][a]/U[cat][b];
  const c=a==='°F'?(v-32)*5/9:a==='K'?v-273.15:v;need(c>=-273.15-1e-9,'Bajo el cero absoluto');
  return b==='°F'?c*9/5+32:b==='K'?c+273.15:c;
}
if(typeof module!=='undefined')module.exports={evaluate,C,U,convert,num};
