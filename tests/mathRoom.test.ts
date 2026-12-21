import {it,expect,vi} from "vitest";
import {createCanvas,loadImage} from "@napi-rs/canvas";
import {paint,paneMask} from "../src/client/study/effects";
import {drawers,furniture,lower} from "../src/client/study/mathRoom";
import {makeRoom} from "../src/client/study/palaceData";

it("keeps the study's 39 locations separate with two distinct desk lessons",()=>{
  const places=[...Object.values(furniture),...drawers];
  expect(places).toHaveLength(39);
  for(const [i,p] of places.entries()){
    expect(p.x-p.w/2>=0&&p.x+p.w/2<=100&&p.y-p.h/2>=0&&p.y+p.h/2<=100).toBe(true);
    for(const q of places.slice(i+1)){
      expect(Math.abs(p.x-q.x)*2>=p.w+q.w||Math.abs(p.y-q.y)*2>=p.h+q.h,p.label+" / "+q.label).toBe(true);
    }
  }
  const space={id:"math",name:"书房",loci:[],description:""};
  const r=makeRoom(space,[]);
  expect(r.image).toBe("/art/pixel/math.webp");
  expect(r.spots).toEqual([]);
  expect(r.interactions).toMatchObject([{...furniture.machine,kind:"power"},{...furniture.keyBook,kind:"inverse"}]);
  expect(makeRoom({...space,referenceImagePath:"other.png"},[]).interactions).toBeUndefined();
});
it("shades the sky through the mobile, chime and telescope gaps without tinting brass",async()=>{
  const room=makeRoom({id:"math",name:"书房",loci:[],description:""},[]);
  const img=await loadImage("public/art/pixel/math.webp");
  const canvas=createCanvas(760,428);
  vi.stubGlobal("document",{createElement:()=>createCanvas(760,428)});
  try{
    const glass=paneMask(img as unknown as HTMLImageElement,room);
    paint(canvas as unknown as HTMLCanvasElement,{room,glass,custom:false,weather:3,light:1},2000);
    const c=canvas.getContext("2d");
    const alpha=(x:number,y:number)=>c.getImageData(x,y,1,1).data[3];
    // 依次为多面体下方、风铃旁、镜筒下方和下层窗景。
    for(const [x,y] of [[440,118],[600,102],[546,144],[526,332]])expect(alpha(x,y)).toBeGreaterThanOrEqual(120);
    for(const [x,y] of [[454,52],[557,130]])expect(alpha(x,y)).toBe(0);
  }finally{vi.unstubAllGlobals();}
});
it("matches direct multiplication of the lesson matrix up to the ninth power",()=>{
  let a=2,b=1,x=3,y=2,z=4,w=3;
  for(let n=3;n<=9;n++){
    ({a,b}=lower(a,b));
    [x,y,z,w]=[x+2*y,x+y,z+2*w,z+w];
    expect([a+b,a,2*a,a+b]).toEqual([x,y,z,w]);
  }
});
