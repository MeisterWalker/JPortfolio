(() => {
  const root=document.documentElement;
  const loader=document.getElementById('office-loader');
  if(!loader||!root.classList.contains('loader-active')){if(loader)loader.hidden=true;return;}
  const title=document.getElementById('loader-title');
  title.innerHTML='<span>Welcome to a</span><span>workspace built</span><span>on curiosity.</span>';
  title.setAttribute('aria-label','Welcome to a workspace built on curiosity.');
  const progress=document.getElementById('loader-progress');
  const message=document.getElementById('loader-message');
  const plaqueStatus=document.getElementById('loader-plaque-status');
  const lightSwitch=document.getElementById('loader-switch');
  const skip=document.getElementById('skip-loader');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const assetPaths=[
    'assets/office-bg.png','assets/jp-wave.png','assets/jp-turn.png','assets/jp-walk.png',
    'assets/jp-arrive.png','assets/jp-type.png','assets/office-desk.png',
    'assets/office-monitor.png','assets/office-learning.png','assets/office-contact.png'
  ];
  let completed=0,userControlledLight=false,finished=false;
  const total=assetPaths.length+2;
  function setLight(on){loader.classList.toggle('is-lit',on);lightSwitch.setAttribute('aria-pressed',String(on));lightSwitch.lastChild.textContent=on?'Workspace lights on':'Turn on the workspace';}
  function update(){
    const value=Math.round(completed/total*100);
    progress.style.setProperty('--load-progress',value+'%');
    progress.setAttribute('aria-valuenow',String(value));
    if(value<30)message.textContent='Putting ideas in place';
    else if(value<65)message.textContent='Warming up JPDesk';
    else if(value<100)message.textContent='Setting up the office';
    else message.textContent='Ready when you are';
    if(value>=42&&!userControlledLight)setLight(true);
    if(value>=100)plaqueStatus.textContent='Come on in';
  }
  function mark(){completed=Math.min(total,completed+1);update();}
  function preloadImage(path){return new Promise(resolve=>{const image=new Image();let settled=false;const done=()=>{if(settled)return;settled=true;mark();resolve()};image.onload=done;image.onerror=done;image.src=path;if(image.complete)queueMicrotask(done);});}
  function pageReady(){return new Promise(resolve=>{if(document.readyState==='complete'){mark();resolve();}else window.addEventListener('load',()=>{mark();resolve();},{once:true});});}
  function fontsReady(){return (document.fonts?.ready||Promise.resolve()).then(mark,mark);}
  function closeLoader(){
    if(finished)return;finished=true;
    try{sessionStorage.setItem('jp-office-visited','yes')}catch(error){}
    loader.classList.add('is-leaving');
    setTimeout(()=>{root.classList.remove('loader-active');loader.hidden=true;loader.setAttribute('aria-hidden','true');},reduced?80:720);
  }
  function finish(){
    if(finished)return;
    completed=total;update();loader.classList.add('is-ready');
    skip.disabled=false;
    skip.focus({preventScroll:true});
  }
  lightSwitch.addEventListener('click',()=>{userControlledLight=true;setLight(!loader.classList.contains('is-lit'));});
  skip.addEventListener('click',closeLoader);
  Promise.allSettled([...assetPaths.map(preloadImage),pageReady(),fontsReady()]).then(finish);
  setTimeout(finish,5500);
  update();
})();
