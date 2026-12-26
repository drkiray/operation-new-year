const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/,'')
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const configured = !!url && key?.startsWith('sb_publishable_')
const messages = {
  TAKEN:'Это имя уже занято. Выбери другое.',
  FULL:'Все 11 мест уже заняты.',
  POOL:'Для выдачи не хватает миссий. Сообщи организатору.',
  BAD_NAME:'Введи имя длиной от 1 до 32 символов.',
  INVALID:'Не удалось подтвердить данные игры. Проверь, что играешь в том же браузере.',
  CHANGED:'Данные игры изменились. Нажми «Обновить данные» и проверь их ещё раз.',
  BAD_CODE:'Неверный код организатора.',
  CLOSED:'Организатор уже открыл итоги.',
  NEW_GAME:'Началась новая игра. Обнови страницу.'
}
export async function rpc(method, args={}) {
  if (!configured) throw Error('Для запуска игры подключи Supabase по инструкции в README.md.')
  const controller = new AbortController()
  const timer = setTimeout(()=>controller.abort(),12000)
  try {
    let response, body
    try {
      response = await fetch(url+'/rest/v1/rpc/ny_'+method,{
        method:'POST', headers:{apikey:key,'Content-Type':'application/json'},
        body:JSON.stringify(args), signal:controller.signal, cache:'no-store'
      })
      body = await response.json()
    } catch {
      throw Error('Нет ответа от сервера. Проверь интернет и повтори попытку.')
    }
    if (!response.ok || !body) {
      const code=body?.message
      throw Object.assign(Error(messages[code] || 'Сервис игры недоступен. Повтори попытку позже.'), {code})
    }
    return body
  } finally { clearTimeout(timer) }
}
