let appearanceBusy=false;
async function switchAppearance(kind,button){
  if(appearanceBusy)return;
  const root=document.documentElement,rect=button.getBoundingClientRect();
  const x=Math.max(0,Math.min(innerWidth,rect.left+rect.width/2));
  const y=Math.max(0,Math.min(innerHeight,rect.top+rect.height/2));
  const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+12;
  const oldScroll=scrollY,opened=$$('.topic').map(t=>t.open);
  const labInputs=$$('#lab-container input,#lab-container select').map(n=>({id:n.id,value:n.value}));
  const previousLab=typeof labState!=='undefined'?labState:null;
  let applied=false;
  const apply=()=>{
    if(applied)return;applied=true;
    if(kind==='language'){
      state.lang=state.lang==='ar'?'en':'ar';save();render(false);
      $$('.topic').forEach((t,i)=>t.open=opened[i]??t.open);
      // Preserve the running experiment and controls across the language layout change.
      if(route().view==='lab'&&previousLab){
        const redraw=labState.redraw;Object.assign(labState,previousLab);labState.redraw=redraw;
        labInputs.forEach(({id,value})=>{const n=document.getElementById(id);if(n){n.value=value;n.dispatchEvent(new Event(n.tagName==='SELECT'?'change':'input',{bubbles:true}))}});labState.redraw?.();
      }
      window.scrollTo(0,oldScroll);
    }else{
      state.theme=state.theme==='dark'?'light':'dark';save();root.dataset.theme=state.theme;
      const b=$('[data-action="theme"]');b.innerHTML=icon(state.theme==='dark'?'sun':'moon');
      b.setAttribute('aria-label',state.theme==='dark'?tr('Use light mode','فعّل الوضع الفاتح'):tr('Use dark mode','فعّل الوضع الداكن'));
    }
    document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
  };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){apply();$('[data-action="'+kind+'"]')?.focus({preventScroll:true});return}
  appearanceBusy=true;root.classList.add('appearance-changing');
  try{
    if(document.startViewTransition){
      const transition=document.startViewTransition(apply);
      try{
        await transition.ready;
        const reveal=root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},
          {duration:1050,easing:'cubic-bezier(.22,.75,.18,1)',pseudoElement:'::view-transition-new(root)',fill:'both'});
        await reveal.finished;await transition.finished;
      }catch{transition.skipTransition();await transition.updateCallbackDone;apply()}
    }else{
      // The curtain fallback covers the old layout before replacing it, so older browsers never flash.
      const curtain=document.createElement('div');curtain.className='appearance-curtain';
      curtain.style.background=kind==='language'?(state.lang==='ar'?'#b7a0ff':'#b9f075'):(state.theme==='dark'?'#e4eee8':'#192225');
      curtain.style.clipPath=`circle(0px at ${x}px ${y}px)`;document.body.append(curtain);
      try{
        if(window.gsap){await new Promise(resolve=>gsap.to(curtain,{clipPath:`circle(${radius}px at ${x}px ${y}px)`,duration:.65,ease:'power2.inOut',onComplete:resolve}));apply();await new Promise(resolve=>gsap.to(curtain,{opacity:0,duration:.45,onComplete:resolve}))}
        else{await curtain.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},{duration:600,fill:'forwards'}).finished;apply();await curtain.animate({opacity:[1,0]},{duration:350,fill:'forwards'}).finished}
      }finally{curtain.remove()}
    }
  }catch{apply()}
  finally{
    root.classList.remove('appearance-changing');appearanceBusy=false;
    $('[data-action="'+kind+'"]')?.focus({preventScroll:true});
    // Resume the ambient GSAP signal animation after the snapshot has finished.
    if(kind==='language')animatePage(true);
  }
}
