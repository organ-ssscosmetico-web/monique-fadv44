
document.addEventListener('DOMContentLoaded',()=>{
  const trigger=document.querySelector('.nav-trigger');
  const panel=document.querySelector('.mega-panel');
  const menu=document.querySelector('.menu-button');
  const mobile=document.querySelector('.mobile-menu');
  const close=document.querySelector('.menu-close');
  const backdrop=document.querySelector('.mobile-backdrop');
  const searchToggle=document.querySelector('.search-toggle');
  const searchOverlay=document.querySelector('.search-overlay');
  const searchClose=document.querySelector('.search-close');
  let returnFocus=null;
  const togglePanel=()=>{const open=panel.hasAttribute('hidden');panel.toggleAttribute('hidden',!open);trigger?.setAttribute('aria-expanded',String(open))};
  trigger?.addEventListener('click',togglePanel);
  const closeMenu=()=>{mobile?.setAttribute('hidden','');backdrop?.setAttribute('hidden','');menu?.setAttribute('aria-expanded','false');document.body.classList.remove('nav-open');returnFocus?.focus()};
  const closeSearch=()=>{searchOverlay?.setAttribute('hidden','');searchToggle?.setAttribute('aria-expanded','false');document.body.classList.remove('nav-open');returnFocus?.focus()};
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){panel?.setAttribute('hidden','');trigger?.setAttribute('aria-expanded','false');closeMenu();closeSearch()}
    if(event.key==='Tab'&&!mobile?.hasAttribute('hidden')){
      const focusable=[...mobile.querySelectorAll('a,button,summary')].filter(el=>el.offsetParent!==null);
      if(!focusable.length)return;
      const first=focusable[0],last=focusable.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
  });
  menu?.addEventListener('click',()=>{returnFocus=menu;mobile.removeAttribute('hidden');backdrop?.removeAttribute('hidden');menu.setAttribute('aria-expanded','true');document.body.classList.add('nav-open');close?.focus()});
  close?.addEventListener('click',closeMenu);backdrop?.addEventListener('click',closeMenu);
  searchToggle?.addEventListener('click',()=>{returnFocus=searchToggle;searchOverlay?.removeAttribute('hidden');searchToggle.setAttribute('aria-expanded','true');document.body.classList.add('nav-open');searchOverlay?.querySelector('input')?.focus()});
  searchClose?.addEventListener('click',closeSearch);searchOverlay?.addEventListener('click',event=>{if(event.target===searchOverlay)closeSearch()});
  document.addEventListener('click',event=>{if(panel&&!panel.hasAttribute('hidden')&&!event.target.closest('.mega-panel,.nav-trigger')){panel.setAttribute('hidden','');trigger?.setAttribute('aria-expanded','false')}});
  document.querySelectorAll('a[data-language]').forEach(link=>{
    const target=link.dataset.language;
    let parts=location.pathname.split('/').filter(Boolean);
    if(['pt','es','fr'].includes(parts[0]))parts.shift();
    const suffix=parts.join('/');
    link.href=target==='en'?`/${suffix}`:`/${target}/${suffix}`;
    link.addEventListener('click',()=>localStorage.setItem('monique-language',target));
  });
  document.querySelectorAll('.site-footer details').forEach(detail=>{
    const sync=()=>{if(matchMedia('(min-width:901px)').matches)detail.open=true};
    sync();matchMedia('(min-width:901px)').addEventListener('change',sync);
  });
  document.querySelectorAll('[data-preview-form]').forEach(form=>form.addEventListener('submit',event=>{event.preventDefault();form.dataset.submitted='preview';}));
  if(document.documentElement.dataset.pageFamily==='article'){
    const rail=document.querySelector('.page-rail');
    const headings=[...document.querySelectorAll('.page-body h2')].slice(0,8);
    if(rail&&headings.length){
      const list=document.createElement('nav'); list.className='article-toc'; list.setAttribute('aria-label','On this page');
      headings.forEach((heading,index)=>{heading.id ||= `section-${index+1}`;const link=document.createElement('a');link.href=`#${heading.id}`;link.textContent=heading.textContent;list.append(link)});
      rail.append(list);
    }
  }
});
