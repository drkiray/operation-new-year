import {icon} from './icons.js'
import {btn,summary} from './views.js'
import hero from './envelope.svg'
const crest = `<img class="crest" src="${hero}" alt="">`
const escapeName = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function login(pending) {
  return `<div class="welcome">
    <img class="hero" src="${hero}" alt="">
    <h1><span class="kicker">Операция:</span>Новый год</h1>
    <p class="subtitle">Твоя секретная миссия начинается здесь</p>
    <form id="join">
      <label for="name">Твоё имя</label>
      <div class="field">${icon('user')}<input id="name" name="name" value="${escapeName(pending?.name||'')}" ${pending?'readonly':''} required maxlength="32" placeholder="Введи имя" autocomplete="off" enterkeyhint="go"></div>
      <p class="error" role="alert"></p>
      <button class="primary">${pending?'Повторить вход':'Начать игру'} ${icon('arrow')}</button>
    </form>
    ${btn('rules',icon('rules')+'Правила игры','plain')}
  </div>`
}
export const waiting = p => `<div class="center">${crest}<h1>Твой результат сохранён</h1>
  <p>${escapeName(p.name)}, для тебя игра завершена. Остальные могут продолжать. Когда организатор откроет общие итоги, нажми «Обновить результаты».</p>
  ${summary(p)}${btn('refresh',icon('back')+'Обновить результаты','primary')}</div>`

export function results(board,p) {
  return `<div class="center">${crest}<h1>Операция завершена!</h1>
    ${standings(board,p)}</div>`
}

function standings(board,p) {
  return `<table><thead><tr><th>Место</th><th>Имя</th><th>Очки</th></tr></thead><tbody>
    ${board.map(row=>`<tr class="rank${row.place}"><td><b>${row.place??'—'}</b></td><td>${escapeName(row.name)}${p?.name===row.name?' <small>это ты</small>':''}</td><td>${row.score??'—'}</td></tr>`).join('')}
    </tbody></table>
    ${board.some(r=>r.score===null)?'<p>Прочерк означает, что игрок не успел отправить результат.</p>':''}`
}
export function organizer(info,board) {
  return `<div class="center">${crest}<h1>Организатор</h1>
  ${info ? `<dl><div><dt>Зарегистрировано</dt><dd>${info.total} из 11</dd></div><div><dt>Отправили результат</dt><dd>${info.finished}</dd></div></dl>
    ${board ? '<h2>Итоги открыты</h2>'+standings(board)
      : info.total ? `<p>${info.total<11?'Вход открыт. Свободных мест — '+(11-info.total)+'.':'Все 11 мест заняты.'} Открывай итоги, только когда вечеринка закончится.</p>
        ${btn('open','Завершить игру для всех','secondary')}` : '<p>Игра открыта для регистрации.</p>'}
    ${btn('update','Обновить данные','secondary')}
    ${info.total ? btn('reset','Сбросить игру','reset') : ''}` :
    `<form id="host"><label for="code">Код организатора</label><div class="field">${icon('lock')}<input id="code" name="code" type="password" maxlength="100" required autocomplete="off"></div>
    <p class="error" role="alert"></p><button class="primary">Войти</button></form>`}
    <a class="plain" href="#">К игре</a></div>`
}

export function resetForm(info) {
  return `<p class="important">Сброс удалит всех игроков, их задания и результаты. Отменить это действие нельзя.</p>
    <p>Игроков в партии — ${info.total}. После сброса все 11 мест освободятся. Код организатора останется прежним.</p>
    <form id="reset-game">
      <label for="confirm-reset">Для подтверждения введи <strong>СБРОС</strong></label>
      <div class="field"><input id="confirm-reset" name="confirmation" required autocomplete="off" autocorrect="off" autocapitalize="characters"></div>
      <button type="submit" class="danger">Удалить данные и начать заново</button>
      ${btn('dismiss','Отмена','plain')}
    </form>`
}
