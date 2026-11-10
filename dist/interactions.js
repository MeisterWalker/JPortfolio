(() => {
  const home=document.querySelector('.welcome-room');
  const speech=document.getElementById('jp-speech');
  const jp=document.getElementById('jp-hello');
  const messages=[
    'Hi there! Ready for a quick tour?',
    'I built this little office around the way I work.',
    'Come see the problem that became JPDesk.'
  ];
  let messageIndex=0,speechTimer;
  function speak(message){
    if(!speech)return;
    speech.textContent=message;
    speech.classList.remove('is-speaking');
    requestAnimationFrame(()=>speech.classList.add('is-speaking'));
    clearTimeout(speechTimer);
    speechTimer=setTimeout(()=>speech.classList.remove('is-speaking'),4200);
  }
  jp?.addEventListener('click',()=>{
    speak(messages[messageIndex%messages.length]);
    messageIndex++;
    jp.classList.add('is-chatting');
    setTimeout(()=>jp.classList.remove('is-chatting'),520);
  });
  document.getElementById('office-window')?.addEventListener('click',event=>{
    const active=home.classList.toggle('home-lit');
    event.currentTarget.setAttribute('aria-pressed',String(active));
    speak(active?'That feels brighter.':'Soft light works too.');
  });
  document.getElementById('office-shelf')?.addEventListener('click',event=>{
    const active=home.classList.toggle('shelf-awake');
    event.currentTarget.setAttribute('aria-pressed',String(active));
    speak(active?'Curiosity lives on this shelf.':'Everything back in its place.');
  });
  const deskButton=document.getElementById('desk-hotspot'),deskCard=document.getElementById('desk-card');
  function setDesk(open){deskCard.hidden=!open;deskButton.setAttribute('aria-expanded',String(open));document.querySelector('.about-room').classList.toggle('desk-open',open);}
  deskButton?.addEventListener('click',()=>setDesk(deskCard.hidden));
  document.getElementById('close-desk-card')?.addEventListener('click',()=>setDesk(false));
  const learningCopy={
    va:'Building on my customer support and documentation experience.',
    ai:'Learning how AI can remove repetitive steps and support better work.',
    work:'Turning everyday frustrations into small, useful improvements.'
  };
  document.querySelectorAll('[data-learning-note]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-learning-note]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    document.getElementById('learning-detail').textContent=learningCopy[button.dataset.learningNote];
  }));
  const invite=document.getElementById('contact-invite'),contactCard=document.getElementById('contact-card');
  function setInvite(open){contactCard.hidden=!open;invite.setAttribute('aria-expanded',String(open));document.querySelector('.contact-room').classList.toggle('invite-open',open);}
  invite?.addEventListener('click',()=>setInvite(contactCard.hidden));
  document.getElementById('close-contact-card')?.addEventListener('click',()=>setInvite(false));
})();
