export function stage(progress:number,label:string){
  const el=document.querySelector<HTMLElement>('#boot .launch-progress')
  if(el){
    el.style.setProperty('--loaded',progress+'%')
    el.querySelector('span')!.textContent=label
  }
}

export class CompatibilityError extends Error {}
export class GraphicsError extends Error {}

export function fail(error:unknown){
  console.error(error)
  let boot=document.getElementById('boot')
  if(!boot){
    boot=document.createElement('div')
    boot.id='boot'
    boot.innerHTML='<section class="launch-content"><div class="launch-brand">Atlas</div><div class="launch-progress"></div></section>'
    document.body.append(boot)
  }
  boot.classList.add('failed')
  const panel=boot.querySelector('.launch-progress,.launch-error')!
  panel.className='launch-error'
  const compatibility=error instanceof CompatibilityError
  const graphics=error instanceof GraphicsError
  panel.innerHTML='<h2 tabindex="-1"></h2><p></p><nav><a href="/launch/">Watch the 15s tour</a><button type="button">Try again</button></nav>'+
    '<small><a href="/survey/jerusalem/library/index.html">Read the research</a><a href="https://github.com/ariel-nathan/atlas">View on GitHub</a></small>'
  const heading=panel.querySelector('h2')!
  heading.textContent=compatibility?'This view needs WebGPU':graphics?'Graphics paused':'Atlas couldn’t finish loading'
  panel.querySelector('p')!.textContent=compatibility||graphics?error.message:
    'Check your connection and try again. You can still watch the tour or explore the historical sources.'
  panel.querySelector('button')!.onclick=()=>location.reload()
  heading.focus({preventScroll:true})
}
