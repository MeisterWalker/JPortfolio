(() => {
 const tour=document.getElementById('office-tour'),rooms=[...tour.querySelectorAll('.room')];
 const desktop=matchMedia('(min-width:901px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const labels=['Welcome to my workspace','At my desk','Inside JPDesk','My learning corner',"Let's talk"];
 const nextLabels=['My desk →','My work →','My learning →',"Let's talk →",'Back to welcome ↺'];
 let current=0,wheelTotal=0,lastWheel=0,lockUntil=0,scrollTimer;
 function go(index,instant=false){index=Math.max(0,Math.min(rooms.length-1,index));
  if(desktop.matches)tour.scrollTo({left:rooms[index].offsetLeft,behavior:instant||reduced.matches?'instant':'smooth'});
  else rooms[index].scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth',block:'start'});
  history.replaceState(null,'','#'+rooms[index].id);update(index);
 }
 function update(index){current=index;document.getElementById('room-name').textContent=labels[index];document.getElementById('next-room').textContent=nextLabels[index];document.getElementById('previous-room').disabled=index===0;
  document.querySelectorAll('.office-header nav a').forEach(a=>{if(a.hash==='#'+rooms[index].id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  document.querySelectorAll('.tour-route i').forEach((el,i)=>el.classList.toggle('active',i===index));
 }
 function moved(){const progress=desktop.matches?tour.scrollLeft/tour.clientWidth:0;
  window.dispatchEvent(new CustomEvent('office:move',{detail:{progress,desktop:desktop.matches}}));
  if(desktop.matches)update(Math.max(0,Math.min(4,Math.round(progress))));
  else{const index=rooms.reduce((best,room,i)=>room.getBoundingClientRect().top<innerHeight*.5?i:best,0);update(index);}
  clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>history.replaceState(null,'','#'+rooms[current].id),180);
 }
 document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{const index=rooms.findIndex(room=>'#'+room.id===link.hash);if(index>=0){event.preventDefault();if(link.id==='explore-home'&&desktop.matches&&!reduced.matches){rooms[0].classList.add('starting-tour');setTimeout(()=>{go(index);setTimeout(()=>rooms[0].classList.remove('starting-tour'),900);},420);}else go(index);}}));
 document.getElementById('next-room').addEventListener('click',()=>go(current===4?0:current+1));
 document.getElementById('previous-room').addEventListener('click',()=>go(current-1));
 tour.addEventListener('wheel',event=>{
  if(!desktop.matches||event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  const scrollable=event.target.closest('.room-copy');
  if(scrollable&&scrollable.scrollHeight>scrollable.clientHeight+2){const canScroll=event.deltaY>0?scrollable.scrollTop+scrollable.clientHeight<scrollable.scrollHeight-2:scrollable.scrollTop>0;if(canScroll)return;}
  event.preventDefault();const now=performance.now();if(now<lockUntil)return;
  if(now-lastWheel>220)wheelTotal=0;lastWheel=now;wheelTotal+=event.deltaY*(event.deltaMode===1?16:1);
  if(Math.abs(wheelTotal)>55){go(current+(wheelTotal>0?1:-1));wheelTotal=0;lockUntil=now+850;}
 },{passive:false});
 document.addEventListener('keydown',event=>{if(document.querySelector('dialog[open]')||event.target.closest('input,textarea,select,button,[contenteditable]'))return;if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();go(current+(event.key==='ArrowRight'?1:-1));}});
 tour.addEventListener('scroll',moved,{passive:true});window.addEventListener('scroll',moved,{passive:true});
 window.addEventListener('resize',()=>{if(desktop.matches)tour.scrollLeft=rooms[current].offsetLeft;moved();});
 let returnFocus;
 document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>{returnFocus=button;document.getElementById(button.dataset.open).showModal();}));
 document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>returnFocus?.focus());});
 document.getElementById('story-to-demo').addEventListener('click',()=>{document.getElementById('story-dialog').close();document.getElementById('demo-dialog').showModal();});
 const aliases={'#project-story':'work','#experience':'about','#services':'about'};
 const target=aliases[location.hash]||location.hash.slice(1),start=rooms.findIndex(room=>room.id===target);
 requestAnimationFrame(()=>{if(start>0)go(start,true);moved();});
 window.addEventListener('hashchange',()=>{const i=rooms.findIndex(room=>'#'+room.id===location.hash);if(i>=0)go(i);});
})();
