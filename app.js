'use strict';
const $ = id => document.getElementById(id);
const key = 'mentor-shortlist-v1';
const fields = ['who','topic','paper','check','stage'];
const headers = ['导师或课题组','研究问题','近期论文或项目证据','待核实 / 下一步','联系进度'];
let records = [], editing = -1, writable = true;
try {
  const data = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(data) || !data.every(row => row && fields.every(k => typeof row[k] === 'string'))) throw Error();
  records = data;
} catch {
  writable = false;
  $('info').textContent = '无法读取本地记录。仅临时使用，请及时导出。';
}

function node(type, text) {
  const el = document.createElement(type);
  el.textContent = text;
  return el;
}
function edit(i) {
  editing = i;
  $('editTitle').textContent = i < 0 ? '添加导师' : '编辑记录';
  $('form').reset();
  $('form').elements.who.setCustomValidity('');
  if (i >= 0) for (const k of fields) $('form').elements[k].value = records[i][k];
  $('editor').showModal();
  $('form').elements.who.focus();
}
function save() {
  try {
    if (!writable) throw Error();
    localStorage.setItem(key, JSON.stringify(records));
    $('info').textContent = '已保存在此浏览器';
  } catch {
    $('info').textContent = '本次更改未保存到本机，请立即导出。';
  }
  render();
}
function render() {
  const list = $('list');
  list.replaceChildren();
  document.querySelector('main').classList.toggle('has-records', records.length>0);
  $('numbers').textContent = records.length ? '候选 ' + records.length + ' 位　·　准备联系 ' + records.filter(r=>r.stage==='准备联系').length + ' 位' : '';
  $('add').textContent = records.length ? '＋ 添加导师' : '已有名单？添加导师';
  $('example').open = !records.length;
  records.forEach((r,i) => {
    const card = node('article','');
    const title = node('div','');
    title.append(node('small',r.stage),node('h3',r.who));
    card.append(title);
    for (let j=1; j<4; j++) {
      const col = node('div','');
      col.append(node('small',headers[j]),node('p',r[fields[j]] || '—'));
      card.append(col);
    }
    const controls = node('div','');
    const change = node('button','编辑'), remove = node('button','移除');
    change.onclick = () => edit(i);
    remove.onclick = () => {
      if (confirm('从本机移除「'+r.who+'」？')) {
        records.splice(i,1);
        save();
      }
    };
    controls.append(change, remove);
    card.append(controls);
    list.append(card);
  });
}
function csvCell(text) {
  const safe = /^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"','""') + '"';
}
$('export').onclick = () => {
  const rows = [headers,...records.map(r=>fields.map(k=>r[k]))];
  const csv = '\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download = '选导师对照表.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),15000);
};
$('print').onclick = () => window.print();
// Never derive the shared URL from location, saved records or the current form.
const blankUrl = document.querySelector('link[rel="canonical"]').href;
$('share-blank').onclick = async () => {
  const state = $('share-state'), link = $('share-link');
  state.textContent = '';
  link.hidden = true;
  if (navigator.share) {
    try {
      await navigator.share({title: '选导师对照表', url: blankUrl});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(blankUrl);
    state.textContent = '已复制空表链接，粘贴给同学即可。';
  } catch {
    state.textContent = '请手动复制下面的空表链接。';
    link.value = blankUrl;
    link.hidden = false;
    link.select();
  }
};
$('copy-name').onclick = async () => {
  try {
    await navigator.clipboard.writeText('ScholarReach');
    $('copy-state').textContent = '已复制，去微信搜一搜粘贴即可。';
  } catch {
    $('copy-state').textContent = '请手动复制：ScholarReach';
  }
};
$('copy-name').hidden = false;
$('add').onclick = () => edit(-1);
$('cancel').onclick = () => $('editor').close();
$('form').elements.who.oninput = e => e.target.setCustomValidity('');
$('form').onsubmit = e => {
  e.preventDefault();
  const row = Object.fromEntries(fields.map(k=>[k,e.target.elements[k].value.trim()]));
  if (!row.who) {
    e.target.elements.who.setCustomValidity('请填写导师或课题组');
    e.target.reportValidity();
    return;
  }
  if (editing < 0) records.push(row);
  else records[editing] = row;
  $('editor').close();
  save();
};
$('actions').hidden = false;
render();
