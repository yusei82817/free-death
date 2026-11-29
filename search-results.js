document.getElementById('resultSearch').addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('resultQuery').value.trim();if(q){location.href='search-results.html?q='+encodeURIComponent(q);}});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || link.target === '_blank' || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
  let url;
  try { url = new URL(href, location.href); } catch (_) { return; }
  if (!['http:', 'https:'].includes(url.protocol)) return;
  event.preventDefault();
  parent.postMessage({type:'fd:navigate', url:url.href}, location.origin);
});const params=new URLSearchParams(location.search);const q=params.get('q')||'キズナアイ';document.getElementById('resultQuery').value=q;document.title=q+' - Google 検索';document.querySelector('.image-pack h2').textContent=q;