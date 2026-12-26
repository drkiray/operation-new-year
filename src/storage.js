export const key = 'operation-ny:' + location.pathname.replace(/index\.html$/, '') + ':' + import.meta.env.VITE_SUPABASE_URL

export function load() {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    throw Error('Не удалось прочитать игру. Разреши хранение данных в браузере и обнови страницу.')
  }
}

export function save(value) {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value))
    else localStorage.removeItem(key)
  } catch {
    throw Error('Не удалось сохранить изменения. Проверь свободное место и доступ к хранилищу браузера.')
  }
}

export function newTicket(name,round) {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return {name, round, token:Array.from(bytes, b=>b.toString(16).padStart(2,'0')).join('')}
}
