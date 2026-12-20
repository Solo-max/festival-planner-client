import './style.css';
import { apiRequest, normalizeServerUrl, SERVER_STORAGE_KEY, validateEvent } from './api.js';

const $ = (selector) => document.querySelector(selector);
let serverUrl = localStorage.getItem(SERVER_STORAGE_KEY) || '';
let events = [];
$('#server-url').value = serverUrl;

function message(selector, text, error = false) {
  const element = $(selector); element.textContent = text; element.classList.toggle('error', error);
}
function status(connected, text) {
  $('#status').textContent = `● ${text}`;
  $('#status').classList.toggle('online', connected);
}
function safe(value = '') {
  return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
}
function plural(n) {
  const x = n % 100, last = n % 10;
  if (x > 10 && x < 20) return 'мероприятий';
  if (last > 1 && last < 5) return 'мероприятия';
  return last === 1 ? 'мероприятие' : 'мероприятий';
}
function render() {
  const q = $('#search').value.toLowerCase().trim();
  const shown = events.filter((e) => [e.title,e.description,e.location,e.category].some((v) => String(v || '').toLowerCase().includes(q)));
  $('#count').textContent = `${shown.length} ${plural(shown.length)}`;
  $('#notice').hidden = Boolean(serverUrl && shown.length);
  if (!serverUrl) $('#notice').textContent = 'Подключитесь к серверу, чтобы загрузить программу фестиваля.';
  else if (!events.length) $('#notice').textContent = 'Пока нет мероприятий. Добавьте первое!';
  else $('#notice').textContent = 'По вашему запросу ничего не найдено.';
  $('#events').innerHTML = shown.map((e) => `<article class="event">
    <div class="time"><b>${safe(String(e.startTime || '').slice(0,5))}</b><span>${safe(String(e.endTime || '').slice(0,5))}</span></div>
    <div><small class="tag">${safe(e.category)}</small><h3>${safe(e.title)}</h3><p>${safe(e.description || 'Описание не указано')}</p>
    <div class="meta">▦ ${safe(e.date)}　⌖ ${safe(e.location)}</div></div>
    <div class="event-actions"><button class="link edit" data-id="${e.id}" type="button">Изменить</button><button class="link delete" data-id="${e.id}" type="button">Удалить</button></div>
  </article>`).join('');
}
async function load() {
  if (!serverUrl) return render();
  $('#notice').hidden = false; $('#notice').textContent = 'Загружаем программу...';
  try {
    events = await apiRequest(serverUrl);
    if (!Array.isArray(events)) throw new Error('Сервер вернул неожиданный ответ.');
    status(true, 'Сервер подключён'); message('#connection-message','Подключение успешно. Адрес сохранён в браузере.'); render();
  } catch (error) {
    events = []; status(false,'Нет соединения'); $('#notice').hidden = false;
    $('#notice').textContent = `Не удалось загрузить мероприятия: ${error.message}`;
    message('#connection-message',error.message,true); render();
  }
}
$('#server-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    serverUrl = normalizeServerUrl($('#server-url').value);
    localStorage.setItem(SERVER_STORAGE_KEY,serverUrl); $('#server-url').value = serverUrl; await load();
  } catch (error) { message('#connection-message',error.message,true); }
});
$('#refresh').addEventListener('click',load);
$('#search').addEventListener('input',render);
$('#add').addEventListener('click',() => openDialog());
$('#close').addEventListener('click',() => $('#event-dialog').close());
$('#cancel').addEventListener('click',() => $('#event-dialog').close());

function openDialog(item = null) {
  $('#event-form').reset(); $('#event-id').value = item?.id || '';
  $('#dialog-title').textContent = item ? 'Редактировать мероприятие' : 'Новое мероприятие';
  for (const key of ['title','description','location','date','startTime','endTime','category']) $(`#${key}`).value = item?.[key] || '';
  message('#form-message',''); $('#event-dialog').showModal();
}
$('#events').addEventListener('click', async (e) => {
  const edit = e.target.closest('.edit'), del = e.target.closest('.delete');
  if (edit) { const item = events.find((x) => String(x.id) === edit.dataset.id); if (item) openDialog(item); }
  if (del) {
    const item = events.find((x) => String(x.id) === del.dataset.id);
    if (!item || !confirm(`Удалить мероприятие «${item.title}»?`)) return;
    try { await apiRequest(serverUrl,`/${item.id}`,{method:'DELETE'}); await load(); }
    catch (error) { alert(error.message); }
  }
});
$('#event-form').addEventListener('submit',async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
  const error = validateEvent(payload); if (error) return message('#form-message',error,true);
  const id = $('#event-id').value;
  try {
    await apiRequest(serverUrl,id ? `/${id}` : '',{method:id ? 'PUT' : 'POST',body:JSON.stringify(payload)});
    $('#event-dialog').close(); await load();
  } catch (err) { message('#form-message',err.message,true); }
});
if (serverUrl) load(); else render();