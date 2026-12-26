import test from 'node:test'
import assert from 'node:assert/strict'
import {start, change, stats, submission, normalize} from '../src/game.js'

const missions=[1,1,2,2,3,3].map((points,id)=>({id:id+1,points}))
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
test('максимум 15, нет повторного начисления, завершение необратимо',()=>{
  let p=initial
  for(let i=0;i<6;i++) p=change(p,'statuses',i,'done')
  for(let i=0;i<3;i++) p=change(change(p,'coins',i,'pending'),'coins',i,'hit')
  assert.deepEqual(stats(p),{score:15,done:6,failed:0,hits:3})
  assert.equal(stats(change(p,'coins',1,'hit')).score,15)
  assert.equal(stats(change(p,'coins',1,'free')).score,14)
  assert.equal(stats(change(p,'statuses',5,'active')).score,12)
  assert.ok(!('score' in submission(p)))
  p={...p,finished:true}
  assert.equal(change(p,'statuses',1,'active'),p)
  assert.equal(change(p,'coins',1,'free'),p)
})
