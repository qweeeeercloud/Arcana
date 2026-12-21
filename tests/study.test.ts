import { describe, expect, it } from "vitest";
import {createCanvas,loadImage} from "@napi-rs/canvas";
import { hitStep, makePalace, makeRoom, position } from "../src/client/study/palaceData";
import {actuate,scenePainter,pose,restoredAt} from "../src/client/study/mechanisms";
import {knock,paintSecrets,props,type Reactions} from "../src/client/study/roomSecrets";
import {focusFrame} from "../src/client/study/focusFrame";
import { commissionedCards, sampleCards } from "../src/client/data/seed";
import type { Space } from "../src/shared/types";

const space:Space={id:"lab",name:"实验室",description:"",loci:[]};
const anchor={id:"x",spaceId:"lab",spaceName:"实验室",locusId:"lab-1",locusName:"门口",order:1,
  batchId:"b",batchTitle:"B",firstPrincipleFormula:"",visualSummary:"",hudLine1:"",hudLine2:"",commentary:"",anchoredAt:""};
const palace={spaces:["lab","dorm","classroom"].map(id=>({...space,id})),batches:[]};
const cards=[...commissionedCards,...sampleCards.map(c=>c.id==="ephemeral"||c.id==="resilience"?{...c,memoryAnchor:anchor}:c),
  {...sampleCards[0],id:"material-mof",memoryAnchor:anchor}];
