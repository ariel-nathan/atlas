import {connect} from './device'
import {createRenderer} from './renderer'
import {readSurvey} from './earth/survey'
import {grade} from './amboise/plan'
import {buildAmboise} from './amboise/layout'
import {amboiseScene} from './amboise/history'
import {Game} from './game'

// Isolated archival demos. The Jerusalem application never imports these
// modules unless an old demo is explicitly requested in the URL.
export async function startPilot(params:URLSearchParams){
  const site=params.get('site')
  const pilot=site==='amboise'
  document.title=pilot?'Atlas · Amboise, 1495':'Atlas · Legacy sandbox'
  // Fetch the interface in parallel with the adapter and local survey.
  const [engine,survey,{HUD}]=await Promise.all([connect(),pilot?readSurvey(grade):undefined,import('./ui')])
  const scene=survey?amboiseScene(buildAmboise(survey)):undefined
  const game=new Game(engine,await createRenderer(engine,scene?.plan),scene)
  if(import.meta.env.DEV)Object.assign(window,{atlas:game})
  await game.begin(new HUD(game))
}
