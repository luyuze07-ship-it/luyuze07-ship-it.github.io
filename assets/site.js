(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const remember = (key, value) => {
    try { localStorage.setItem('yuze-' + key, value); } catch {}
  };
  let english = false;
  try { english = localStorage.getItem('yuze-language') === 'en'; } catch {}
  const langParam = new URLSearchParams(location.search).get('lang');
  if (langParam==='en' || langParam==='zh') {
    english=langParam==='en';
    remember('language',langParam);
  }
  const t = (zh,en) => english ? en : zh;
  const translations = all('[data-en]').map(el=>[el, el.textContent]);
  const imageDescriptions = all('img[data-alt-en]').map(el=>[el,el.alt]);
  const ariaEnglish = {
    '主导航':'Main navigation','选择实验':'Choose experiment','站内搜索':'Site search',
    '搜索内容':'Search query','查看大图':'Image viewer','证书分类':'Filter certificates',
    '经历分类':'Filter timeline','定位到这段经历':'Link to this entry','按标签筛选':'Filter by tag',
    '阅读进度':'Reading progress'
  };
  const labels = all('[aria-label]').map(el=>[el,el.getAttribute('aria-label')]).filter(([,zh])=>ariaEnglish[zh]);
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
    for (const [el, zh] of imageDescriptions) el.alt=t(zh,el.dataset.altEn);
    for (const [el, zh] of labels) el.setAttribute('aria-label',t(zh,ariaEnglish[zh]));
    if ($('.prose[lang="en"]')) {
      for (const body of all('.prose[lang]')) {
        body.hidden=body.lang!==root.lang;
        for(const heading of body.querySelectorAll('h2[id],h2[data-part]')) {
          if (!heading.dataset.part) heading.dataset.part=heading.id;
          if(body.hidden) heading.removeAttribute('id');
          else heading.id=heading.dataset.part;
        }
      }
    }
    $('#language').textContent = t('EN','中');
    label($('#language'),t('Switch to English','切换中文'));
    label($('#theme'),dark ? t('切换浅色模式','Light mode') : t('切换深色模式','Dark mode'));
    label($('#find'),t('站内搜索','Search'));
    if ($('.play')) label($('.play'),t('播放演示视频','Play demo video'));
    label(menu, t('切换导航','Toggle navigation'));
    label($('[data-photo-step="-1"]'),t('上一张','Previous image'));
    label($('[data-photo-step="1"]'),t('下一张','Next image'));
    all('[data-close]').forEach(btn=>label(btn,t('关闭','Close')));
    query.placeholder = t('搜索经历、项目、实验和文章…','Search the site…');
    if ($('[data-view]')) {
      label($('[data-view="cards"]'),t('卡片视图','Card view'));
      label($('[data-view="rows"]'),t('列表视图','List view'));
    }
    if ($('.reverse')) orderLabel();
    if ($('.copy-email')) label($('.copy-email'),t('复制邮箱','Copy email'));
    if ($('#knot')) {
      label($('#knot'),t('拖动或用方向键旋转图形','Drag or use arrow keys to rotate'));
      label($('#prev'),t('上一个图形','Previous shape'));
      label($('#next'),t('下一个图形','Next shape'));
    }
    all('button.copy').forEach(el=>el.textContent=t('复制','Copy'));
    const download=$('.cv-download');
    if(download) download.href=t(download.dataset.zhUrl,download.dataset.enUrl);
    dispatchEvent(new Event('settings'));
  }
  $('#language').onclick = () => {
    english = !english;
    settings();
    remember('language',root.lang);
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang',t('zh','en'));
      history.replaceState(null,'',url);
    }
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
  const sections = {blog:['博客','Blog'],projects:['项目','Project'],experience:['经历','Journey'],honors:['荣誉','Honor'],lab:['实验','Lab'],about:['关于','About']};
  const normalize = text => text.normalize('NFKC').toLowerCase().replaceAll(' ', '');
  function renderResults() {
    if (!entries) return;
    const words = query.value.trim().split(/\s+/).filter(Boolean).map(normalize);
    const score = d => words.reduce((sum,w)=>sum+(d.head.includes(w)?4:d.keywords.includes(w)?2:0),0);
    const list = entries.filter(d => words.every(w => d.text.includes(w))).sort((a,b)=>score(b)-score(a));
    results.replaceChildren();
    if (!list.length) results.textContent = t('没有匹配的内容，换个关键词试试。','No results. Try another keyword.');
    for (const d of list) {
      const link = document.createElement('a');
      const category = document.createElement('small');
      category.textContent = t(...sections[d.section]);
      link.href = d.path;
      link.append(category,t(d.title,d.titleEn||d.title));
      link.onclick=()=>search.close();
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
        const response = await fetch(search.dataset.index || '/assets/search.json');
        if(!response.ok) throw new Error();
        entries = (await response.json()).map(d=>{
          const head=normalize([d.title,d.titleEn].join(' '));
          const keywords=normalize([...(d.tags||[]),...sections[d.section]].join(' '));
          return {...d,head,keywords,text:head+keywords+normalize(d.search || '')};
        });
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
  // 证书和项目截图共用查看器。只在本次筛选得到的图片间切换。
  const frame = $('.photo-frame');
  const large = new Image();
  let slides = [], current = 0;
  function displaySlide(offset){
    current=(current+offset+slides.length)%slides.length;
    const trigger=slides[current];
    const small=trigger.matches('img')?trigger:trigger.querySelector('img');
    const alt=trigger.dataset.photoTitle || trigger.closest('figure')?.querySelector('figcaption')?.textContent || small?.alt || '';
    large.alt=t(alt,trigger.dataset.photoEn || alt);
    large.src=trigger.dataset.proof || small.src;
    frame.classList.remove('enlarged');
    large.setAttribute('aria-pressed','false');
    frame.replaceChildren(large);
    $('#photo-caption').textContent=large.alt;
    $('#photo-counter').textContent=`${current+1} / ${slides.length}`;
    for (const b of all('[data-photo-step]')) b.hidden=slides.length<2;
  }
  function magnify(){
    large.setAttribute('aria-pressed',String(frame.classList.toggle('enlarged')));
    frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
    frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2;
  }
  large.tabIndex=0;
  large.setAttribute('role','button');
  large.onclick=magnify;
  large.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();magnify();}};
  for (const button of all('[data-photo-step]')) button.onclick=()=>displaySlide(Number(button.dataset.photoStep));
  photo.addEventListener('keydown',event=>{
    if(!frame.classList.contains('enlarged') && ['ArrowLeft','ArrowRight'].includes(event.key)){
      event.preventDefault();
      displaySlide(event.key==='ArrowLeft'?-1:1);
    }
  });
  const photos=all('a.zoom, a[data-proof], .prose img').filter(el=>!el.matches('img') || !el.closest('a'));
  for (const trigger of photos) {
    if (trigger.matches('img')) {
      trigger.tabIndex=0;
      trigger.setAttribute('role','button');
      trigger.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();trigger.click();}};
    }
    trigger.onclick = e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      e.preventDefault();
      slides=photos.filter(item=>!item.closest('[hidden]'));
      current=slides.indexOf(trigger);
      displaySlide(0);
      photo.showModal();
      photo.querySelector('[data-close]').focus({preventScroll:true});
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
  const events = $('.events');
  const initial = events ? [...events.children] : [];
  function orderLabel(){
    const newest = new URLSearchParams(location.search).get('order')==='new';
    $('.reverse').textContent = newest ? t('按时间正序 ↑','Oldest first ↑') : t('最新在前 ↓','Newest first ↓');
  }
  if(events) {
    const button = $('.reverse');
    button.hidden = false;
    button.onclick = () => {
      const url = new URL(location.href);
      url.hash='';
      if(url.searchParams.get('order')==='new') url.searchParams.delete('order');
      else url.searchParams.set('order','new');
      history.pushState(null,'',url);
      filter();
    };
  }
  function filter(){
    const tag = new URLSearchParams(location.search).get('tag');
    let selected = filters.some(button=>button.dataset.tag===tag) ? tag : '';
    const target = document.getElementById(location.hash.slice(1));
    if(target?.dataset.tags && !JSON.parse(target.dataset.tags).includes(selected)) selected='';
    if (events) {
      const reversed = new URLSearchParams(location.search).get('order')==='new';
      const ordered = reversed ? [...initial].reverse() : initial;
      if(events.firstElementChild!==ordered[0]) events.replaceChildren(...ordered);
      orderLabel();
    }
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tag===selected)));
    all('[data-tags]').forEach(card=>{
      card.hidden = !!selected && !JSON.parse(card.dataset.tags).includes(selected);
    });
  }
  filters.forEach(button=>button.onclick=()=>{
    const url = new URL(location.href);
    url.hash = '';
    if(button.dataset.tag) url.searchParams.set('tag',button.dataset.tag);
    else url.searchParams.delete('tag');
    history.pushState(null,'',url);
    filter();
  });
  if(filters.length){ filter(); addEventListener('popstate',filter); }

  const views = all('[data-view]');
  function view(mode){
    $('.cards')?.classList.toggle('rows',mode==='rows');
    for(const button of views) button.setAttribute('aria-pressed', String(button.dataset.view===mode));
  }
  if (views.length) {
    let mode;
    try {mode = localStorage.getItem('yuze-view');} catch {}
    view(mode==='rows'?'rows':'cards');
    for(const button of views) {
      button.hidden=false;
      button.onclick=()=>{view(button.dataset.view);remember('view',button.dataset.view);};
    }
  }
  const printButton=$('#print');
  if (printButton) {
    printButton.hidden=false;
    printButton.onclick=()=>window.print();
  }
  let noticeTimer;
  for (const button of all('.copy-email, .share')) {
    button.hidden=false;
    button.onclick=async()=>{
      const url = new URL(location.href);
      if (english) url.searchParams.set('lang','en');
      const value=button.dataset.email || url.href;
      try {
        await navigator.clipboard.writeText(value);
        const notice=$('#notice');
        notice.textContent=button.dataset.email ? t('邮箱已复制','Email copied') : t('链接已复制','Link copied');
        clearTimeout(noticeTimer);
        noticeTimer=setTimeout(()=>notice.textContent='',1800);
      } catch { window.prompt(t('请手动复制','Copy manually'),value); }
    };
  }
  const progress=$('.read-progress');
  if (progress) {
    function updateProgress() {
      const bottom=$('.reader article').getBoundingClientRect().bottom;
      progress.value=scrollY/Math.max(1,bottom+scrollY-innerHeight);
    }
    addEventListener('scroll',updateProgress,{passive:true});
    addEventListener('resize',updateProgress);
    addEventListener('settings',updateProgress);
    updateProgress();
  }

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
