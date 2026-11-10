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
    // Read source bounds once. Keep the source sheets unchanged.
    const probe=document.createElement('canvas');probe.width=img.naturalWidth;probe.height=img.naturalHeight;
    const ctx=probe.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,probe.width,probe.height).data;
    return Array.from({length:10},(_,i)=>{
      const x=Math.round(i%5*probe.width/5),y=Math.round(Math.floor(i/5)*probe.height/2);
      const w=Math.round((i%5+1)*probe.width/5)-x,h=Math.round((Math.floor(i/5)+1)*probe.height/2)-y;
      let left=w,right=0,top=h,bottom=0,headLeft=w,headRight=0;
      for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
        if(pixels[((y+yy)*probe.width+x+xx)*4+3]<180)continue;
        left=Math.min(left,xx);right=Math.max(right,xx);top=Math.min(top,yy);bottom=Math.max(bottom,yy);
        if(yy<70){headLeft=Math.min(headLeft,xx);headRight=Math.max(headRight,xx);}
      }
      const standing=['wave','turn','walk'].includes(name);
      const anchor=standing&&headRight>headLeft?(headLeft+headRight)/2:(left+right)/2;
      // Ignore disconnected fragments from adjacent cells when choosing the crop.
      const seen=new Uint8Array(w*h);let largest={size:0,left:0,right:w-1};
      const solid=(xx,yy)=>pixels[((y+yy)*probe.width+x+xx)*4+3]>=100;
      for(let sy=0;sy<h;sy++)for(let sx=0;sx<w;sx++){
        const start=sy*w+sx;if(seen[start]||!solid(sx,sy))continue;
        const stack=[start];seen[start]=1;let size=0,min=sx,max=sx;
        while(stack.length){const index=stack.pop(),xx=index%w,yy=Math.floor(index/w);size++;min=Math.min(min,xx);max=Math.max(max,xx);
          for(const [nx,ny] of [[xx-1,yy],[xx+1,yy],[xx,yy-1],[xx,yy+1]]){
            if(nx<0||nx>=w||ny<0||ny>=h)continue;const ni=ny*w+nx;
            if(!seen[ni]&&solid(nx,ny)){seen[ni]=1;stack.push(ni);}
          }
        }
        if(size>largest.size)largest={size,left:min,right:max};
      }
      const cropLeft=Math.max(0,largest.left-1),cropRight=Math.min(w-1,largest.right+1);
      const mark=deskMarks[name]?.[i];
      const table=mark?{width:mark[0],center:mark[1]+mark[0]/2-cropLeft,y:mark[2]}:null;
      return {x:x+cropLeft,y,w:cropRight-cropLeft+1,h,anchor:anchor-cropLeft,bottom,table};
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
