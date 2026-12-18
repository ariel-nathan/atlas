import {CompatibilityError,fail,stage} from './launch'

async function start(){
  if(!isSecureContext)throw new CompatibilityError('Open Atlas over HTTPS or on localhost to enable graphics access.')
  if(!navigator.gpu)throw new CompatibilityError('Use a recent version of Chrome or Edge with graphics acceleration enabled. If you’re in another app, try opening the link in your browser.')
  stage(10,'Checking graphics support…')
  const params=new URLSearchParams(location.search)
  if(params.get('site')==='amboise'||params.get('mode')==='sandbox'||params.has('legacy')){
    const {startPilot}=await import('./pilot')
    return startPilot(params)
  }
  const {startJerusalem}=await import('./jerusalem/start')
  await startJerusalem(params)
}
start().catch(fail)
