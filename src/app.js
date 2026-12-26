import { normalize, start, change, submission } from './game.js'
import { key, load, save, newTicket } from './storage.js'
import { configured, rpc } from './api.js'
import { btn, personal, rules, summary, coinOptions } from './views.js'
import { login, waiting, results, organizer, resetForm } from './screens.js'
import { icon } from './icons.js'

const main = document.querySelector('#app')
const dialog = document.querySelector('dialog')
const notice = document.querySelector('#notice')
const hostPage = location.hash === '#organizer'
let player, state, hostCode, counts, busy=false, noticeTimer

function tell(message) {
  const box = (dialog.open ? dialog : main).querySelector('.error')
  if (box) {
    box.textContent = message
    box.scrollIntoView({block:'nearest'})
  } else {
    notice.textContent = message
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(()=>notice.textContent='',5500)
  }
}

function modal(title,content) {
  dialog.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2>
    <button class="close" data-act="dismiss" aria-label="Закрыть">${icon('close')}</button></div>
    <div class="modal-body">${content}<div class="error" role="alert"></div></div>`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop=0
}

function render() {
  main.className = ''
  if (hostPage) main.innerHTML=organizer(counts,state?.board)
  else if (state?.opened) main.innerHTML=results(state.board,player)
  else if (!player?.id) main.innerHTML=login(player)
  else if (player.finished) main.innerHTML=waiting(player)
  else {
    main.className='personal'
    main.innerHTML=personal(player)
  }
}

function persist(next) {
  save(next)
  player=next
}

async function refresh(manual=false) {
  const fresh = await rpc('state')
  if (player && fresh.round!==player.round) {
    persist(null)
    dialog.close()
    state=fresh
    render()
    tell('Началась новая игра. Введи имя заново.')
  } else {
    state=fresh
    if (fresh.opened) {
      dialog.close()
      render()
    } else if (manual) tell('Итоги ещё не открыты. Попробуй позже.')
  }
}

async function join(name) {
  if (!name) return tell('Введи своё имя.')
  if (!player) {
    if (!state) await refresh()
    if (state.opened) return
    // Save before sending so a lost response never costs a second seat.
    persist(newTicket(name,state.round))
  }
  const ticket=player
  try {
    const data=await rpc('join',{p_name:ticket.name,p_token:ticket.token,p_round:ticket.round})
    persist(start(ticket,data))
    render()
    window.scrollTo(0,0)
  } catch (e) {
    if (['TAKEN','FULL','BAD_NAME','POOL','NEW_GAME','CLOSED'].includes(e.code)) {
      persist(null)
      state=null
    }
    render()
    throw e
  }
}

function update(kind,i,value) {
  persist(change(player,kind,i,value))
  dialog.close()
  render()
}

async function finish() {
  const {statuses,coins}=await rpc('finish',submission(player))
  persist({...player, statuses, coins, finished:true})
  dialog.close()
  render()
  window.scrollTo(0,0)
  await refresh()
}

async function host(action) {
  const confirm = action==='reset' ? {action,counts,opened:state.opened}
    : action==='publish' ? counts : null
  const info=await rpc('host',{p_code:hostCode,p_confirm:confirm})
  state=info
  counts=info.counts
  dialog.close()
  render()
  if (action==='reset') {
    window.scrollTo(0,0)
    tell('Игра сброшена. Все 11 мест свободны.')
  }
}

async function act(a,i) {
  switch(a) {
    case 'rules': return modal('Правила игры',rules)
    case 'dismiss': return dialog.close()
    case 'done': case 'failed': case 'undo':
      return update('statuses',i,a==='undo'?'active':a)
    case 'spend':
      update('coins',i,'pending')
      return act('coin',i)
    case 'hit': case 'miss': case 'refund':
      return update('coins',i,a==='refund'?'free':a)
    case 'coin': {
      const s=player.coins[i]
      return modal(s==='free'?'Потратить жетон?':s==='pending'?'Удалось угадать?':'Жетон использован',coinOptions(s,i))
    }
    case 'finish': {
      const pending=player.coins.indexOf('pending')
      if (pending!==-1) return act('coin',pending)
      return modal('Завершить свою игру?',`<p>После отправки изменить твой счёт будет нельзя. Остальные смогут продолжать игру, а новые участники — присоединиться, если есть места.</p>
      ${summary(player)}${btn('submit','Отправить результат','primary')}${btn('dismiss','Продолжить игру','plain')}`)
    }
    case 'submit': return finish()
    case 'refresh': return refresh(true)
    case 'update': return host()
    case 'open':
      return modal('Закрыть вход и открыть итоги?',`
        <p class="important">Игра закончится для всех. Новые участники не смогут войти, а остальные — отправить результаты.</p>
        <p>Зарегистрировано ${counts.total} из 11. Результатов получено — ${counts.finished}.</p>
        ${counts.total!==counts.finished?`<p>Без результата останутся ${counts.total-counts.finished} из ${counts.total}.</p>`:''}
        <p>Все увидят итоговую таблицу. Отменить это действие в приложении нельзя.</p>
        ${btn('dismiss','Оставить игру открытой','primary')}${btn('publish','Закрыть вход и открыть итоги','danger')}`)
    case 'publish': return host('publish')
    case 'reset': return modal('Сбросить игру?',resetForm(counts))
  }
}

async function run(button,fn) {
  if (busy) return
  busy=true
  notice.textContent=''
  document.querySelectorAll('.error').forEach(el=>el.textContent='')
  const original=button.innerHTML
  const timer=setTimeout(()=>{button.textContent='Подожди…'},200)
  button.disabled=true
  try { await fn() }
  catch(e) {
    if (e.code==='CLOSED' || e.code==='NEW_GAME') {
      try { await refresh() } catch { tell(e.message) }
    } else {
      if (e.code==='CHANGED') dialog.close()
      tell(e.message)
    }
  } finally {
    clearTimeout(timer)
    button.innerHTML=original
    button.disabled=false
    busy=false
  }
}

document.addEventListener('submit',e=>{
  e.preventDefault()
  const data=new FormData(e.target)
  run(e.target.querySelector('button'),()=>{
    if (e.target.id==='join') return join(normalize(data.get('name')))
    if (e.target.id==='reset-game') {
      if (data.get('confirmation').trim().toUpperCase()!=='СБРОС') return tell('Введи слово СБРОС кириллицей.')
      return host('reset')
    }
    hostCode=data.get('code').trim()
    return host()
  })
})
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]')
  if (button) run(button,()=>act(button.dataset.act,Number(button.dataset.i)))
})
dialog.addEventListener('cancel',e=>{ if(busy) e.preventDefault() })
window.addEventListener('hashchange',()=>location.reload())
window.addEventListener('storage',e=>{ if (e.key===key && !hostPage) location.reload() })
window.addEventListener('pageshow',e=>{ if(e.persisted) location.reload() })

try {
  if (!hostPage) player=load()
  render()
  if (!hostPage && configured) refresh().catch(()=>{
    if (player?.id) tell('Нет связи. Твой прогресс сохраняется на устройстве.')
  })
} catch(e) { main.textContent=e.message }
