
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
/* menus */
var nav=$('.nav'),bg=$('.burger');
if(bg)bg.addEventListener('click',function(){var o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
document.addEventListener('click',function(e){$$('.nav details[open]').forEach(function(d){if(!d.contains(e.target))d.removeAttribute('open')})});
/* the list of slides starts closed on a phone */
var toc=$('.toc');if(toc&&matchMedia('(max-width:960px)').matches)toc.removeAttribute('open');
/* back to top */
var tl=$('.toplink');if(tl)addEventListener('scroll',function(){tl.classList.toggle('show',scrollY>900)},{passive:true});
/* toast */
function toast(t){var d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},1800)}
/* copy link to a slide */
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;
 var u=location.origin+location.pathname+'#'+b.getAttribute('data-copy');
 var done=function(){toast('Link copied')};
 try{navigator.clipboard.writeText(u).then(done,function(){location.hash=b.getAttribute('data-copy');toast('Link is in the address bar')})}catch(x){location.hash=b.getAttribute('data-copy');toast('Link is in the address bar')}});
/* table of contents highlight */
var links=$$('.toc a[href^="#"]');
if(links.length&&'IntersectionObserver' in window){var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
 var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){links.forEach(function(a){a.classList.remove('on')});var a=map[en.target.id];if(a){a.classList.add('on');if(matchMedia('(min-width:961px)').matches)a.scrollIntoView({block:'nearest'})}}})},{rootMargin:'-20% 0px -65% 0px'});
 Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)})}
/* picture viewer */
var lb=null,cur=-1,list=[];
function pics(){return $$('.slide .pic img').filter(function(i){return i.currentSrc||i.src||i.getAttribute('data-full')})}
function show(i){list=pics();if(i<0||i>=list.length)return;cur=i;var im=list[i],sec=im.closest('.slide'),h=$('h3',sec);
 $('.stage img',lb).src=im.getAttribute('data-full')||im.currentSrc||im.src;$('.stage img',lb).alt=im.alt;
 $('.bar b',lb).textContent=h?h.textContent:im.alt;$('.bar span',lb).textContent=(i+1)+' of '+list.length;
 $('.prev',lb).disabled=i===0;$('.next',lb).disabled=i===list.length-1;$('a.x',lb).href=im.getAttribute('data-full')||im.src}
function openLb(im){if(!lb){lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Slide viewer');
  lb.innerHTML='<div class="bar"><b></b><span></span><a class="x" target="_blank" rel="noopener" title="Open the picture in a new tab" aria-label="Open the picture in a new tab">&#8599;</a><button class="close" aria-label="Close">&times;</button></div><div class="stage"><button class="prev" aria-label="Previous slide">&#8249;</button><img alt=""><button class="next" aria-label="Next slide">&#8250;</button></div>';
  lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('stage')||e.target.closest('.close'))closeLb();else if(e.target.closest('.prev'))show(cur-1);else if(e.target.closest('.next'))show(cur+1)})}
 document.body.appendChild(lb);document.body.style.overflow='hidden';show(pics().indexOf(im));$('.close',lb).focus()}
function closeLb(){if(lb&&lb.parentNode){lb.remove();document.body.style.overflow='';var im=list[cur];if(im){var b=im.closest('.pic');if(b)b.focus()}}}
document.addEventListener('click',function(e){var p=e.target.closest('.slide .pic');if(p){e.preventDefault();var im=$('img',p);if(im&&(im.src||im.getAttribute('data-full')))openLb(im)}});
/* search */
var IDX=null,sp=null,sel=0,hits=[];
function load(){return IDX?Promise.resolve(IDX):fetch('search.json').then(function(r){return r.json()}).then(function(j){IDX=j;return j})}
function run(v){v=v.trim().toLowerCase();var box=$('.res',sp);if(v.length<2){box.innerHTML='<div class="hint">Type two or more letters. Try toxicology, Match, sepsis or residency.</div>';hits=[];return}
 load().then(function(ix){var w=v.split(/\s+/);hits=ix.map(function(d){var t=d.t.toLowerCase(),x=d.x.toLowerCase(),sc=0;for(var k=0;k<w.length;k++){if(t.indexOf(w[k])>=0)sc+=3;else if(x.indexOf(w[k])>=0)sc+=1;else return null}return [sc,d]}).filter(Boolean).sort(function(a,b){return b[0]-a[0]}).slice(0,30);
  sel=0;box.innerHTML=hits.length?hits.map(function(h,i){var d=h[1];return '<a href="'+d.u+'"'+(i===0?' class="on"':'')+'>'+(d.i?'<img loading="lazy" src="'+d.i+'" alt="">':'')+'<div><b>'+esc(d.t)+'</b><span>'+esc(d.p)+'</span></div></a>'}).join(''):'<div class="hint">No slide matches that search.</div>'})}
function openSearch(){if(!sp){sp=document.createElement('div');sp.className='ov';sp.innerHTML='<div class="sp" role="dialog" aria-modal="true" aria-label="Search"><div class="row">'+"<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-3.6-3.6\"/></svg>"+'<input type="search" id="site-search" placeholder="Search every slide" aria-label="Search every slide" autocomplete="off"><button class="act" type="button" aria-label="Close search">Esc</button></div><div class="res"></div></div>';
  sp.addEventListener('click',function(e){if(e.target===sp||e.target.closest('button'))closeSearch();if(e.target.closest('.res a'))closeSearch()});
  $('input',sp).addEventListener('input',function(e){run(e.target.value)});
  $('input',sp).addEventListener('keydown',function(e){var as=$$('.res a',sp);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!as.length)return;as[sel].classList.remove('on');sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length;as[sel].classList.add('on');as[sel].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&as[sel]){location.href=as[sel].href;closeSearch()}})}
 document.body.appendChild(sp);run('');$('input',sp).value='';$('input',sp).focus();load()}
function closeSearch(){if(sp&&sp.parentNode)sp.remove()}
$$('[data-search]').forEach(function(b){b.addEventListener('click',openSearch)});
document.addEventListener('keydown',function(e){var typing=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'');
 if(e.key==='Escape'){closeSearch();closeLb()}
 else if(lb&&lb.parentNode){if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)}
 else if(e.key==='/'&&!typing){e.preventDefault();openSearch()}});
/* a link that points at a slide inside a closed list */
if(location.hash){var t=document.getElementById(location.hash.slice(1));if(t)setTimeout(function(){t.scrollIntoView()},60)}
})();
