import test from 'node:test'
import assert from 'node:assert/strict'
import {start, change, stats, submission, normalize, maxScore} from '../src/game.js'
import {personal, summary} from '../src/views.js'

const missions=[1,1,1,2,2,3,3].map((points,id)=>({id:id+1,points,media:id===2?'photo':null}))
const initial=start({token:'test',round:'test'},{id:'test',name:'Аня',missions})
test('нормализация имени',()=>{
  assert.equal(normalize('  Аня   К.  '),'Аня К.')
})
test('отмена, провал, незавершённое подозрение и перезагрузка',()=>{
  let p=change(initial,'statuses',4,'failed')
  assert.deepEqual(stats(p),{score:0,done:0,failed:1,hits:0})
  p=change(p,'statuses',4,'active')
  p=change(p,'coins',1,'pending')
  p=JSON.parse(JSON.stringify(p))
  assert.equal(p.coins[1],'pending')
  p=change(p,'coins',1,'miss')
  assert.equal(stats(p).score,0)
  p=change(p,'coins',1,'free')
  assert.deepEqual(p,initial)
})
test('задание в беседе, счётчик и сохранение',()=>{
  assert.equal(initial.statuses.length,7)
  assert.equal(maxScore(initial),16)
  assert.match(personal(initial),/0 из 7/)
  assert.match(personal(initial),/согласие на съёмку/)
  const saved=JSON.parse(JSON.stringify(change(initial,'statuses',2,'done')))
  assert.equal(stats(saved).score,1)
  assert.match(summary(saved),/1 из 16/)
  assert.equal(submission(saved).p_tasks.length,7)
  assert.equal(stats(change(saved,'statuses',2,'active')).score,0)
})
test('максимум 16, нет повторного начисления, завершение необратимо',()=>{
  let p=initial
  for(let i=0;i<7;i++) p=change(p,'statuses',i,'done')
  for(let i=0;i<3;i++) p=change(change(p,'coins',i,'pending'),'coins',i,'hit')
  assert.deepEqual(stats(p),{score:16,done:7,failed:0,hits:3})
  assert.equal(stats(change(p,'coins',1,'hit')).score,16)
  assert.equal(stats(change(p,'coins',1,'free')).score,15)
  assert.equal(stats(change(p,'statuses',5,'active')).score,13)
  assert.ok(!('score' in submission(p)))
  p={...p,finished:true}
  assert.equal(change(p,'statuses',1,'active'),p)
  assert.equal(change(p,'coins',1,'free'),p)
})
