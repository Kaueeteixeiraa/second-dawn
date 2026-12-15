export const LOADING_DURATION_MS=5_000;
type Clock={set:(callback:()=>void,ms:number)=>number; clear:(id:number)=>void};
const browserClock:Clock={set:(cb,ms)=>window.setTimeout(cb,ms),clear:id=>window.clearTimeout(id)};
/** Called on mount after a successful sign-in, never while awaiting the provider. */
export function startLoadingWindow(onComplete:()=>void, clock:Clock=browserClock):()=>void {
 let active=true;
 const timer=clock.set(()=>{if(active){active=false;onComplete();}},LOADING_DURATION_MS);
 return ()=>{active=false;clock.clear(timer);};
}
