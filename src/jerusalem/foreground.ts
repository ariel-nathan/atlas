// If a user switches applications during an asynchronous read, leave the
// next render upload parked until the visible tab can use its results.
export function whenShown(){
  if(!document.hidden)return
  return new Promise<void>(resolve=>{
    function resume(){
      if(document.hidden)return
      document.removeEventListener('visibilitychange',resume)
      resolve()
    }
    document.addEventListener('visibilitychange',resume)
  })
}
