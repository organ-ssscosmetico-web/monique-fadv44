/* Independent interaction layer: 44-abercrombie-kent / expedition */
document.addEventListener('DOMContentLoaded',()=>{
  document.documentElement.dataset.reference='abercrombie-kent';
  document.documentElement.dataset.referenceMode='expedition';
  const targets=document.querySelectorAll('main section,.card,.service-card,.insight-card,article');
  const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.dataset.revealed='true';reveal.unobserve(entry.target)}
  }),{threshold:0.14});
  targets.forEach(node=>reveal.observe(node));
  const progress=document.createElement('span');
  progress.className='edition-reading-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.append(progress);
  addEventListener('scroll',()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform=`scaleX(${max>0?scrollY/max:0})`;
  },{passive:true});
  document.querySelectorAll('.dropdown-toggle').forEach(toggle=>toggle.addEventListener('keydown',event=>{
    if(event.key==='Escape'){toggle.setAttribute('aria-expanded','false');toggle.focus()}
  }));
});
