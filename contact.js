'use strict';
const byId = id => document.getElementById(id);
const statusLine = byId('copy-state');
const subject = byId('subject');
const body = byId('body');
const valueOf = field => field === subject
  ? field.value.trim().replace(/[\r\n]+/g, ' ')
  : field.value.trim();

let revision = 0;
function resetNotice() {
  revision++;
  statusLine.textContent = '';
  byId('name-state').textContent = '';
  if (byId('stage-url')) byId('stage-url').hidden = true;
}
async function copyField(field, label) {
  resetNotice();
  const atClick = revision;
  const text = valueOf(field);
  if (!text) {
    statusLine.textContent = label + '为空，请先填写。';
    field.focus();
    return;
  }
  const reminder = /[［］]/.test(text) ? '发信前请替换方括号中的内容。' : '';
  try {
    await navigator.clipboard.writeText(text);
    if (revision === atClick) statusLine.textContent = '已复制' + label + '。' + reminder;
  } catch {
    if (revision !== atClick) return;
    statusLine.textContent = '请手动复制' + label + '。' + reminder;
    field.focus();
    field.select();
  }
}
function refresh(field) {
  field.nextElementSibling.textContent = valueOf(field);
  if (field.clientWidth) {
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 'px';
  }
}
for (const field of [subject, body]) {
  refresh(field);
  field.addEventListener('input', () => { resetNotice(); refresh(field); });
}
document.querySelector('.mail').classList.add('enhanced');
for (const event of ['pageshow', 'resize', 'beforeprint']) {
  window.addEventListener(event, () => { refresh(subject); refresh(body); });
}
subject.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
});
byId('copy-subject').onclick = () => copyField(subject, '主题');
byId('copy-body').onclick = () => copyField(body, '正文');
byId('copy-name').onclick = async () => {
  const state = byId('name-state');
  resetNotice();
  const atClick = revision;
  try {
    await navigator.clipboard.writeText('ScholarReach');
    if (revision === atClick) state.textContent = '已复制小程序名，去微信搜一搜粘贴即可。';
  } catch {
    if (revision === atClick) state.textContent = '请手动复制：ScholarReach';
  }
};
byId('actions').hidden = byId('copy-name').hidden = false;

// Keep edits in this page only. Links carry one public template name.
if (byId('stages')) {
  const checks = [...document.querySelectorAll('label input[type=checkbox]')];
  const templates = new Map([
    ['recommend', {
      subject: subject.defaultValue,
      body: body.defaultValue,
      tip: '还没确定推免资格时，写清目前的申请计划即可。'
    }],
    ['exam', {
      subject: '［入学年份］硕士复试咨询 · ［具体方向］ · ［姓名］',
      body: `［姓氏］老师您好！

我是［学校］［专业］的［姓名］，报考了［院系与专业］，正在准备复试。在［课程项目或毕设］中，我负责［具体工作］，遇到［一个实际问题］。

读到您在《［文章标题］》中用［方法］处理［问题］，我想试着［自己的下一步］。想请教您，［一个与这项工作有关、公开资料中未解答的问题］？

感谢您的时间，祝好！

［姓名］
［学校与专业］`,
      tip: '先看学院是否允许复试前联系导师。未确认入围时，不要写成已进入复试。'
    }],
    ['phd', {
      subject: '［入学年份］博士申请 · ［研究问题］ · ［姓名］',
      body: `［姓氏］老师您好！

我是［学校与专业］的［姓名］，计划申请［入学年份］的博士项目。我想研究［一个具体问题］。此前在［研究项目］中，我用［方法］观察到［现象］，但还无法解释［局限］。

您在《［文章标题］》中比较了［两种条件］。我想用［可行的实验或数据］检验［假设］。想请教您，［这一设想与组内研究衔接的一个具体问题］？

感谢您阅读，祝好！

［姓名］
［学校与专业］`,
      tip: '区分已经观察到的结果和计划验证的假设。若项目要求走统一申请系统，请按说明提交。'
    }]
  ]);
  let active;
  const drafts = new Map();
  function choose(stage) {
    if (!templates.has(stage) || stage === active) return;
    if (active) drafts.set(active, {
      subject: subject.value, body: body.value, checked: checks.map(el => el.checked)
    });
    active = stage;
    const caption = { exam: '复试', recommend: '推免', phd: '博士申请' }[stage];
    document.querySelector('h1').textContent = caption + '｜第一封联系邮件';
    resetNotice();
    const draft = drafts.get(stage) || templates.get(stage);
    subject.value = draft.subject;
    body.value = draft.body;
    checks.forEach((el, i) => { el.checked = draft.checked?.[i] || false; });
    for (const button of byId('stages').children) {
      button.setAttribute('aria-pressed', String(button.dataset.stage === stage));
    }
    byId('stage-tip').textContent = templates.get(stage).tip;
    refresh(subject);
    refresh(body);
  }
  for (const button of byId('stages').children) button.onclick = () => {
    choose(button.dataset.stage);
    try { history.replaceState(null, '', '#' + active); } catch { /* Offline file. */ }
  };
  byId('stages').hidden = false;
  byId('share-stage').hidden = false;
  function followLink() {
    const route = /^#(exam|recommend|phd)(?:\/(draft|find))?$/.exec(location.hash);
    if (route) choose(route[1]);
    else if (!active) choose('recommend');
    if (route?.[2]) byId(route[2]).scrollIntoView();
  }
  followLink();
  window.addEventListener('hashchange', followLink);
  for (const link of document.querySelectorAll('a[href="#draft"],a[href="#find"]')) {
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const target = '#' + active + '/' + link.hash.slice(1);
      if (location.hash === target) followLink();
      else location.hash = target;
    });
  }
  byId('share-stage').onclick = async () => {
    resetNotice();
    const atClick = revision;
    const url = document.querySelector('link[rel=canonical]').href + '#' + active;
    try {
      await navigator.clipboard.writeText(url);
      if (revision === atClick) statusLine.textContent = '已复制本阶段空白模板链接，不含你的草稿。';
    } catch {
      if (revision !== atClick) return;
      const link = byId('stage-url');
      link.value = url;
      link.hidden = false;
      link.focus();
      link.select();
      statusLine.textContent = '请手动复制空白模板链接，不含你的草稿。';
    }
  };
}
