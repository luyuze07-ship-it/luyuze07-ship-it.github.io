(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const remember = (key, value) => {
    try { localStorage.setItem('yuze-' + key, value); } catch {}
  };
  let english = false;
  try { english = localStorage.getItem('yuze-language') === 'en'; } catch {}
  const t = (zh,en) => english ? en : zh;
  const translations = all('[data-en]').map(el=>[el, el.textContent]);
  const query = $('#query');
  const search = $('#search');
  const photo = $('#photo');
  const menu = $('#menu');
  const results = $('#results');
  function label(button,text){
    button.title = text;
    button.setAttribute('aria-label',text);
  }
  function settings() {
    const dark = root.classList.contains('dark');
    root.lang = english ? 'en' : 'zh-CN';
    for (const [el, zh] of translations) el.textContent = t(zh,el.dataset.en);
    $('#language').textContent = t('EN','中');
    label($('#language'),t('Switch to English','切换中文'));
    label($('#theme'),dark ? t('切换浅色模式','Light mode') : t('切换深色模式','Dark mode'));
    label($('#find'),t('站内搜索','Search'));
    if ($('.play')) label($('.play'),t('播放演示视频','Play demo video'));
    label(menu, t('切换导航','Toggle navigation'));
    all('[data-close]').forEach(btn=>label(btn,t('关闭','Close')));
    query.placeholder = t('搜索文章、项目和标签…','Search posts, projects and tags…');
    if ($('#knot')) {
      label($('#knot'),t('拖动或用方向键旋转图形','Drag or use arrow keys to rotate'));
      label($('#prev'),t('上一个图形','Previous shape'));
      label($('#next'),t('下一个图形','Next shape'));
    }
    all('.copy').forEach(el=>el.textContent=t('复制','Copy'));
    dispatchEvent(new Event('settings'));
  }
  $('#language').onclick = () => {
    english = !english;
    settings();
    remember('language',root.lang);
  };
  $('#theme').onclick = () => {
    root.classList.toggle('dark');
    settings();
    remember('theme',root.classList.contains('dark')?'dark':'light');
  };
  if(!/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = 'Ctrl K';
  function navigation(open){
    menu.setAttribute('aria-expanded',String(open));
    $('#nav').classList.toggle('visible',open);
  }
  menu.onclick = () => navigation(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e=>{if (!menu.contains(e.target)) navigation(false);});

  // 搜索索引只在第一次打开搜索时加载。
  let entries;
  function renderResults() {
    if (!entries) return;
    const words = query.value.trim().toLowerCase().split(/\s+/);
    const list = entries.filter(d => words.every(w => d.text.includes(w)));
    results.replaceChildren();
    if (!list.length) results.textContent = t('没有匹配的内容，换个关键词试试。','No results. Try another keyword.');
    for (const d of list) {
      const link = document.createElement('a');
      const category = document.createElement('small');
      category.textContent = d.section==='blog'?t('博客','Blog'):t('项目','Project');
      link.href = d.path;
      link.append(category,d.title);
      results.append(link);
    }
  }
  async function find(){
    if (photo.open || search.open) return;
    navigation(false);
    search.showModal();
    query.value = '';
    query.focus();
    if(!entries){
      results.textContent = t('正在加载…','Loading…');
      try {
        const response = await fetch('/assets/search.json');
        if(!response.ok) throw new Error();
        entries = (await response.json()).map(d=>({
          ...d,text:[d.title,...d.tags,d.summary,d.search].join(' ').toLowerCase()
        }));
      } catch {
        results.textContent = t('搜索暂时不可用，请关闭后重试。','Search failed. Close and try again.');
        return;
      }
    }
    renderResults();
  }
  query.oninput = renderResults;
  query.onkeydown = event=>{
    if (event.isComposing) return;
    if (event.key==='Enter') results.querySelector('a')?.click();
    if (event.key==='ArrowDown') results.querySelector('a')?.focus();
  };
  results.onkeydown = event=>{
    if (event.key==='ArrowDown') event.target.nextElementSibling?.focus();
    if (event.key==='ArrowUp') (event.target.previousElementSibling || query).focus();
  };
  $('#find').onclick = find;
  document.addEventListener('keydown',e=>{
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='k'){
      e.preventDefault();
      find();
    }
    if (e.key==='Escape') navigation(false);
  });
  for(const dialog of [photo,search]){
    dialog.querySelector('[data-close]').onclick = ()=>dialog.close();
    dialog.onclick = event=>{
      if(event.target !== dialog) return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
    };
  }
  for (const img of all('.zoom img, .prose img')) {
    const trigger = img.parentElement.matches('a') ? img.parentElement : img;
    if (trigger !== img && !trigger.matches('.zoom')) continue;
    if (trigger===img) {
      img.tabIndex=0;
      img.setAttribute('role','button');
      img.onkeydown=e=>{if(e.key==='Enter')img.click();};
    }
    trigger.onclick = e=>{
      e.preventDefault();
      const large = photo.querySelector('img') || new Image();
      photo.append(large);
      large.src = img.src;
      large.alt = img.alt;
      photo.showModal();
    };
  }

  const video = $('.movie video');
  if (video) {
    const play = $('.play');
    const chapters = $('.chapters');
    const fallback = $('.video-fallback');
    // 封面可整幅点击，开始播放后交给浏览器原生控件。
    if (video.poster) {
      video.controls = false;
      play.hidden = false;
    }
    if (chapters) chapters.hidden = false;
    function start(at) {
      video.controls = true;
      play.hidden = true;
      if (at !== undefined) video.currentTime = at;
      video.play().catch(error => {
        if (error.name !== 'AbortError') fallback.hidden = false;
      });
    }
    play.onclick = () => {
      start();
      video.focus({preventScroll:true});
    };
    video.onplay = () => { video.controls = true; play.hidden = true; fallback.hidden = true; };
    video.onerror = () => {
      play.hidden = true;
      if (chapters) chapters.hidden = true;
      fallback.hidden = false;
    };
    all('[data-seek]').forEach(button => {
      button.onclick = () => start(Number(button.dataset.seek));
    });
  }

  const filters = all('[data-tag]');
  function filter(){
    const tag = new URLSearchParams(location.search).get('tag');
    const selected = filters.some(button=>button.dataset.tag===tag) ? tag : '';
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tag===selected)));
    all('[data-tags]').forEach(card=>{
      card.hidden = !!selected && !JSON.parse(card.dataset.tags).includes(selected);
    });
  }
  filters.forEach(button=>button.onclick=()=>{
    const url = new URL(location.href);
    if(button.dataset.tag) url.searchParams.set('tag',button.dataset.tag);
    else url.searchParams.delete('tag');
    history.pushState(null,'',url);
    filter();
  });
  if(filters.length){ filter(); addEventListener('popstate',filter); }

  for (const pre of all('.prose pre')) {
    const copy = document.createElement('button');
    copy.className = 'copy';
    copy.onclick = async ()=>{
      try {
        await navigator.clipboard.writeText(pre.querySelector('code').textContent);
        copy.textContent=t('已复制','Copied');
      } catch { copy.textContent=t('请手动复制','Copy manually'); }
      setTimeout(()=>copy.textContent=t('复制','Copy'),1800);
    };
    pre.prepend(copy);
  }
  settings();
})();
