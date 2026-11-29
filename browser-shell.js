(() => {
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const tabsEl=$('.browser-tabs'), addButton=$('#newTabButton'), address=$('#fakeAddress');
  const initialFrame=$('#pageFrame');
  const routeMap={'store.html':'https://shop.freedeath.jp/','product.html':'https://shop.freedeath.jp/dp/B0KIZUNA01','email-check.html':'https://shop.freedeath.jp/ap/signin','account-choice.html':'https://shop.freedeath.jp/ap/register','register-demo.html':'https://shop.freedeath.jp/ap/register','verify-code.html':'https://shop.freedeath.jp/ap/verify','checkout-demo.html':'https://shop.freedeath.jp/checkout','newtab.html':''};
  const status=document.createElement('div'); status.className='fd-engine-status'; status.setAttribute('role','status'); status.innerHTML='<span class="fd-status-dot"></span><span class="fd-status-text">準備完了</span><span class="fd-status-progress"></span>'; document.body.append(status);
  const statusText=$('.fd-status-text',status), progress=$('.fd-status-progress',status);
  let nextId=2, active=null, tabList=[];
  function setStatus(state,msg){status.dataset.state=state;statusText.textContent=msg;progress.style.transform=state==='loading'?'scaleX(1)':'scaleX(0)';}
  function canonical(url){try{const u=new URL(url,location.href);return ['http:','https:'].includes(u.protocol)?u.href:null;}catch(_){return null;}}
  function youtubeTarget(url){const u=new URL(url);let id='';if(u.hostname==='youtu.be')id=u.pathname.split('/').filter(Boolean)[0]||'';else if(u.pathname==='/watch')id=u.searchParams.get('v')||'';else if(u.pathname.startsWith('/shorts/'))id=u.pathname.split('/')[2]||'';if(!/^[A-Za-z0-9_-]{11}$/.test(id))return 'youtube-player.html?original='+encodeURIComponent(u.href);return 'youtube-player.html?embed='+encodeURIComponent('https://www.youtube-nocookie.com/embed/'+id)+'&original='+encodeURIComponent(u.href);}
  function displayTarget(url){const u=new URL(url);if(u.hostname==='youtube.com'||u.hostname.endsWith('.youtube.com')||u.hostname==='youtu.be')return youtubeTarget(u);return u.href;}
  function makeTab(url='newtab.html', existingEl=null, frame=null){const id=nextId++,el=existingEl||document.createElement('div');if(!existingEl){el.className='browser-tab';el.innerHTML='<span class="tab-favicon">FD</span><span class="tab-title">新しいタブ</span><button class="tab-close" type="button" aria-label="タブを閉じる">×</button>';tabsEl.insertBefore(el,addButton);}frame=frame||document.createElement('iframe');frame.className='page-frame extra-page-frame';frame.title='FREE DEATH Browser tab';frame.style.display='none';if(!frame.isConnected)document.body.append(frame);const tab={id,el,frame,url,history:[url],index:0,loadingTimer:null};tabList.push(tab);el.addEventListener('click',e=>{if(e.target.closest('.tab-close'))closeTab(tab);else activate(tab);});frame.addEventListener('load',()=>onLoad(tab));return tab;}
  function pathOf(url){try{return new URL(url,location.href).pathname.split('/').pop()||'store.html';}catch(_){return url;}}
  function titleOf(tab){try{return tab.frame.contentDocument.title||'ページ';}catch(_){return '外部サイト';}}
  function sync(){if(!active)return;const path=pathOf(active.url);address.value=/^https?:/.test(active.url)?active.url:(routeMap[path]!==undefined?routeMap[path]:location.origin+'/'+active.url);$('.tab-title',active.el).textContent=titleOf(active);$('.tab-favicon',active.el).textContent=path==='newtab.html'?'G':'FD';$('#browserBack').disabled=active.index<=0;$('#browserForward').disabled=active.index>=active.history.length-1;}
  function activate(tab){active=tab;tabList.forEach(t=>{t.el.classList.toggle('active',t===tab);t.frame.style.display=t===tab?'block':'none';});sync();setStatus('ready','表示中');}
  function onLoad(tab){clearTimeout(tab.loadingTimer);try{tab.frame.contentWindow.addEventListener('keydown',keydown);tab.frame.contentWindow.addEventListener('keyup',keyup);}catch(_){}if(tab!==active)return;sync();setStatus('ready','読み込み完了');}
  function navigate(tab,url,push=true){const valid=canonical(url);if(!valid){setStatus('error','URLを確認してください');return;}const target=displayTarget(valid);if(push){tab.history=tab.history.slice(0,tab.index+1);tab.history.push(valid);tab.index++;}tab.url=target;tab.frame.src=target;setStatus('loading','読み込み中');clearTimeout(tab.loadingTimer);tab.loadingTimer=setTimeout(()=>{if(tab===active)setStatus('warning','読み込みに時間がかかっています');},12000);sync();}
  function goHistory(delta){if(!active)return;const next=active.index+delta;if(next<0||next>=active.history.length)return;active.index=next;navigate(active,active.history[next],false);}
  function closeTab(tab){if(tabList.length===1){tab.history=['store.html'];tab.index=0;tab.url='store.html';tab.frame.src='store.html';return;}const i=tabList.indexOf(tab),was=active===tab;clearTimeout(tab.loadingTimer);tab.frame.remove();tab.el.remove();tabList.splice(i,1);if(was)activate(tabList[Math.max(0,i-1)]);}
  const first=makeTab('store.html',$('.browser-tab'),initialFrame);first.history=['store.html'];activate(first);
  addButton.addEventListener('click',()=>activate(makeTab('newtab.html')));
  $('#browserBack').addEventListener('click',()=>goHistory(-1));$('#browserForward').addEventListener('click',()=>goHistory(1));
  $('#browserReload').addEventListener('click',()=>{if(active){setStatus('loading','再読み込み中');active.frame.src=active.url;}});
  $('#browserHome').addEventListener('click',()=>navigate(active,'store.html'));
  address.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();let v=address.value.trim();if(!v)return;if(!/^[a-z]+:\/\//i.test(v)&&v.includes('.')&&!v.includes(' '))v='https://'+v;else if(!/^[a-z]+:\/\//i.test(v))v='https://www.google.com/search?q='+encodeURIComponent(v);navigate(active,v);address.blur();});
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='fd:navigate')return;const tab=tabList.find(t=>t.frame.contentWindow===e.source);if(tab)navigate(tab,e.data.url);});
  const keys=new Set(['a','s','d']);let pressed=new Set(),busy=false;
  async function fullscreen(){if(busy)return;busy=true;try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){}busy=false;}
  function keydown(e){const k=e.key.toLowerCase();if(e.ctrlKey&&k==='l'){e.preventDefault();address.focus();address.select();return;}if(e.ctrlKey&&k==='r'){e.preventDefault();$('#browserReload').click();return;}if(e.ctrlKey&&k==='t'){e.preventDefault();activate(makeTab());return;}if(e.ctrlKey&&k==='w'){e.preventDefault();if(active)closeTab(active);return;}if(!keys.has(k)||e.repeat)return;const t=e.target;if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName)))return;pressed.add(k);if(pressed.size===3){e.preventDefault();fullscreen();}}
  function keyup(e){pressed.delete(e.key.toLowerCase());}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',()=>pressed.clear());
  document.addEventListener('fullscreenchange',()=>setStatus('ready',document.fullscreenElement?'全画面表示':'表示中'));
  setStatus('ready','エンジン準備完了');
})();