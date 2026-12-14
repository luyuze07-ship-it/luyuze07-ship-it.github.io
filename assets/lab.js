(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const tr = (zh,en) => document.documentElement.lang==='en' ? en : zh;
  const choices = all('[data-choice]');
  const next = $('.next-experiment');
  function selectExperiment() {
    const id = new URLSearchParams(location.search).get('demo');
    const current = choices.find(a=>a.dataset.choice===id) || choices[0];
    for(const option of choices) {
      if(option===current) option.setAttribute('aria-current','true');
      else option.removeAttribute('aria-current');
    }
    for(const demo of all('[data-lab]')) demo.hidden = demo.dataset.lab!==current.dataset.choice;
    next.hidden = false;
    next.onclick = () => {
      const link = choices[(choices.indexOf(current)+1)%choices.length];
      link.click();
      link.focus({preventScroll:true});
      $('.lab-options').scrollIntoView({block:'nearest'});
    };
  }
  for(const option of choices) option.onclick = event => {
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(option.hasAttribute('aria-current')) return;
    history.pushState(null, '', option.href);
    selectExperiment();
  };
  addEventListener('popstate',selectExperiment);
  selectExperiment();

  // 以 AB 中点为原点，每个单位占 32 个 SVG 坐标。
  const svg = $('#triangle');
  const height = $('#height');
  function renderTriangle(){
    const h = Number(height.value), y = 158 - h*32;
    $('#value-h').value = h.toFixed(1);
    $('#polygon').setAttribute('d',`M114 158L210 ${y}L306 158Z`);
    $('#right-angle').setAttribute('d',Math.abs(h)<.5?'':`M210 ${h>0?146:170}h12V158`);
    $('#moving-point').setAttribute('transform', `translate(210 ${y})`);
    $('#distance').textContent = Math.hypot(3,h).toFixed(2);
    $('#area').textContent = (3*Math.abs(h)).toFixed(1);
    $('#position').textContent = h===0 ? tr('三点共线，无法构成三角形。','The points are collinear. No triangle here.')
      : (h>0?tr('P 在 AB 上方。','P is above AB.'):tr('P 在 AB 下方。','P is below AB.'));
  }
  function movePoint(event){
    const pt = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    height.value = (158-pt.y)/32;
    renderTriangle();
  }
  svg.onpointerdown = event => {
    if(!event.isPrimary || event.button!==0) return;
    svg.setPointerCapture(event.pointerId);
    movePoint(event);
  };
  svg.onpointermove = event => {
    if(svg.hasPointerCapture(event.pointerId)) movePoint(event);
  };
  all('[data-height]').forEach(b=>b.onclick = () => {height.value=b.dataset.height;renderTriangle();});
  height.oninput = renderTriangle;

  // 遍历顺序与笔记里的 Java 方法一致，先记录，再递归展开八个邻居。
  const cells = all('[data-cell]');
  const flagged = $('#flag');
  let start=6, step=1, order=[];
  function visit(row,col) {
    if(row<0 || col<0 || row>=3 || col>=3) return;
    const id = row*3+col;
    if(order.includes(id) || cells[id].disabled) return;
    order.push(id);
    if(cells[id].firstElementChild.textContent!=='0') return;
    for(let r=row-1;r<=row+1;r++) for(let c=col-1;c<=col+1;c++) visit(r,c);
  }
  function trace(){
    const here = order[step-1];
    cells.forEach((cell,id)=>{
      const n = order.indexOf(id)+1;
      const shown = n>0 && n<=step;
      cell.classList.toggle('visited',shown);
      cell.classList.toggle('current',id===here);
      cell.lastElementChild.textContent = shown ? n : '';
      const point = `(${Math.floor(id/3)}, ${id%3})`;
      const label = cell.disabled ? tr('跳过','Skipped') : cell.firstElementChild.textContent;
      cell.setAttribute('aria-label',point+' '+label+(shown ? tr('，访问顺序 ',' · visit ')+n : ''));
    });
    $('#step-back').disabled=step===1;
    $('#step-next').disabled=$('#step-all').disabled=step===order.length;
    const point = `(${Math.floor(here/3)}, ${here%3})`;
    $('#progress').textContent = tr(`已访问 ${step} / ${order.length} 格 · 当前 ${point}`,`Visited ${step} / ${order.length} · Now ${point}`);
  }
  function resetTrace(id) {
    start=id;step=1;order=[];
    cells[4].disabled=flagged.checked;
    cells[4].firstElementChild.textContent=flagged.checked?'×':'1';
    visit(Math.floor(start/3),start%3);
    trace();
  }
  cells.forEach((cell,i)=>cell.onclick=()=>resetTrace(i));
  flagged.onchange=()=>resetTrace(start===4&&flagged.checked?6:start);
  $('#step-next').onclick=()=>{ step++;trace(); };
  $('#step-back').onclick=()=>{ step--;trace(); };
  $('#step-all').onclick=()=>{ step=order.length;trace(); };
  $('#step-reset').onclick=()=>{ flagged.checked=false;resetTrace(6); };
  resetTrace(6);

  let corrected=false;
  function renderCheck() {
    $('#equation').textContent=corrected?'−(x − 2) = 3':'−x − 2 = 3';
    $('#compare').textContent=corrected ? tr('还原识别结果','Restore OCR text') : tr('补回括号，再检查','Restore parentheses');
    $('#ocr-result').textContent=corrected ?
      tr('去括号后是 −x + 2，学生写对了。','The expansion is −x + 2. The student was right.') :
      tr('系统认为第二行把 −2 写成了 +2。','The grader flags a change from −2 to +2 in line two.');
  }
  $('#compare').onclick=()=>{corrected=!corrected;renderCheck();};
  function refresh(){renderTriangle();trace();renderCheck();}
  addEventListener('settings',refresh);
  refresh();
})();
