import {fail} from './device'

async function start(){
  const params=new URLSearchParams(location.search)
  if(params.get('site')==='amboise'||params.get('mode')==='sandbox'||params.has('legacy')){
    const {startPilot}=await import('./pilot')
    return startPilot(params)
  }
  const {startJerusalem}=await import('./jerusalem/start')
  await startJerusalem(params)
}
start().catch(fail)