describe("interactive study scenes",()=>{
  it("keeps the microscope in the original map even with no cards and distinguishes the key teeth",()=>{
    const map=makeRoom(space,[]);
    expect(map.interactions?.[0]).toMatchObject({kind:"focus",term:"Distinguish"});
    expect(makeRoom({...space,referenceImagePath:"photo.jpg"},cards).interactions).toBeUndefined();
    const ctx=createCanvas(144,144).getContext("2d");
    const draw=(focus:number)=>focusFrame(ctx as unknown as CanvasRenderingContext2D,focus,0,0);
    draw(0);
    const before=ctx.getImageData(60,42,36,60).data;
    const lights=()=>[61,72,83].map(x=>ctx.getImageData(x,113,1,1).data[1]>200);
    draw(.36);
    expect(lights()).toEqual([true,false,false]);
    draw(.67);
    expect(lights()).toEqual([true,true,false]);
    draw(1);
    expect(lights()).toEqual([true,true,true]);
    expect(ctx.getImageData(60,42,36,60).data.some((v,i)=>v!==before[i])).toBe(true);
    const color=(y:number)=>ctx.getImageData(82,y,1,1).data[0];
    expect(color(63)).toBeGreaterThan(color(43));
    expect(color(81)).toBeGreaterThan(color(101));
    draw(0);
    expect(ctx.getImageData(60,42,36,60).data).toEqual(before);
    expect(lights()).toEqual([false,false,false]);
  });
  it("keeps hidden interactions clear of knowledge points and restores each scene",()=>{
    const ctx=createCanvas(760,428).getContext("2d");
    for(const room of makePalace(palace,cards))for(const prop of props[room.id]){
      for(const spot of room.spots){
        const separateX=Math.abs(spot.x*7.6-prop.x)>(spot.w*7.6+prop.w)/2;
        const separateY=Math.abs(spot.y*4.28-prop.y)>(spot.h*4.28+prop.h)/2;
        expect(separateX||separateY).toBe(true);
      }
      const active:Reactions=new Map();
      function frame(ms:number){
        ctx.clearRect(0,0,760,428);
        paintSecrets(ctx as unknown as CanvasRenderingContext2D,active,ms);
        return ctx.getImageData(0,0,760,428).data;
      }
      knock(active,prop,0);
      expect(frame(160).some(Boolean)).toBe(true);
      knock(active,prop,180);knock(active,prop,350);
      const before=frame(1750),after=frame(2240);
      expect(after.some(Boolean)).toBe(true);
      expect(after.some((v,i)=>v!==before[i])).toBe(true);
      expect(frame(4100).some(Boolean)).toBe(false);
      expect(active.size).toBe(0);
    }
  });
  it("only keeps knowledge objects, with five reversible word placements alongside existing anchors",()=>{
    const rooms=makePalace(palace,cards);
    expect(rooms.map(r=>r.spots.length)).toEqual([4,2,2]);
    const points=rooms.flatMap(r=>r.spots);
    expect(points.filter(p=>p.preview)).toHaveLength(5);
    expect(new Set(points.map(p=>p.card?.id)).size).toBe(points.length);
    for(const p of points){
      const original=cards.find(c=>c.id===p.card?.id)!;
      expect(p.card!.meaning).toBe(original.meaning);
      expect(!!p.preview).toBe(!original.memoryAnchor);
      if(p.preview)expect(p.card?.parts?.join("")).toBe(original.title);
      expect(position(p.x,p.y)).toEqual({x:p.x,y:p.y});
      expect(p.w>0&&p.h>0).toBe(true);
    }
    expect(makePalace(palace,[]).flatMap(r=>r.spots)).toEqual([]);
  });
  it("follows the live card and defers to renamed, removed or previously placed cards",()=>{
    const word=commissionedCards.find(c=>c.id==="sediment")!;
    expect(makeRoom(space,[{...word,meaning:"新释义"}]).spots[0].card?.meaning).toBe("新释义");
    expect(makeRoom(space,[{...word,title:"changed"}]).spots).toHaveLength(0);
    expect(makeRoom(space,[{...word,anchorHistory:[anchor]}]).spots).toHaveLength(0);
    expect(makeRoom({...space,referenceImagePath:"photo.png"},[word]).spots).toHaveLength(0);
    const linked=makePalace(palace,[{...word,memoryAnchor:{...anchor,spaceId:"dorm"}}]);
    expect(linked.flatMap(r=>r.spots)).toHaveLength(1);
    expect(linked[1].spots[0].preview).toBeUndefined();
  });

  it("counts consecutive taps on one object, resets on a pause or switch",()=>{
    let chain={id:"",time:0,count:0};
    for(let n=1;n<=6;n++){
      chain=hitStep(chain,"a",100*n);
      expect(chain.count).toBe(n);
    }
    expect(hitStep(chain,"b",650).count).toBe(1);
    expect(hitStep(chain,"a",700).count).toBe(6);
    expect(hitStep(hitStep(chain,"a",700),"a",3000).count).toBe(1);
  });
  it("holds independently, settles smoothly and can be caught mid-return",()=>{
    const [a,b]=makeRoom(space,cards).spots;
    const first=actuate([],a,5,0);
    const second=actuate([first],b,5,4000);
    expect(pose(first,0)).toBe(0);
    expect(pose(first,5000)).toBe(1);
    expect(pose(first,7600)).toBeCloseTo(.48,1);
    expect(pose(second,7600)).toBe(1);
    const restarted=actuate([first,second],a,1,7600);
    expect(restarted.started).toEqual(first.started);
    expect(pose(restarted,7600)).toEqual(pose(first,7600));
    expect(pose(restarted,8000)).toBe(1);
    expect(pose(first,restoredAt(first))).toBe(0);
    expect(pose(second,restoredAt(first))).toBeGreaterThan(0);
    expect(pose(restarted,restoredAt(restarted))).toBe(0);
  });
  it("shows each first tap and reacts again while the strongest pose is held",async()=>{
    for(const room of makePalace(palace,cards)){
      const w=760,h=428;
      const c=createCanvas(w,h).getContext("2d");
      c.drawImage(await loadImage("public/art/pixel/"+room.id+".webp"),0,0,w,h);
      const paint=scenePainter(c as unknown as CanvasRenderingContext2D);
      for(const p of room.spots){
        const read=()=>c.getImageData((p.x-p.w/2)*w/100,(p.y-p.h/2)*h/100,p.w*w/100,p.h*h/100).data;
        const baseline=read();
        // 只统计物件本身的明显差异。画面上别处有一个像素改变不算反馈。
        const changed=(first:Uint8ClampedArray,second:Uint8ClampedArray)=>{
          let count=0;
          for(let i=0;i<first.length;i+=4){
            const delta=Math.abs(first[i]-second[i])+Math.abs(first[i+1]-second[i+1])+Math.abs(first[i+2]-second[i+2]);
            if(delta>55)count++;
          }
          return count*4/first.length;
        };
        let action=actuate([],p,1,0);
        paint([action],145);
        expect(changed(baseline,read()),p.id+" single").toBeGreaterThan(.025);
        for(let n=2;n<=5;n++)action=actuate([action],p,n,n*160);
        paint([action],3200);
        const held=read();
        const again=actuate([action],p,1,3200);
        paint([again],3200);
        expect(changed(held,read()),p.id+" continuity").toBe(0);
        paint([action],3400);
        const untouched=read();
        paint([again],3400);
        expect(changed(untouched,read()),p.id+" retap").toBeGreaterThan(.025);
        paint([],14000);
        expect(Buffer.from(read()).equals(Buffer.from(baseline))).toBe(true);
      }
    }
  });

  it("uses the original texture, keeps distant pixels still and restores every channel",async()=>{
    for(const room of makePalace(palace,cards)){
      const w=760,h=428;
      const c=createCanvas(w,h).getContext("2d");
      c.drawImage(await loadImage("public/art/pixel/"+room.id+".webp"),0,0,w,h);
      const paint=scenePainter(c as unknown as CanvasRenderingContext2D);
      const frame=()=>Buffer.from(c.getImageData(0,0,w,h).data);
      const before=frame();
      for(const p of room.spots){
        const a=actuate([],p,5,0);
        paint([a],0);
        expect(frame().equals(before)).toBe(true);
        for(const t of [320,4000,7400]){
          paint([a],t);
          const shown=frame();
          expect(shown.equals(before),p.id).toBe(false);
          expect(shown.subarray(0,w*4*24).equals(before.subarray(0,w*4*24))).toBe(true);
        }
        paint([a],restoredAt(a));
        expect(frame().equals(before)).toBe(true);
      }
      const all=room.spots.map(p=>actuate([],p,5,0));
      paint(all,2300);
      paint([],2500);
      expect(frame().equals(before)).toBe(true);
    }
  });

  it("reads only the matching active anchors without mutating the library or sharing old cues",()=>{
    const cards=[{...sampleCards[0],id:"ephemeral",memoryAnchor:anchor},{...sampleCards[1],id:"future",memoryAnchor:{...anchor,spaceId:"another"}}];
    const before=JSON.stringify(cards);
    const room=makeRoom(space,cards);
    expect(room.spots.filter(s=>s.card)).toHaveLength(1);
    expect(room.spots.find(s=>s.card)?.card?.id).toBe("ephemeral");
    expect(makeRoom(space,[]).spots.some(s=>s.card)).toBe(false);
    expect(JSON.stringify(cards)).toBe(before);
    const custom=makeRoom({...space,referenceImagePath:"photo.jpg"},cards);
    expect(custom.image).toBe("photo.jpg");
    expect(custom.spots.map(s=>s.card?.id)).toEqual(["ephemeral"]);
    expect(position(-1,103)).toEqual({x:0,y:100});
  });
});
