const durations=[26,79,38,26,16,56,33,53,11,21,23,36,26,82,15,16,26,29,57];
const byId=id=>document.getElementById(id);
const filmNames = new Map([
  [5, '二代轻骑'],
  [6, '寒锋加强版'],
  [3, '隐秋羽绒服'],
  [16, '隐秋羽绒服 · CG静电1'],
  [17, '寒锋加强版 · 拼图CG'],
  [18, '隐秋羽绒服 · CG科普']
]);
const featured = [5,17,6,3];
const creative=[18,16,10,0,1,4,15];
const qianchuan=[2,9,8,11];
const collections=[13];
const groups=[featured,creative,qianchuan,collections];
const viewer=byId('viewer'),video=viewer.querySelector('video'),queue=viewer.querySelector('.playlist');
function time(sec){return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
const spendRecord = byId('top-spend');
const spendVideo = byId('top-spend-video');
spendRecord.addEventListener('toggle', () => {
 if (!spendRecord.open) spendVideo.pause();
});
function openFilm(id){
 spendVideo.pause();
 byId("motion-preview").pause();
 const group=groups.find(items=>items.includes(id));
 byId('current').textContent=(group.indexOf(id)+1)+' / '+group.length;
 video.poster='media/'+id+'.jpg';
 video.src='media/'+id+'.mp4';
 if(!viewer.open)viewer.showModal();
 queue.replaceChildren();
 for(const index of group){
  const b=document.createElement('button');b.innerHTML='<img src="media/'+index+'.jpg" alt="">';b.setAttribute('aria-label','播放第 '+(group.indexOf(index)+1)+' 部，共 '+group.length+' 部');b.setAttribute('aria-current',String(index===id));b.onclick=()=>openFilm(index);queue.append(b);
 }
 video.play().catch(()=>{});
}
function tile(id,hero=false){
 const sec=durations[id],el=document.createElement('button');
 const title=filmNames.get(id) || (collections.includes(id)?'模板合集':'作品');
 el.className=hero?'cover':'tile';el.setAttribute('aria-label','播放'+title+'，时长 '+time(sec));
 const img='<img src="media/'+id+'.jpg" alt="" loading="'+(hero?'eager':'lazy')+'">';
 el.innerHTML=hero?img+'<span class="play">▶</span><span class="coverText"><em>'+time(sec)+'</em></span>':'<span class="thumb">'+img+'<span class="time">'+time(sec)+'</span></span>';
 el.onclick=()=>openFilm(id);return el
}
let selectedFilm=featured[0];
function selectFilm(id){
 selectedFilm=id;
 const poster=byId('feature-poster');
 poster.src='media/'+id+'.jpg';
 if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  poster.getAnimations().forEach(animation=>animation.cancel());
  poster.animate([{opacity:.55,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:260,easing:'ease-out'});
 }
 byId('feature-duration').textContent=time(durations[id]);
 byId('feature-display').setAttribute('aria-label','播放品牌宣传视频：'+filmNames.get(id));
 document.dispatchEvent(new Event('filmchange'));
 for(const button of byId('covers').children)button.setAttribute('aria-pressed',String(Number(button.dataset.id)===id));
}
for(const id of featured){
 const name=filmNames.get(id);
 const button=document.createElement('button');
 button.type='button';
 button.dataset.id=id;
 button.setAttribute('aria-label','选择品牌宣传视频：'+name+'，时长 '+time(durations[id]));
 button.innerHTML='<img src="media/'+id+'.jpg" alt="">';
 button.onclick=()=>selectFilm(id);
 byId('covers').append(button);
}
selectFilm(selectedFilm);
byId('feature-display').onclick=()=>openFilm(selectedFilm);

creative.forEach(id => {
 const film = tile(id);
 film.querySelector('img').src = 'media/creative-' + id + '-first.jpg';
 byId('creative-films').append(film);
});
const creativeRow = byId('creative-films');
const creativePrev = byId('creative-prev');
const creativeNext = byId('creative-next');
function updateCreativeControls() {
 const end = creativeRow.scrollWidth - creativeRow.clientWidth;
 creativePrev.disabled = creativeRow.scrollLeft <= 1;
 creativeNext.disabled = creativeRow.scrollLeft >= end - 1;
}
function moveCreative(direction) {
 const tiles = creativeRow.querySelectorAll('.tile');
 if (tiles.length < 2) return;
 const step = tiles[1].offsetLeft - tiles[0].offsetLeft;
 creativeRow.scrollBy({left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
creativePrev.addEventListener('click', () => moveCreative(-1));
creativeNext.addEventListener('click', () => moveCreative(1));
creativeRow.addEventListener('scroll', updateCreativeControls, {passive:true});
new ResizeObserver(updateCreativeControls).observe(creativeRow);
qianchuan.forEach(id=>byId('qianchuan-films').append(tile(id)));
collections.forEach(id=>byId('collections').append(tile(id)));
byId('playfirst').onclick=()=>openFilm(selectedFilm);
byId('close').onclick=()=>viewer.close();
viewer.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
viewer.onclick=e=>{if(e.target===viewer && (e.clientX<viewer.getBoundingClientRect().left||e.clientX>viewer.getBoundingClientRect().right||e.clientY<viewer.getBoundingClientRect().top||e.clientY>viewer.getBoundingClientRect().bottom))viewer.close()};



const theme=byId('theme');
function setTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light';
 theme.textContent=dark?'☾':'☼';
 theme.setAttribute('aria-pressed',String(dark));
 theme.setAttribute('aria-label',dark?'切换到浅色模式':'切换到深色模式');
}
let dark=false;
try{dark=localStorage.getItem('portfolio-theme')==='dark'}catch{}
setTheme(dark);
theme.onclick=()=>{
 const enabled=document.documentElement.dataset.theme!=='dark';
 setTheme(enabled);
 try{localStorage.setItem('portfolio-theme',enabled?'dark':'light')}catch{}
};

const navItems = [...document.querySelectorAll('.rail nav a')];
const views = [...document.querySelectorAll('main > .view')];
const legacyRoutes = {top:'home',selected:'works',creative:'works',qianchuan:'works',templates:'works'};

function chapterFor(fragment) {
 const route = legacyRoutes[fragment] || fragment;
 return views.find(view => view.id === route) || byId('home');
}

function showView(moveFocus = false, landAtEnd = false) {
 const fragment = location.hash.slice(1);
 const active = chapterFor(fragment);
 if (active.id !== 'works') spendVideo.pause();
 if (viewer.open) viewer.close();
 views.forEach(view => { view.hidden = view !== active; });
 navItems.forEach((link, index) => {
  if (link.hash === '#' + active.id) {
   link.setAttribute('aria-current','page');
   link.parentElement.style.setProperty('--nav-index',index);
  } else link.removeAttribute('aria-current');
 });
 if (moveFocus) active.focus({preventScroll:true});
 document.dispatchEvent(new Event('viewchange'));
 window.scrollTo({top:landAtEnd ? document.scrollingElement.scrollHeight : 0,behavior:'instant'});
 if (fragment === 'practice') byId('practice').scrollIntoView({behavior:'instant', block:'center'});
 if (legacyRoutes[fragment] === 'works') byId(fragment)?.scrollIntoView({behavior:'instant'});
}
let chapterTurn = null;
async function changeChapter(landAtEnd = false) {
 chapterTurn?.abort();
 chapterTurn = null;
 const root = document.documentElement;
 delete root.dataset.chapterTurn;
 const current = views.find(view => !view.hidden);
 const next = chapterFor(location.hash.slice(1));
 if (next === current || document.hidden) {
  showView(true, landAtEnd);
  return;
 }

 const direction = views.indexOf(next) > views.indexOf(current) ? 1 : -1;
 const controller = new AbortController();
 chapterTurn = controller;
 root.classList.add('chapter-navigated');
 root.dataset.chapterTurn = direction > 0 ? 'forward' : 'back';
 const commit = () => {
  if (!controller.signal.aborted) showView(true, landAtEnd);
 };

 try {
  if (document.startViewTransition) {
   const turn = document.startViewTransition(commit);
   controller.signal.addEventListener('abort', () => turn.skipTransition(), {once:true});
   turn.ready.catch(() => {}); // A newer navigation can skip the pending capture.
   await turn.finished;
  } else {
   const main = document.querySelector('main');
   const distance = matchMedia('(prefers-reduced-motion: reduce)').matches ? 4 : 28;
   const rest = {opacity:1, transform:'translateY(0)'};
   const offset = sign => ({opacity:0, transform:'translateY(' + sign * direction * distance + 'px)'});
   let animation = main.animate([rest, offset(-1)], {duration:150, easing:'ease-in'});
   controller.signal.addEventListener('abort', () => animation.cancel(), {once:true});
   await animation.finished;
   commit();
   animation = main.animate([offset(1), rest], {duration:240, easing:'ease-out'});
   await animation.finished;
  }
 } catch (error) {
  if (!controller.signal.aborted && current === views.find(view => !view.hidden)) commit();
 } finally {
  if (chapterTurn === controller) {
   chapterTurn = null;
   delete root.dataset.chapterTurn;
  }
 }
}

document.addEventListener('click', event => {
 if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
 const link = event.target.closest('a[href^="#"]');
 if (!link || !views.some(view => '#' + view.id === link.hash)) return;
 event.preventDefault();
 if (location.hash !== link.hash) history.pushState(null, '', link.hash);
 changeChapter();
});
window.addEventListener('hashchange', () => changeChapter());
showView();

// Scroll through the current chapter normally. Only hand off at its reading edge.
function atChapterEdge(direction) {
 const page = document.scrollingElement;
 return direction > 0
  ? page.scrollTop + page.clientHeight >= page.scrollHeight - 2
  : page.scrollTop <= 2;
}

function adjacentChapter(direction) {
 const current = views.findIndex(view => !view.hidden);
 return views[current + direction];
}

function turnChapter(direction) {
 const destination = adjacentChapter(direction);
 if (!destination) return;
 history.pushState(null, '', '#' + destination.id);
 changeChapter(direction < 0);
}

let lastWheelTime = -Infinity;
let lastDirection = 0;
let edgeTravel = 0;
let lastTurn = -Infinity;
window.addEventListener('wheel', event => {
 if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
     Math.abs(event.deltaX) >= Math.abs(event.deltaY) || document.querySelector('dialog[open]')) return;
 if (chapterTurn) {
  if (event.cancelable) event.preventDefault();
  return;
 }
 const direction = Math.sign(event.deltaY);
 const now = performance.now();
 const freshGesture = now - lastWheelTime > 150 || direction !== lastDirection;
 if (freshGesture) edgeTravel = 0;
 lastWheelTime = now;
 lastDirection = direction;
 if (!atChapterEdge(direction) || !adjacentChapter(direction)) {
  edgeTravel = 0;
  return;
 }
 if (event.cancelable) event.preventDefault();
 if (!freshGesture && now - lastTurn < 500) return;
 const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 18 :
              event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? innerHeight : 1;
 edgeTravel += Math.abs(event.deltaY) * unit;
 if (edgeTravel < 32) return;
 edgeTravel = 0;
 lastTurn = now;
 turnChapter(direction);
}, {passive:false});

let swipeStart = null;
window.addEventListener('touchstart', event => {
 swipeStart = null;
 if (event.touches.length !== 1 || chapterTurn || document.querySelector('dialog[open]')) return;
 const finger = event.touches[0];
 swipeStart = {x:finger.clientX, y:finger.clientY, top:atChapterEdge(-1), bottom:atChapterEdge(1)};
}, {passive:true});
window.addEventListener('touchcancel', () => {swipeStart = null}, {passive:true});
window.addEventListener('touchend', event => {
 if (!swipeStart) return;
 const start = swipeStart;
 swipeStart = null;
 const finger = event.changedTouches[0];
 const distance = start.y - finger.clientY;
 if (Math.abs(distance) < 48 || Math.abs(distance) <= Math.abs(start.x - finger.clientX)) return;
 const direction = Math.sign(distance);
 if ((direction > 0 ? start.bottom : start.top) && atChapterEdge(direction)) turnChapter(direction);
}, {passive:true});
