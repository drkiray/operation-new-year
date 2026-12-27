import {stats,maxScore} from './game.js'
import {icon} from './icons.js'

const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const btn = (act,label,cls='secondary',i='') => `<button type="button" class="${cls}" data-act="${act}" data-i="${i}">${label}</button>`
const rulesBtn = btn('rules',icon('rules')+'Правила','plain')
const levels = {easy:'Простая', medium:'Средняя', hard:'Сложная'}
const points = ['','очко','очка','очка']
const coinLabels = {free:'Доступен',pending:'Выбрать исход',hit:'Раскрыто +1',miss:'Не угадал'}
const coinIcons = {free:'search',pending:'search',hit:'check',miss:'close'}

export const rules = `
<h3>Семь тайных миссий</h3>
<p>Играй весь вечер во время обычного общения. Выполняй задания незаметно. Не показывай карточки и не договаривайся о помощи.</p>
<p class="important"><strong>Любой участник может отказаться от просьбы.</strong> Нельзя заставлять людей делать то, чего они не хотят.</p>
<p>У тебя три простые миссии по 1 очку, две средние по 2 и две сложные по 3. Справился? Нажми «Выполнено». Тебя раскрыли до выполнения? Нажми «Разоблачён». За провал — 0 очков.</p>
<p>Снимать человека и делиться фото или видео в беседе можно только с его согласия.</p>
<h3>Три жетона подозрения</h3>
<ol><li>Объяви, что тратишь жетон. Нажми на монету и подтверди.</li><li>Назови конкретную миссию другого игрока. Спроси, верна ли догадка по смыслу.</li><li>Если угадал, выбери «Миссия раскрыта». Ты получаешь 1 очко, а другой игрок отмечает провал. Если нет, нажми «Не угадал». Жетон потрачен, штрафа нет.</li></ol>
<p>Без жетона подозрения не считаются. Уже выполненную миссию раскрыть нельзя. После третьей попытки разоблачать больше нельзя.</p>
<h3>Например, с мандарином</h3>
<p>Твоя миссия — добиться, чтобы другой игрок почистил тебе мандарин. Попроси под естественным предлогом. Например, «Я пока разливаю чай. Почистишь мне мандарин?»</p>
<p>Если он почистит мандарин, отметь «Выполнено». Если до этого он потратит жетон и правильно раскроет задание, отметь «Разоблачён». Одно очко получит он.</p>
<h3>В конце вечера</h3>
<p>Ошибочную отметку можно отменить до отправки. Нажми «Завершить свою игру», проверь счёт и подтверди. Это завершит игру только для тебя. Неоконченные задания приносят 0. Максимум — 16 очков. Когда организатор откроет итоги, обнови результаты. Побеждает тот, у кого больше очков. При равном счёте место делится.</p>
${btn('dismiss','Всё понятно','primary')}`

export function personal(p) {
  const {score,done} = stats(p)
  return `<header><div><div class="eyebrow">Секретный агент</div><h1>${esc(p.name)}</h1></div>${rulesBtn}</header>
  <div class="progress"><b>${icon('star')} ${score} <small>из ${maxScore(p)}</small></b><span>Выполнено <strong>${done} из ${p.missions.length}</strong></span></div>
  <div class="bars">${p.statuses.map(s=>`<i class="${s}"></i>`).join('')}</div>
  <section class="tokens"><h2>Жетоны подозрения</h2>
  <div class="coins">${p.coins.map((s,i)=>btn('coin',`<span class="coin">${icon(coinIcons[s])}</span><span>${coinLabels[s]}</span>`,'slot '+s,i)).join('')}</div></section>
  <h2>Твои секретные миссии</h2>
  ${p.missions.map((m,i)=>{
    const state=p.statuses[i], done=state==='done'
    return `<article class="${state}"><div class="meta"><span class="${m.difficulty}">${levels[m.difficulty]}</span>+${m.points} ${points[m.points]}</div>
    <p>${esc(m.text)}</p>
    ${m.media && state==='active' ? '<aside>Сначала получи согласие на съёмку и публикацию. Отметь выполнение после отправки в беседу.</aside>' : ''}
    <div class="actions">
    ${state==='active' ? btn('done',icon('check')+'Выполнено','success',i)+btn('failed','Разоблачён','fail',i)
      : `<strong>${done?icon('check')+'Выполнено':icon('close')+'Провалена'}</strong>`+btn('undo',icon('back')+'Отменить','plain',i)}</div></article>`
  }).join('')}
  ${btn('finish','Завершить свою игру','secondary finish')}
  ${btn('refresh','Проверить итоги','plain')}`
}

export function summary(p) {
  const {score,done,failed,hits}=stats(p)
  return `<dl>${Object.entries({'Всего очков':score+' из '+maxScore(p),'Выполнено миссий':done,'Провалено миссий':failed,'Успешных разоблачений':hits})
    .map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
}

export const coinOptions = (s,i) => s==='free'
  ? `<p>Объяви о подозрении. Затем назови чужую миссию и спроси игрока, угадал ли ты.</p>${btn('spend','Потратить жетон','primary',i)}${btn('dismiss','Отмена','plain')}`
  : (s==='pending' ? `<p>Назови задание и дождись ответа игрока.</p>${btn('hit','Миссия раскрыта','primary',i)}${btn('miss','Не угадал','secondary',i)}` : `<p>${s==='hit'?'Миссия раскрыта. Ты получил 1 очко.':'Ты не угадал. Жетон потрачен.'}</p>`)
    +btn('refund','Отменить использование','plain',i)
