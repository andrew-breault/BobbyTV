'use strict';
// Run from any working directory with Playwright, Chromium and FFmpeg installed.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require('playwright');
const src=path.join(__dirname,'../artwork/lanterns-at-twilight/palace.png');
const dir=path.join(__dirname,'../themes/lanterns-at-twilight/assets');
const tmp=process.env.FRAME_DIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'lanterns-'));
const ff=(...args)=>cp.execFileSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'});
const frames=540;
async function render(){
 fs.mkdirSync(tmp,{recursive:true});
 const b=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{});
 try{
 const page=await b.newPage();
 await page.evaluate(async source=>{
  const photo=new Image();photo.src=source;await photo.decode();
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  let seed=4121;const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const tau=2*Math.PI,sin=Math.sin;
  const stars=Array.from({length:76},()=>[random()*1920,random()*390,random(),2+Math.floor(random()*4)]);
  const lights=Array.from({length:58},(_,i)=>{
    const x=i%3===0?1490+random()*398:45+random()*717;
    return [x,(i*.61803399)%1,i<42?5+random()*9:16+random()*11,random()*tau]
  });
  lights.push([226,.44,39,1],[522,.18,30,2],[1704,.31,34,3],[402,.78,28,1],[1460,.095,21,5]);
  function lantern(x,y,w,a,angle,flame){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,w);c.globalAlpha=a;
    const glow=c.createRadialGradient(0,.2,0,0,.2,2.3);
    glow.addColorStop(0,'#fff09e');glow.addColorStop(.23,'#ff9a3c98');glow.addColorStop(.52,'#ff71252d');glow.addColorStop(1,'#ff780000');
    c.fillStyle=glow;c.fillRect(-2.4,-2.2,4.8,4.9);
    const paper=c.createLinearGradient(0,-.69,0,.65);
    paper.addColorStop(0,'#ff8640');paper.addColorStop(.28,'#ffbd55');paper.addColorStop(.82,'#fff6ab');paper.addColorStop(1,'#ffb235');
    c.fillStyle=paper;c.beginPath();c.moveTo(-.32,.64);c.quadraticCurveTo(-.58,-.18,-.43,-.58);c.quadraticCurveTo(0,-.75,.43,-.58);c.quadraticCurveTo(.58,-.18,.32,.64);c.closePath();c.fill();
    c.strokeStyle='#bf521b66';c.lineWidth=.026;
    for(const v of [-.25,.25]){c.beginPath();c.moveTo(v,-.63);c.quadraticCurveTo(v*1.38,0,v*.76,.63);c.stroke()}
    c.fillStyle='#ff9c2d';c.beginPath();c.ellipse(0,.62,.32,.072,0,0,tau);c.fill();
    c.fillStyle='#ffffcb';c.beginPath();c.ellipse(0,.44,.095,.19*flame,0,0,tau);c.fill();c.restore()
  }
  window.paint=frame=>{
    const t=frame/540;
    c.drawImage(photo,0,0,1920,1080);
    for(const [x,y,p,k] of stars){
      const s=Math.pow(.5+.5*sin((p+t*k)*tau),5);
      c.fillStyle='rgba(255,236,206,'+(.72*s)+')';c.fillRect(x-1,y-4*s,2,8*s);c.fillRect(x-3*s,y-1,6*s,2);
    }
    for(const [base,offset,w,p] of lights){
      const f=(t+offset)%1,h=w<16?604:780;
      const x=base+90*(f-.5)+24*sin(tau*f+p),y=718-h*f;
      const a=Math.min(1,f*9,(1-f)*8)*(w<13?.82:1);
      lantern(x,y,w*(.8+.2*f),a,.14*sin(tau*2*f+p)-.06,1+.19*sin(tau*13*f+p));
      for(let j=0;j<6;j++){
        const dx=sin(tau*(t*4+j*.31)+p)*5;
        c.fillStyle='rgba(255,184,81,'+(.27*a*(1-f)*(1-j/7))+')';
        c.fillRect(x+dx-w*.4,721+j*6+f*85,w*(.72+j*.09),2)
      }
    }
    const shade=c.createLinearGradient(0,0,0,1080);
    shade.addColorStop(0,'#10092d52');shade.addColorStop(.21,'#180b3000');shade.addColorStop(.67,'#180b3000');shade.addColorStop(1,'#0c0729b0');
    c.fillStyle=shade;c.fillRect(0,0,1920,1080);
    return canvas.toDataURL('image/jpeg',.968).split(',')[1];
  };
  window.paint(0);
 },'data:image/png;base64,'+fs.readFileSync(src).toString('base64'));
 for(let i=0;i<frames;i++){
  const jpg=Buffer.from(await page.evaluate(i=>window.paint(i),i),'base64');
  if(!i)fs.writeFileSync(path.join(dir,'wallpaper.jpg'),jpg);
  fs.writeFileSync(path.join(tmp,i+'.jpg'),jpg)
 }
 }finally{await b.close()}
 const target=path.join(dir,'lanterns.mp4');
 ff('-i',path.join(dir,'wallpaper.jpg'),'-vf','scale=960:540','-q:v','2',path.join(dir,'preview.jpg'));
 for(const qp of [19,21,23,25,27]){
  ff('-framerate','30','-i',path.join(tmp,'%d.jpg'),'-frames:v',String(frames),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-an','-c:v','libx264','-preset','fast','-qp',String(qp),'-profile:v','high','-level:v','4.1','-refs','2','-bf','0','-g','540','-sc_threshold','0','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',target);
  const bytes=fs.statSync(target).size;console.log({qp,bytes});
  if(bytes<=4194304)return
 }
 throw Error('Video exceeds CYTV size limit')
}
render().catch(e=>{console.error(e);process.exitCode=1});
