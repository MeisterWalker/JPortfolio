(function () {
  const clamp = value => Math.max(0, Math.min(1, value));
  function sceneAt(progress, reduced = false) {
    const p = clamp(progress);
    if (reduced) return {name:p >= .5 ? 'type':'wave',frame:0,travel:0};
    if (p <= 0) return {name:'wave',frame:0,travel:0};
    if (p < .22) return {name:'turn',frame:Math.min(9,Math.floor(p/.22*10)),travel:0};
    if (p < .64) { const t=(p-.22)/.42; return {name:'walk',frame:Math.floor(t*20)%10,travel:t}; }
    if (p < 1) return {name:'arrive',frame:Math.min(9,Math.floor((p-.64)/.36*10)),travel:1};
    return {name:'type',frame:0,travel:1};
  }
  const guideVisible = (progress, moving) => moving && progress > 0 && progress < .7;
  function deskPlacement(width,height,table){
    const base=Math.min(height/540,width/430),scale=280*base/table.width;
    return {scale,x:width*.5-table.center*scale,y:height*.96-165*base-table.y*scale};
  }
  const deskMarks={
    arrive:[[247,39,234],[264,52,234],[243,62,234],[251,43,234],[254,51,234],[276,49,214],[272,55,214],[270,50,214],[274,40,214],[274,47,214]],
    type:[[283,42,226],[277,41,226],[276,33,226],[278,27,226],[280,28,226],[287,42,220],[283,46,220],[286,35,220],[283,30,220],[284,28,220]]
  };
  // Precomputed transparent-pixel bounds let the portfolio run from file://
  // as well as from GitHub Pages. Browsers block canvas pixel inspection for
  // local files, so these values are stored with the site instead.
  const frameData={"wave":[[77,0,201,512,102.5,498],[364,0,202,512,104.5,498],[659,0,205,512,104.5,498],[943,0,216,512,116.5,498],[1243,0,223,512,123.5,498],[78,512,201,512,102.5,495],[357,512,212,512,112,495],[658,512,206,512,106,495],[952,512,208,512,108,495],[1264,512,200,512,100.5,495]],"turn":[[79,0,211,512,112,497],[381,0,206,512,106,497],[675,0,203,512,106.5,498],[974,0,195,512,104,498],[1290,0,190,512,101.5,497],[92,512,191,512,102,487],[392,512,197,512,100.5,488],[692,512,193,512,98,488],[994,512,190,512,92,488],[1301,512,186,512,92.5,489]],"walk":[[67,0,230,512,118.5,486],[368,0,226,512,116.5,487],[667,0,210,512,106,490],[952,0,243,512,120.5,487],[1259,0,240,512,125,487],[52,512,255,512,132,481],[362,512,247,512,120.5,482],[668,512,198,512,109,489],[955,512,244,512,118.5,482],[1263,512,245,512,121.5,482]],"arrive":[[35,0,353,396,176.5,382],[445,0,313,396,156,382],[851,0,280,396,140,382],[1230,0,285,396,142,382],[1633,0,292,396,146,382],[46,396,309,397,154,366],[448,396,294,397,146.5,366],[839,396,282,397,141,366],[1226,396,289,397,144.5,366],[1629,396,288,397,144,366]],"type":[[39,0,320,396,159,390],[434,0,315,396,157.5,390],[822,0,315,396,157,390],[1214,0,314,396,156.5,390],[1610,0,318,396,158.5,390],[38,396,321,397,160,387],[440,396,317,397,157.5,387],[825,396,320,397,159,387],[1216,396,317,397,157.5,387],[1610,396,320,397,159,387]]};
  if(typeof module!=='undefined') module.exports={sceneAt,guideVisible,deskPlacement,deskMarks};
  if(typeof document==='undefined') return;
  const elements=[...document.querySelectorAll('.pixel-wave')];
  if(!elements.length)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(min-width: 901px)');
  const about=document.querySelector('#about');
  const images={};
  const files={desk:'office-desk.png',wave:'jp-wave.png',turn:'jp-turn.png',walk:'jp-walk.png',arrive:'jp-arrive.png',type:'jp-type.png'};
  let ready=false, timer=0, progress=0, tick=0;
  const views=elements.map(element=>{
    const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
    element.append(canvas);
    return {element,canvas,ctx:canvas.getContext('2d'),visible:false,worker:element.hasAttribute('data-office-worker'),guide:element.hasAttribute('data-guide')};
  });
  function framesFor(img, name) {
    if(name==='desk')return [{x:0,y:0,w:img.naturalWidth,h:img.naturalHeight,table:{width:805,center:666.5,y:538}}];
    return frameData[name].map((frame,i)=>{
      const [x,y,w,h,anchor,bottom]=frame;
      const mark=deskMarks[name]?.[i];
      const cellLeft=Math.round(i%5*img.naturalWidth/5);
      const cropLeft=x-cellLeft;
      const table=mark?{width:mark[0],center:mark[1]+mark[0]/2-cropLeft,y:mark[2]}:null;
      return {x,y,w,h,anchor,bottom,table};
    });
  }
  function updateProgress(){
    const tour=document.getElementById('office-tour');
    progress=desktop.matches&&tour?tour.scrollLeft/tour.clientWidth:0;
    render();
  }
  function render(){
    if(!ready)return;
    for(const view of views){
      if(!view.visible&&!view.guide)continue;
      const {element,canvas,ctx}=view;
      const rect=element.getBoundingClientRect();if(!rect.width||!rect.height)continue;
      const ratio=Math.min(devicePixelRatio||1,2);
      const width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      const fraction=progress-Math.floor(progress),moving=desktop.matches&&!reduced.matches&&fraction>.015&&fraction<.97;
      let scene={name:'wave',frame:0,travel:0};
      if(view.worker){
        const arriving=desktop.matches&&!reduced.matches&&progress>.7&&progress<1;
        scene=arriving?{name:'arrive',frame:Math.min(9,Math.floor((progress-.7)/.3*10)),travel:1}:{name:'type',frame:0,travel:1};
        if(desktop.matches&&progress<.7)scene={name:'desk',frame:0,travel:0};
        const show=true;
        element.style.visibility=show?'visible':'hidden';
        element.closest('.desk-scene').classList.toggle('has-worker',show&&ready);
      }else if(view.guide){
        const show=guideVisible(progress,moving);
        element.parentElement.style.visibility=show?'visible':'hidden';
        scene=progress<.18?{name:'turn',frame:Math.min(9,Math.floor(progress/.18*10)),travel:0}:{name:'walk',frame:Math.floor(fraction*30)%10,travel:0};
      }else{element.style.visibility=moving?'hidden':'visible';}
      if(!reduced.matches){
        if(scene.name==='wave')scene.frame=Math.min(9,Math.floor((tick%3200)/140));
        if(scene.name==='type')scene.frame=Math.floor(tick/220)%10;
      }
      const image=images[scene.name],f=image.frames[scene.frame];
      // Shared source-pixel scale keeps head sizes comparable across tall and square sheets.
      const scale=Math.min(height/540,width/430);
      let cx=width*.5;
      if(scene.name==='walk')cx+=scene.travel*85*scale;
      const floor=height*.96;
      ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=false;
      const placement=f.table?deskPlacement(width,height,f.table):{scale,x:cx-f.anchor*scale,y:floor-f.bottom*scale};
      ctx.drawImage(image.img,f.x,f.y,f.w,f.h,Math.round(placement.x),Math.round(placement.y),Math.round(f.w*placement.scale),Math.round(f.h*placement.scale));
      element.dataset.scene=scene.name;
      element.setAttribute('aria-label',scene.name==='desk'?'Empty office desk':scene.name==='type'?'Pixel art John Paul working at his laptop':scene.name==='wave'?'Pixel art John Paul waving hello':'Pixel art John Paul walking to his desk and sitting down');
    }
  }
  function animate(){
    clearTimeout(timer);
    if(document.hidden||reduced.matches||!views.some(view=>view.visible)){render();return;}
    tick+=100;render();timer=setTimeout(animate,100);
  }
  Promise.all(Object.entries(files).map(([name,file])=>new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>{try{images[name]={img,frames:framesFor(img,name)};resolve();}catch(e){reject(e);}};
    img.onerror=reject;img.src='assets/'+file;
  }))).then(()=>{ready=true;views.forEach(view=>view.element.classList.add('journey-ready'));updateProgress();animate();}).catch(()=>{ /* Keep the static CSS portrait if an image cannot load. */ });
  let queued=false;
  window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;updateProgress();});}},{passive:true});
  window.addEventListener('resize',updateProgress);
  window.addEventListener('office:move',updateProgress);
  desktop.addEventListener('change',updateProgress);
  reduced.addEventListener('change',()=>{updateProgress();animate();});
  document.addEventListener('visibilitychange',animate);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){const v=views.find(view=>view.element===entry.target);if(v)v.visible=entry.isIntersecting;}animate();});
    views.forEach(view=>observer.observe(view.element));
  }else{views.forEach(view=>view.visible=true);}
})();
