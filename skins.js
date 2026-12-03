/* Look switch (Nebula / Emerald / Zine; Zine is the default), remembered across pages. The sky, comets and Emerald scene live in fx.js. */
(function(){
var KEY='fk-look',root=document.documentElement;
function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function put(v){try{localStorage.setItem(KEY,v)}catch(e){}}
var saved=get();if(saved==='slso8'||saved==='rs'||saved==='zine'){root.dataset.skin=saved;root.classList.add('picked')}
function sync(){var k=root.dataset.skin;document.querySelectorAll('.skin button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.skin===k))})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.skin button');if(!b)return;root.dataset.skin=b.dataset.skin;root.classList.add('picked');put(b.dataset.skin);sync();if(window.FX)FX.redraw()});
document.addEventListener('DOMContentLoaded',function(){sync()});

})();
/* Click a notebook image to see it large. Uses data-full when given. */
(function(){
document.addEventListener('click',function(e){
  var img=e.target.closest&&e.target.closest('.nb-shots img');if(!img)return;
  var d=document.getElementById('lightbox');
  if(!d){d=document.createElement('dialog');d.id='lightbox';d.className='lightbox';
    d.innerHTML='<button type="button" aria-label="Close">×</button><img alt=""><p></p>';document.body.appendChild(d);
    d.addEventListener('click',function(ev){if(ev.target===d||ev.target.tagName==='BUTTON'||ev.target.tagName==='IMG')d.close()})}
  var big=d.querySelector('img');big.src=img.dataset.full||img.src;big.alt=img.alt;d.querySelector('p').textContent=img.alt;
  if(d.showModal)d.showModal();else d.setAttribute('open','');
});
})();
