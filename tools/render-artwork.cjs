// Reproduce BobbyTV's original poster artwork. No dependencies. Node.js 22+.
function artwork(scale) {
 const W=960*scale,H=540*scale,pixels=new Uint8Array(W*H),palette=[],colors={};
 function col(c){if(colors[c]!==undefined)return colors[c];let v=parseInt(c.replace("#",""),16);if(palette.length>=256)throw Error("palette full");let i=palette.length;palette.push([(v>>16)&255,(v>>8)&255,v&255]);colors[c]=i;return i}
 function rect(x,y,w,h,c){let k=col(c),a=Math.max(0,Math.floor(x*scale)),b=Math.min(W,Math.ceil((x+w)*scale));for(let j=Math.max(0,Math.floor(y*scale));j<Math.min(H,Math.ceil((y+h)*scale));j++)pixels.fill(k,j*W+a,j*W+b)}
 function poly(pts,c){let k=col(c),p=pts.map(([x,y])=>[x*scale,y*scale]),lo=Math.max(0,Math.floor(Math.min(...p.map(a=>a[1])))),hi=Math.min(H-1,Math.ceil(Math.max(...p.map(a=>a[1]))));for(let y=lo;y<=hi;y++){let xs=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){let a=Math.max(0,Math.ceil(xs[i]-.5)),b=Math.min(W,Math.ceil(xs[i+1]-.5));if(b>a)pixels.fill(k,y*W+a,y*W+b)}}}
 function ell(x,y,rx,ry,c){let k=col(c),cx=x*scale,cy=y*scale,a=rx*scale,b=ry*scale;for(let j=Math.max(0,Math.ceil(cy-b));j<Math.min(H,Math.ceil(cy+b));j++){let z=a*Math.sqrt(Math.max(0,1-((j+.5-cy)/b)**2));let l=Math.max(0,Math.ceil(cx-z-.5)),r=Math.min(W,Math.ceil(cx+z-.5));if(r>l)pixels.fill(k,j*W+l,j*W+r)}}
 function line(x1,y1,x2,y2,w,c){let dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ox=-dy/L*w/2,oy=dx/L*w/2;poly([[x1+ox,y1+oy],[x2+ox,y2+oy],[x2-ox,y2-oy],[x1-ox,y1-oy]],c);ell(x1,y1,w/2,w/2,c);ell(x2,y2,w/2,w/2,c)}
 function stroke(p,w,c){for(let i=1;i<p.length;i++)line(...p[i-1],...p[i],w,c)}
 function mix(a,b,t){let p=[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0"));return p.join("")}
 let seed=1234567;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // Midnight sky, purple horizon and a layered toxic-green haze.
 for(let i=0;i<40;i++){let t=i/39;rect(0,i*13.5,960,14,mix("080911","51316e",Math.min(1,t*1.4)))}
 for(let i=0;i<12;i++){ell(487,256,420-i*21,123-i*5,mix("51316e","3d6951",i/11))}
 ell(474,153,88,88,"35264a");ell(474,153,77,77,"a693c3");ell(490,144,70,74,"c5b9d6");ell(499,139,69,69,"e3dbe8");ell(511,125,67,67,"8d7baf");
 for(let i=0;i<92;i++){let x=rnd()*960,y=12+rnd()*180;if(Math.hypot(x-474,y-153)>100)ell(x,y,rnd()>.85?1.4:.65,.8,"b4a2ce")}
 // Lightning with violet glow.
 for(let p of [[[99,0],[153,49],[139,67],[202,109],[170,112],[239,170]],[[852,0],[810,36],[828,51],[759,92],[785,96],[732,148]],[[202,109],[235,85],[260,93]],[[759,92],[728,67],[698,75]]]){stroke(p,8,"6745a1");stroke(p,3.6,"b48af9");stroke(p,1.4,"f1dcff")}
 // Distant skyline and grave markers.
 poly([[0,267],[56,246],[119,263],[166,238],[231,253],[289,229],[361,258],[427,236],[489,248],[552,227],[621,258],[682,232],[747,254],[818,233],[895,248],[960,222],[960,540],[0,540]],"1b2630");
 poly([[0,296],[70,267],[123,288],[192,271],[273,286],[350,263],[420,286],[511,270],[602,291],[686,263],[767,281],[838,253],[960,277],[960,540],[0,540]],"101920");
 function grave(x,y,s){let c="252e38";poly([[x-15*s,y],[x-15*s,y-33*s],[x-9*s,y-43*s],[x+7*s,y-44*s],[x+15*s,y-33*s],[x+15*s,y]],c);stroke([[x-11*s,y-5*s],[x-11*s,y-32*s],[x-5*s,y-39*s]],1.5*s,"48505d")}
 for(let i=0;i<19;i++){let x=10+i*51+rnd()*15;grave(x,292+rnd()*21,.5+rnd()*.65)}
 function tree(x,y,s,flip){let f=flip? -1:1;const p=(arr)=>arr.map(([a,b])=>[x+a*s*f,y+b*s]);poly(p([[-14,0],[-5,-59],[-10,-98],[4,-155],[8,-147],[7,-106],[15,-72],[13,-28],[24,0]]),"11121a");for(let a of [[[-2,-91],[-35,-126],[-50,-162]],[[-24,-113],[-54,-127],[-71,-124]],[[7,-107],[30,-139],[42,-165]],[[30,-139],[59,-146],[69,-160]],[[7,-62],[39,-86],[69,-95]],[[38,-86],[53,-111]]])stroke(p(a),4*s,"11121a")}
 tree(52,315,1.12,false);tree(901,311,1.04,true);
 // Earth, shadows, dust and bright rim-light flecks.
 poly([[0,316],[143,308],[244,323],[359,303],[495,318],[637,300],[768,323],[960,311],[960,540],[0,540]],"13151c");
 for(let i=0;i<11;i++){let t=i/10;rect(0,330+i*19.1,960,20,mix("252332","090b10",t))}
 for(let i=0;i<35;i++){let x=165+rnd()*620,y=323+rnd()*65;ell(x,y,10+rnd()*35,2+rnd()*5,i%3===0?"404047":"302d3b")}
 ell(484,399,303,30,"0a0b10");ell(486,393,249,18,"12131a");
 // Far-side tires and frame.
 function wheel(x,y,rx,ry,far){let colors=far?["0b0d10","23212d","35313e"]:["090b0f","292b36","454452"];ell(x,y,rx+3,ry+3,"05070a");ell(x,y,rx,ry,colors[0]);ell(x,y,rx-7,ry-7,colors[1]);ell(x,y,rx-15,ry-15,colors[0]);for(let i=0;i<24;i++){let a=2*Math.PI*i/24;let xx=x+Math.cos(a)*(rx-6),yy=y+Math.sin(a)*(ry-6);let dx=Math.cos(a)*5,dy=Math.sin(a)*7;line(xx-dx,yy-dy,xx+dx,yy+dy,4,colors[2]);}ell(x,y,rx*.52,ry*.52,"494756");ell(x,y,rx*.45,ry*.45,"1a1b23");ell(x,y,rx*.37,ry*.37,far?"646273":"a7a8b1");for(let i=0;i<8;i++){let a=2*Math.PI*i/8;line(x+Math.cos(a)*rx*.14,y+Math.sin(a)*ry*.14,x+Math.cos(a)*rx*.34,y+Math.sin(a)*ry*.34,4,"292a33")}ell(x,y,rx*.15,ry*.15,far?"74717b":"9bea55");ell(x,y,rx*.07,ry*.07,"22242e")}
 wheel(326,322,58,64,true);wheel(684,316,62,66,true);
 poly([[253,263],[728,259],[754,301],[671,337],[334,339],[257,309]],"080b10");
 stroke([[300,287],[401,340],[505,283],[614,337],[707,281]],10,"59606c");
 stroke([[300,287],[401,340],[505,283],[614,337],[707,281]],4,"81d345");
 stroke([[274,301],[729,301]],8,"9694a2");
 // Body silhouette, angled front, rear and roof.
 poly([[241,218],[305,202],[365,185],[392,132],[473,112],[582,123],[650,178],[722,188],[769,222],[756,277],[686,299],[255,293],[217,264]],"07080c");
 poly([[242,221],[365,195],[394,142],[474,119],[578,130],[641,183],[721,194],[758,223],[742,267],[681,289],[260,285],[226,260]],"31313d");
 poly([[242,221],[365,195],[394,142],[474,119],[578,130],[641,183],[597,185],[365,205]],"7949a1");
 poly([[398,148],[471,129],[532,134],[532,180],[381,184]],"0c1520");
 poly([[543,136],[574,139],[629,182],[543,180]],"152230");
 poly([[409,153],[473,136],[514,139],[477,151],[427,176],[395,178]],"3e5065");
 poly([[548,141],[570,145],[603,170],[578,166]],"435266");
 poly([[226,230],[365,203],[596,190],[723,200],[742,225],[731,260],[672,278],[255,275],[226,254]],"15171e");
 poly([[240,220],[368,199],[595,187],[724,197],[743,216],[594,212],[365,216],[239,239]],"69606f");
 poly([[230,234],[285,228],[303,255],[282,274],[254,273],[229,252]],"37333f");
 // Acid-green and violet fire decals on body, original geometric flame motif.
 poly([[269,269],[287,250],[302,253],[329,222],[332,244],[365,230],[350,258],[390,238],[415,212],[407,242],[458,227],[432,260],[476,243],[504,216],[504,238],[553,220],[533,250],[584,232],[601,212],[612,232],[652,216],[636,244],[683,228],[662,257],[711,246],[688,269],[625,280],[268,276]],"583593");
 poly([[268,269],[294,260],[322,234],[317,256],[359,239],[346,263],[386,247],[409,224],[398,251],[441,238],[428,265],[470,252],[498,227],[494,248],[541,234],[522,258],[572,246],[599,222],[594,246],[638,229],[624,253],[667,241],[650,263],[696,251],[678,274],[618,282],[269,278]],"70d922");
 poly([[296,268],[320,252],[315,267],[365,250],[352,269],[403,252],[396,267],[452,249],[439,270],[496,251],[484,270],[548,251],[535,267],[596,251],[583,270],[642,252],[629,269],[677,258],[661,274],[610,280],[296,276]],"a2f74d");
 // Side panel skull-like emblem and frame accents, no official marks.
 ell(471,239,26,23,"14161b");ell(471,235,19,17,"e0e3c9");poly([[459,247],[483,247],[480,258],[462,258]],"d6dbc2");ell(463,235,5,6,"24252b");ell(479,235,5,6,"24252b");poly([[471,241],[467,246],[475,246]],"24252b");line(467,251,467,257,2,"24252b");line(475,251,475,257,2,"24252b");
 stroke([[254,225],[365,207],[597,195],[719,204]],2.5,"bded8d");
 // Front face and grille.
 poly([[722,199],[758,221],[750,257],[694,279],[683,253],[702,221]],"211b2b");
 poly([[710,229],[748,222],[745,243],[701,255]],"070a0d");
 for(let i=0;i<6;i++)line(710+i*6,231-i,707+i*6,248-i,2,"757481");
 poly([[706,217],[726,213],[724,226],[703,231]],"d5f4aa");
 poly([[740,213],[753,221],[750,230],[736,225]],"d5f4aa");
 stroke([[689,270],[748,253]],5,"9e9ca7");
 // Near tires dominate the lower third of the illustration.
 wheel(331,328,75,79,false);wheel(666,329,80,80,false);
 for(let i=0;i<28;i++){let x=160+rnd()*642,y=374+rnd()*30;line(x,y,x-4-rnd()*11,y+1,1.5,i%4===0?"9ccc50":"4b4559")}
 // Deliberately dark bottom, reserved for the application dock.
 for(let i=0;i<8;i++)rect(0,426+i*14.25,960,15,mix("15131d","080a0e",i/7));
 return {W,H,pixels,palette};
}
function png(a){
 const {W,H,pixels,palette}=a,raw=new Uint8Array((W+1)*H);for(let y=0;y<H;y++)raw.set(pixels.subarray(y*W,(y+1)*W),y*(W+1)+1);
 let out=[],buf=0,nb=0;function bits(v,n){buf|=v<<nb;nb+=n;while(nb>=8){out.push(buf&255);buf>>>=8;nb-=8}}function rev(v,n){let r=0;while(n--)r=(r<<1)|(v&1),v>>>=1;return r}
 function symbol(s){if(s<144)bits(rev(48+s,8),8);else if(s<256)bits(rev(400+s-144,9),9);else if(s<280)bits(rev(s-256,7),7);else bits(rev(192+s-280,8),8)}
 let lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];bits(1,1);bits(1,2);
 for(let i=0;i<raw.length;){let run=1;while(run<258&&i+run<raw.length&&raw[i+run]===raw[i])run++;if(i>0&&raw[i]===raw[i-1]&&run>=3){let c=lb.length-1;while(lb[c]>run)c--;symbol(257+c);if(le[c])bits(run-lb[c],le[c]);bits(0,5);i+=run}else{symbol(raw[i++])}}
 symbol(256);if(nb)out.push(buf&255);let s1=1,s2=0;for(let x of raw){s1=(s1+x)%65521;s2=(s2+s1)%65521}
 let u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],tab=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
 function chunk(t,d){let b=[...t].map(c=>c.charCodeAt(0));let crc=0xffffffff;for(let x of b)crc=tab[(crc^x)&255]^(crc>>>8);for(let x of d)crc=tab[(crc^x)&255]^(crc>>>8);return [...u32(d.length),...b,...d,...u32((crc^0xffffffff)>>>0)]}
 const data=[120,1,...out,...u32((s2<<16)|s1)];return new Uint8Array([137,80,78,71,13,10,26,10,...chunk("IHDR",[...u32(W),...u32(H),8,3,0,0,0]),...chunk("PLTE",palette.flat()),...chunk("IDAT",data),...chunk("IEND",[])]);
}
const fs = require("node:fs");
const path = require("node:path");
const dir = path.join(__dirname, "../themes/grave-digger/assets");
fs.mkdirSync(dir, {recursive:true});
fs.writeFileSync(path.join(dir,"wallpaper.png"),png(artwork(2)));
fs.writeFileSync(path.join(dir,"preview.png"),png(artwork(1)));
