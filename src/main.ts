import {connect,fail} from './device'
import {createRenderer} from './renderer'
import {readSurvey} from './earth/survey'
import {grade} from './amboise/plan'
import {buildAmboise} from './amboise/layout'
import {amboiseScene} from './amboise/history'
import {Game} from './game'

async function start(){
  const params=new URLSearchParams(location.search)
  const site=params.get('site')
  if(site==='jerusalem'||(!site&&!params.has('year')&&!params.has('mode')&&!params.has('legacy'))){
    document.title='Atlas · Jerusalem, 2026'
    const {startJerusalem}=await import('./jerusalem/start')
    return startJerusalem(params)
  }
  const pilot=site==='amboise'||(!site&&params.get('mode')!=='sandbox'&&!params.has('year'))
  if(pilot)document.title='Atlas · Amboise, 1495'
  // Fetch the interface in parallel with the adapter and local survey.
  const [engine,survey,{HUD}]=await Promise.all([connect(),pilot?readSurvey(grade):undefined,import('./ui')])
  const scene=survey?amboiseScene(buildAmboise(survey)):undefined
  const game=new Game(engine,await createRenderer(engine,scene?.plan),scene)
  if(import.meta.env.DEV)Object.assign(window,{atlas:game})
  await game.begin(new HUD(game))
}
start().catch(fail)