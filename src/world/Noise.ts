/** Deterministic integer hash and smooth value noise. No runtime dependencies. */
export class Noise {
  private readonly seed:number;
  constructor(seed:number){this.seed=seed|0}
  hash(x:number,y:number,salt=0):number{
    let n=(x|0)*374761393+(y|0)*668265263+(this.seed|0)*1442695041+(salt|0)*1013904223;
    n=(n^(n>>>13))*1274126177;
    n^=n>>>16;
    return (n>>>0)/4294967295;
  }
  private smooth(t:number):number{return t*t*(3-2*t)}
  sample(x:number,y:number,scale:number,salt=0):number{
    const fx=x/scale,fy=y/scale,x0=Math.floor(fx),y0=Math.floor(fy);
    const tx=this.smooth(fx-x0),ty=this.smooth(fy-y0);
    const a=this.hash(x0,y0,salt),b=this.hash(x0+1,y0,salt);
    const c=this.hash(x0,y0+1,salt),d=this.hash(x0+1,y0+1,salt);
    const top=a+(b-a)*tx,bottom=c+(d-c)*tx;
    return top+(bottom-top)*ty;
  }
}
