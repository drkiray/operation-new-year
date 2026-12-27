export const normalize = name => name.trim().replace(/\s+/gu, ' ')

export function start(ticket, data) {
  return { ...ticket, ...data, statuses: data.missions.map(()=>'active'),
    coins: Array(3).fill('free'), finished:false }
}

export function maxScore({missions,coins}) {
  return missions.reduce((sum,m)=>sum+m.points,coins.length)
}

export function change(player, kind, i, value) {
  if (player.finished) return player
  const allowed = kind === 'coins'
    ? { free:['pending'], pending:['hit','miss','free'], hit:['free'], miss:['free'] }
    : { active:['done','failed'], done:['active'], failed:['active'] }
  if (!['coins','statuses'].includes(kind) || !allowed[player[kind][i]]?.includes(value)) return player
  const copy = player[kind].slice()
  copy[i] = value
  return { ...player, [kind]:copy }
}

export function stats({missions, statuses, coins}) {
  const count = status => statuses.filter(x => x === status).length
  const hits = coins.filter(x => x === 'hit').length
  const score = missions.reduce((sum,m,i) => sum + (statuses[i]==='done' ? m.points : 0), hits)
  return { score, hits, done:count('done'), failed:count('failed') }
}

export function submission(player) {
  return {
    p_round:player.round, p_token:player.token, p_id:player.id,
    p_tasks:player.missions.map((m,i) => ({id:m.id, status:player.statuses[i]})),
    p_coins:player.coins
  }
}
