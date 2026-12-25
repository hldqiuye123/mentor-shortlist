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
