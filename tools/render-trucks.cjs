const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require(process.env.THEME_TOOLS?path.join(process.env.THEME_TOOLS,'node_modules/playwright'):'playwright');
const dir='themes/grave-digger/assets/',target=dir+'trucks.mp4';
const frames=360;
async function main(){
 const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{});
 try{
 const page=await browser.newPage();
 await page.setContent('<canvas width="1920" height="1080"></canvas>');
 await page.evaluate(async src=>{
 const bg=new Image();bg.src=src;await bg.decode();
 const c=document.querySelector('canvas').getContext('2d',{willReadFrequently:true}),tau=Math.PI*2,sin=Math.sin;
 let seed=131, rand=()=> (seed=seed*16807%2147483647)/2147483647;
function haze(){
 let surface=document.createElement('canvas');surface.width=512;surface.height=128;let x=surface.getContext('2d'),im=x.createImageData(512,128);
 let grids=[4,8,16,32,64,128].map(n=>Array.from({length:n*(n+1)},rand));
 function smooth(a){return a*a*(3-2*a)}
 function noise(u,v,g,k){let n=4<<k,a=u*n,b=v*n*.35,i=Math.floor(a),j=Math.floor(b)*n,q=smooth(a-i),r=smooth(b%1),h=(i+1)%n;return (1-r)*(g[j+i]*(1-q)+g[j+h]*q)+r*(g[j+i+n]*(1-q)+g[j+h+n]*q)}
 for(let y=0;y<128;y++)for(let u=0;u<512;u++){let v=y/128,p=u/512,w=grids.reduce((s,g,k)=>s+(noise(p,v,g,k)-.5)*Math.pow(.63,k),0),a=Math.max(0,.32+w)*Math.pow(sin(Math.PI*v),3);im.data.set([117,255,68,Math.min(235,a*225)],(y*512+u)*4)}
 x.putImageData(im,0,0);return surface
}
const mists=[haze(),haze()],rain=Array.from({length:480},()=>[rand(),rand(),rand()]),sparks=rain.slice(0,85);
function glow(x,y,r,color,a,ratio=1){c.save();c.translate(x,y);c.scale(1,ratio);let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.globalAlpha=a;c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()}
function frame(t){ c.reset();c.globalCompositeOperation='lighter';
 let storm=Math.pow(.5+.5*sin(t*tau/6+.95*sin(t*tau/12)),9);

 glow(1470,174,530,'#9936ef',.39*storm,.61);glow(1530,875,460,'#7923db',.29*storm,.14);
 for(let x of [534,748])glow(x,x===534?360:329,133,'#80ff26',.28+.12*sin(t*tau*5/12));
 for(let [x,y,z] of rain){
  let speed=100*Math.round(7+z*9), yy=(y*1200+t*speed)%1200-70,xx=(x*2120-yy*.29+2120)%2120-70;
  c.strokeStyle='rgba(180,211,255,'+(.125+.30*z*z)+')';c.lineWidth=1.08+z;
  c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+4.35+8.7*z,yy-15-30*z);c.stroke()
 }
 for(let [x,y,z] of sparks){let p=(z+t*Math.round(9+12*y)/12)%1;c.strokeStyle='rgba(187,171,246,'+.39*(1-p)+')';c.lineWidth=1.6;c.beginPath();c.ellipse(1920*x,839+195*y,34*p,5*p,0,0,tau);c.stroke()}
 for(let k=0;k<2;k++){
 c.save();c.beginPath();c.rect(0,340,1920,630);c.clip();
 let w=1068+k*528,dx=t*(89+k*44)%w;
 c.globalAlpha=.62-k*.165;
 for(let j=-1;j<=2;j++)c.drawImage(mists[k],dx+j*w,605+58*k+14*sin(t*tau/6+k),w,286);
 c.restore()}
 c.globalCompositeOperation='destination-in';let g=c.createLinearGradient(0,0,1920,0);for(let [p,a] of [[0,1],[.20,.75],[.4,.18],[.7,.18],[.94,1],[1,1]])g.addColorStop(p,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,565,1920,300);
 c.globalCompositeOperation='lighter';
 for(let [x,y,z] of sparks){let p=(z+t*Math.round(1.56+1.92*y)/12)%1;let px=(x<.5?x*830:1480+(x-.5)*880)+p*130+sin(t*tau/3+z*33)*18,py=852-p*(180+340*y);glow(px,py,4+8*z,'#91ff37',.92*sin(p*Math.PI));}

 c.globalCompositeOperation='destination-over';c.drawImage(bg,0,0,1920,1080);
 return c.canvas.toDataURL('image/jpeg',.97).split(',')[1]
 }
 window.render=frame;frame(0)
 },'data:image/jpeg;base64,'+fs.readFileSync('themes/grave-digger/assets/wallpaper-smooth.jpg').toString('base64'));
 fs.mkdirSync(process.env.FRAME_DIR,{recursive:true});
 for(let i=0;i<=frames;i++){
   const jpeg=Buffer.from(await page.evaluate(t=>window.render(t),i/30),'base64');
   if(i===0)fs.writeFileSync(dir+'trucks.jpg',jpeg);
   if(i===frames){
    console.log('Duplicate endpoint byte match',jpeg.equals(fs.readFileSync(dir+'trucks.jpg')));
    break
   }
   fs.writeFileSync(path.join(process.env.FRAME_DIR,i+'.jpg'),jpeg);
   if(process.env.TEST_ONLY)i=frames-1;
 }
 }finally{await browser.close()}
 if(process.env.TEST_ONLY)return;
 function ff(...args){cp.execFileSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'})}
 ff('-i',dir+'trucks.jpg','-vf','scale=960:540','-q:v','2',dir+'trucks-preview.jpg');
 for(const qp of [21,22,23,24,25,26,27,28,29,30,31]){
  ff('-framerate','30','-i',path.join(process.env.FRAME_DIR,'%d.jpg'),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-an','-c:v','libx264','-preset','medium','-qp',String(qp),'-profile:v','high','-level:v','4.1','-refs','2','-bf','0','-g','360','-sc_threshold','0','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',target);
  let bytes=fs.statSync(target).size;
  console.log({qp,bytes});
  if(bytes<=4194304){
    const raw=cp.execFileSync('ffmpeg',['-v','error','-xerror','-i',target,'-vf','scale=320:180,format=gray','-f','rawvideo','-'],{maxBuffer:24000000});
    const size=320*180;if(raw.length!==size*frames)throw Error('Unexpected frame count');
    let worst=0;
    for(let f=0;f<frames;f++){
      let delta=0;const prev=(f+frames-1)%frames;
      for(let n=0;n<size;n++)delta+=Math.abs(raw[f*size+n]-raw[prev*size+n]);
      if(!f)console.log('Seam mean luma difference',delta/size);
      worst=Math.max(worst,delta/size)
    }
    console.log('Largest mean luma difference',worst);
    if(worst>1.5)throw Error('Decoded brightness jump');
    return
  }
 }
 throw Error('Video too large');
}
main().catch(e=>{console.error(e);process.exitCode=1});
