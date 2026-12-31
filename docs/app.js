const $ = selector => document.querySelector(selector);
const skills = window.SAMPLE;
const groups = {
  numbers:['nk-clean-list','nk-model','nk-design','nk-explorer'],
  checks:['nk-regression-baseline'],
  guards:['nk-git-guardrail-hook'],
  writing:['nk-deck','nk-x-post-desk']
};
const labels={numbers:'Numbers',checks:'Checks',guards:'Repository',writing:'Writing'};
let group='all';
const normalize=value=>value.toLowerCase().replace(/[-_’']/g,' ').replace(/\b(?:csv|excel|xlsx|workbooks?)\b/g,'spreadsheet').replace(/\bcontacts\b/g,'contact').replace(/\s+/g,' ').trim();
function installCommand(skill){return $('#assistant').value==='claude'?`/plugin install ${skill.name}@nickkk-skills`:`codex plugin add ${skill.name}@nickkk-skills`;}
function render(){
  const route=$('#assistant').value;
  const terms=normalize($('#search').value).split(' ').filter(Boolean);
  $('#marketplace-command').textContent=route==='claude'?'/plugin marketplace add NickkkLian/nickkk-skills':'codex plugin marketplace add NickkkLian/nickkk-skills';
  $('#install-note').textContent=route==='claude'?'Run in Claude Code, then start a new session.':'Run in your terminal, then start a new Codex session.';
  const visible=skills.filter(skill=>(group==='all'||groups[group].includes(skill.name))&&terms.every(term=>normalize(`${skill.name} ${skill.description} ${skill.keywords}`).includes(term)));
  $('#result-count').textContent=`${visible.length} ${visible.length===1?'skill':'skills'}`;
  $('#no-results').hidden=visible.length!==0;
  $('#catalogue').replaceChildren();
  $('#catalogue').classList.toggle('single-result',visible.length===1);
  for(const skill of visible){
    const category=Object.keys(groups).find(name=>groups[name].includes(skill.name));
    const supported=route==='claude'||skill.name!=='nk-git-guardrail-hook';
    const article=document.createElement('article');
    article.className='skill';article.id=skill.name;
    article.innerHTML=`<div class="skill-main"><div class="skill-heading"><div class="skill-icon">${window.SKILL_ICONS[skill.name]}</div><div><h2><a href="${skill.source}">${skill.name}</a></h2><span class="skill-category">${labels[category]}</span></div></div><p class="skill-purpose"></p>${supported?'<div class="skill-command"><code></code><button class="icon-button" aria-label="Copy install command"></button></div>':'<p class="compatibility-warning">This hook requires Claude Code. Choose Claude Code for its install command.</p>'}<p class="command-status"></p><div class="skill-links"><a href="${skill.source}">Documentation</a></div></div><details class="skill-evidence"><summary>Output and recorded demo</summary></details>`;
    article.querySelector('.skill-purpose').textContent=skill.description;
    const status=article.querySelector('.command-status');
    status.append(document.createTextNode(route==='codex'?skill.codex:'Claude Code: recorded checks. '));
    const notes=document.createElement('a'); notes.href=`${skill.source}#compatibility`; notes.textContent='Test notes'; status.append(' ',notes);
    if(supported){
      article.querySelector('code').textContent=installCommand(skill);
      const button=article.querySelector('.skill-command button');
      button.innerHTML=ui.icons.copy;
      if(skill===skills[0]){button.dataset.mainAction='';button.dataset.actionName='Copy nk-clean-list install command';}
      button.addEventListener('click',()=>copy(installCommand(skill),button));
    }
    const details = article.querySelector('.skill-evidence');
    const clone = document.createElement('details');
    clone.className = 'clone-command';
    const cloneSummary = document.createElement('summary');
    cloneSummary.textContent = 'Or install by cloning';
    const cloneCode = document.createElement('code');
    const destination = route === 'claude' ? '~/.claude/skills/' : '~/.agents/skills/';
    cloneCode.textContent = `git clone ${skill.source}${route === 'codex' ? '.git' : ''} ${destination}${skill.name}`;
    if (supported) {
      const cloneCopy = document.createElement('button');
      cloneCopy.type = 'button';
      cloneCopy.textContent = 'Copy clone command';
      cloneCopy.addEventListener('click', () => copy(cloneCode.textContent, cloneCopy));
      clone.append(cloneSummary, cloneCode, cloneCopy);
      article.querySelector('.command-status').after(clone);
    }
    const preview = document.createElement('img');
    preview.className = 'skill-demo';
    preview.loading = 'lazy';
    preview.src = `assets/demos/${skill.name}-poster.png`;
    preview.alt = `${skill.name} recorded demonstration using synthetic data`;
    const actions = document.createElement('div');
    actions.className = 'demo-actions';
    const play = document.createElement('button');
    play.type = 'button';
    play.textContent = 'Play demo';
    let playing = false;
    play.addEventListener('click', () => {
      if (ui.reduced()) {
        $('#announcement').textContent = 'Reduced motion is enabled. Open the recording link to view it.';
        $('#announcement').hidden = false;
        return;
      }
      playing = !playing;
      preview.src = `assets/demos/${skill.name}${playing ? '.gif' : '-poster.png'}`;
      play.textContent = playing ? 'Stop demo' : 'Play demo';
    });
    const original = document.createElement('a');
    original.href = `assets/demos/${skill.name}.gif`;
    original.textContent = 'Open recording';
    actions.append(play, original);
    details.append(preview, actions);
    $('#catalogue').append(article);
  }
  ui.fade($('#catalogue'));
  document.querySelectorAll('[data-assistant]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.assistant===route)));
  document.querySelectorAll('[data-group]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.group===group)));
  const featuring=group==='all'&&!$('#search').value.trim();
  $('.featured').hidden=!featuring;
  $('#featured-code').textContent=installCommand(skills[0]);
  $('#featured-copy').toggleAttribute('data-main-action',featuring);
  $('#featured-copy').dataset.actionName='Copy nk-clean-list install command';
  if(featuring)$('#catalogue [data-main-action]')?.removeAttribute('data-main-action');
}
let announcementTimer;
async function copy(command,button){
  try{
    await navigator.clipboard.writeText(command);
    button.innerHTML=ui.icons.check;
    button.setAttribute('aria-label','Copied');
    ui.animate(button,[{transform:'scale(.9)',opacity:.5},{transform:'scale(1)',opacity:1}],180);
    $('#announcement').textContent='Command copied';
  }catch{
    const code=button.parentElement.querySelector('code');
    const range=document.createRange();range.selectNodeContents(code);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    $('#announcement').textContent='Command selected. Copy the selected text.';
  }
  $('#announcement').hidden=false;
  clearTimeout(announcementTimer);
  announcementTimer=setTimeout(()=>{$('#announcement').hidden=true;},3000);
}
$('#copy-marketplace').innerHTML=ui.icons.copy;
$('#copy-marketplace').addEventListener('click',()=>copy($('#marketplace-command').textContent,$('#copy-marketplace')));
$('#assistant').addEventListener('change',render);
$('#search').addEventListener('input',render);
document.querySelectorAll('[data-assistant]').forEach(button=>button.addEventListener('click',()=>{
  $('#assistant').value=button.dataset.assistant;
  $('#assistant').dispatchEvent(new Event('change'));
}));
document.querySelectorAll('[data-group]').forEach(button=>button.addEventListener('click',()=>{group=button.dataset.group;render();}));
document.addEventListener('keydown',event=>{if((event.metaKey||event.ctrlKey)&&event.key==='k'){event.preventDefault();$('#search').focus();}});
const counts=window.FEATURED_EVIDENCE.counts, percent=(counts.clean/counts.in*100).toFixed(1);
$('#featured-cards').innerHTML=`<article class="featured-card"><div><h3>nk-clean-list</h3><p>Three contact exports, one clean list</p><p>${counts.in} rows in · ${counts.merged} merged<br>${counts.uncertain_pairs} look-alike pairs left for you to check<br>Recorded synthetic example</p></div><figure class="specimen"><strong>${counts.clean}</strong><div class="specimen-share" role="img" aria-label="${counts.clean} clean contacts from ${counts.in} rows"><span style="width:${percent}%"></span></div><small>clean contacts from ${counts.in} rows</small></figure><div class="featured-install"><p>Install the skill behind this result</p><div class="skill-command"><code id="featured-code"></code><button id="featured-copy" class="icon-button" aria-label="Copy nk-clean-list install command"></button></div></div><details class="featured-evidence"><summary>See the report and run evidence</summary><p>Input: <a href="https://github.com/NickkkLian/nickkk-skills/tree/main/plugins/nk-clean-list/skills/nk-clean-list/references/example">three fictional CSV files</a>. The <a href="https://github.com/NickkkLian/nickkk-skills/blob/main/plugins/nk-clean-list/skills/nk-clean-list/scripts/clean_list.py">script</a> accounted for every row: ${counts.in} in = ${counts.clean} clean + ${counts.merged} merged + ${counts.empty} empty + ${counts.not_contact} not a contact. See the <a href="assets/featured/evidence.json">run record</a> and <a href="assets/featured/report.html">full report</a>.</p><a href="assets/featured/recorded-report.png"><img src="assets/featured/recorded-report.png" alt="Open the recorded nk-clean-list report image"></a></details></article>`;
$('#featured-copy').innerHTML=ui.icons.copy;
$('#featured-copy').addEventListener('click',()=>copy(installCommand(skills[0]),$('#featured-copy')));
render();
document.documentElement.dataset.ready='true';
