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
  const initial = document.querySelector('main').dataset.initial || 'recommend';
  const templates = new Map([
    ['exam', {
      path: "kaoyan.html",
      caption: "复试",
      title: "考研复试怎么联系导师？没发过论文的邮件模板与示例",
      desc: "准备考研复试，先查学院联系规定，再用毕设或课程设计讲清自己做过什么。可编辑硕士复试邮件主题和正文，附收件地址与发信检查清单。",
      lead: "还没确定能否进复试？先看学院是否允许联系。没发过论文，也可以写毕设里的一次发现。",
      topic: "把毕设里的问题写具体",
      before: "我对智能交通很感兴趣，学习能力强，期待加入您的团队。",
      after: "我做路口车流统计时，发现晚高峰被公交车挡住的小车经常漏计。读到您用不同机位跟踪同一辆车，我想请教，组里也研究只有一个固定机位时怎么减少漏计吗？",
      subject: "［入学年份］硕士复试咨询 · ［具体方向］ · ［姓名］",
      body: "［姓氏］老师您好！\n\n我是［学校］［专业］的［姓名］，报考了［院系与专业］，正在准备复试。在［课程项目或毕设］中，我负责［具体工作］，遇到［一个实际问题］。\n\n读到您在《［文章标题］》中用［方法］处理［问题］，我想试着［自己的下一步］。想请教您，［一个与这项工作有关、公开资料中未解答的问题］？\n\n感谢您的时间，祝好！\n\n［姓名］\n［学校与专业］",
      tip: "先看学院是否允许复试前联系导师。未确认入围时，不要写成已进入复试。"
    }],
    ['phd', {
      path: "phd.html",
      caption: "博士申请",
      title: "申博套磁邮件怎么写？从研究问题到博士申请首封信",
      desc: "用一封中文博士申请邮件讲清已有研究、方法局限和下一步想验证的假设。含跨场景实验示例、可编辑主题与正文、发信前检查清单。",
      lead: "先把做过的实验和准备验证的假设分开。联系前查清项目是否要求统一申请。",
      topic: "从实验局限提出下一步",
      before: "我的研究与您高度契合，希望攻读您的博士。",
      after: "我用无线信号识别动作时，换一间教室，模型就容易混淆坐下和起立。您在论文里专门留出一个房间做测试。我想比较少量标注和无标注校准的效果，组里还在研究新场景下的校准吗？",
      subject: "［入学年份］博士申请 · ［研究问题］ · ［姓名］",
      body: "［姓氏］老师您好！\n\n我是［学校与专业］的［姓名］，计划申请［入学年份］的博士项目。我想研究［一个具体问题］。此前在［研究项目］中，我用［方法］观察到［现象］，但还无法解释［局限］。\n\n您在《［文章标题］》中比较了［两种条件］。我想用［可行的实验或数据］检验［假设］。想请教您，［这一设想与组内研究衔接的一个具体问题］？\n\n感谢您阅读，祝好！\n\n［姓名］\n［学校与专业］",
      tip: "区分已经观察到的结果和计划验证的假设。若项目要求走统一申请系统，请按说明提交。"
    }],
    ['recommend', {
      path: "contact.html",
      caption: "推免",
      title: "保研推免怎么联系导师？没论文也能改的第一封邮件模板",
      desc: "写保研夏令营或预推免的联系邮件，用真实课程项目展示研究兴趣。可编辑推免邮件主题、正文，含一组改写示例和发信前检查清单。",
      lead: "没发过论文？写自己做过的项目。先确认院系允许直接联系导师。",
      topic: "用项目说明你的兴趣",
      before: "我对您的研究很感兴趣，熟悉 Python，希望加入课题组。",
      after: "我在课程项目里负责检查行人检测的漏检样本，发现逆光下的行人最容易被漏掉。读到您把夜间样本按照明条件分组评估，我想请教，组里接下来会单独研究车灯逆光的情况吗？",
      subject: "［入学年份］推免咨询 · ［具体方向］ · ［学校］［姓名］",
      body: "［姓氏］老师您好！\n\n我是［学校］［专业］的［姓名］，计划通过推免申请［项目或专业］。在［项目名称］中，我负责［自己实际做的部分］，发现［一项具体观察或尚未解决的问题］。\n\n读到您在《［文章标题］》中［一个实验、方法或结论］，我想到［它与自己项目的联系］。想请教您，［查过主页后还没找到答案的一个问题］？\n\n感谢您抽时间阅读，祝好！\n\n［姓名］\n［学校与专业］",
      tip: "还没确定推免资格时，写清目前的申请计划即可。"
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
    const source = templates.get(stage);
    document.querySelector('h1').textContent = source.caption + '｜第一封联系邮件';
    document.title = source.title;
    document.querySelector('meta[name=description]').content = source.desc;
    const canonical = document.querySelector('link[rel=canonical]');
    canonical.href = new URL(source.path, canonical.href).href;
    for (const [name, content] of [['title', source.title], ['description', source.desc]]) {
      const meta = document.querySelector('meta[property="og:' + name + '"]');
      if (meta) meta.content = content;
    }
    for (const id of ['lead', 'topic', 'before', 'after']) {
      if (byId(id)) byId(id).textContent = source[id];
    }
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
    try {
      const path = location.protocol === 'https:' ? templates.get(active).path : '';
      history.replaceState(null, '', path + '#' + active);
    } catch { /* Offline file. */ }
  };
  byId('stages').hidden = false;
  byId('share-stage').hidden = false;
  function followLink() {
    const route = /^#(exam|recommend|phd)(?:\/(draft|find))?$/.exec(location.hash);
    if (route) choose(route[1]);
    else if (!active || !location.hash) {
      const current = [...templates].find(([, t]) => location.pathname.endsWith('/' + t.path));
      choose(current?.[0] || initial);
    }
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
    const url = new URL(templates.get(active).path, document.querySelector('link[rel=canonical]').href).href;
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
