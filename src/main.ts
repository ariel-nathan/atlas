import {connect,fail} from './device'
import {createRenderer} from './renderer'
import {Game} from './game'
import {HUD} from './ui'

async function start(){
  const engine=await connect()
  const game=new Game(engine,await createRenderer(engine))
  if(import.meta.env.DEV)Object.assign(window,{atlas:game})
  await game.begin(new HUD(game))
}
start().catch(fail)