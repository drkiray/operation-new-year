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
export const waiting = p => `<div class="center">${crest}<h1>Операция завершена!</h1>
  <p>Общие результаты станут доступны после окончания вечеринки.</p>
  ${summary(p)}${btn('refresh',icon('back')+'Обновить результаты','primary')}</div>`

export function results(board,p) {
  return `<div class="center">${crest}<h1>Операция завершена!</h1>
    <table><thead><tr><th>Место</th><th>Имя</th><th>Очки</th></tr></thead><tbody>
    ${board.map(row=>`<tr class="rank${row.place}"><td><b>${row.place??'—'}</b></td><td>${escapeName(row.name)}${p?.name===row.name?' <small>это ты</small>':''}</td><td>${row.score??'—'}</td></tr>`).join('')}
    </tbody></table>
    ${board.some(r=>r.score===null)?'<p>Прочерк означает, что игрок не успел отправить результат.</p>':''}</div>`
}
export function organizer(info) {
  return `<div class="center">${crest}<h1>Организатор</h1>
  ${info ? `<dl><div><dt>Зарегистрировано</dt><dd>${info.total} из 11</dd></div><div><dt>Завершили игру</dt><dd>${info.finished}</dd></div></dl>
    ${info.total?btn('open','Открыть общие результаты','primary'):''}
    ${btn('update','Обновить данные','secondary')}` :
    `<form id="host"><label for="code">Код организатора</label><div class="field">${icon('lock')}<input id="code" name="code" type="password" maxlength="100" required autocomplete="off"></div>
    <p class="error" role="alert"></p><button class="primary">Войти</button></form>`}
    <a class="plain" href="#">К игре</a></div>`
}
