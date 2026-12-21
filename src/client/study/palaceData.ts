import { furniture } from "./mathRoom";
import type { PalaceState, Space } from "../../shared/types";
import type { KnowledgeCard } from "../domain/types";
import { roomArt } from "../data/palaceArt";
import { getCardIllustration } from "../data/wordIllustrations";
export type Sound = "wood" | "glass" | "brass" | "paper" | "drive" | "chalk" | "fur";
export type Gesture = "bloom" | "crystal" | "turn" | "settle" | "glow" | "cat" | "leaf" | "depth" | "book";
export type XY = { x:number; y:number };
export interface Note {
  id:string; title:string; kind:string; meaning:string; image?:string; clue?:string; origin?:string;
  phonetic?:string; example?:string; exampleZh?:string; definition?:string; parts?:string[];
  trap?:string; caution?:string; formula?:string[]; steps?:string[]; derivation?:string;
}
export interface Spot extends XY {
  id:string; label:string; w:number; h:number; gesture:Gesture; soundType:Sound;
  ritualType:"none" | "floppy" | "envelope"; easterEgg?:string;
  recipes?:{parts:string[]; result:string}[]; links?:string[]; hint?:string;
  card?:Note; locus?:string; preview?:boolean;
}
// 地图机关随原图保存，无需卡牌、地点桩或试放开关。坐标为原图百分比。
export type MapAction = XY & {
  label:string; term:string; meaning:string; hint:string; soundType:Sound;
} & ({kind:"focus"} | {kind:"power"|"inverse";w:number;h:number;tag:string});
export type Room = {
  id:string; name:string; image:string; windows:number[][][]; lights:number[][];
  spots:Spot[]; interactions?:MapAction[];
};
type SetPiece = Pick<Room,"windows"|"lights"|"spots"|"interactions">;
// 各物件中心和宽高均按原图百分比。窗户轮廓、光源与卡牌分开，换图无需改渲染代码。
function spot(id:string,label:string,x:number,y:number,w:number,h:number,gesture:Gesture,
  soundType:Sound,extra:Partial<Spot>={}):Spot {
  return {id,label,x,y,w,h,gesture,soundType,ritualType:"none",...extra};
}
const rooms:Record<string,SetPiece> = {
  math:{
    interactions:[
      {...furniture.machine,kind:"power",term:"矩阵降幂",meaning:"等价代换，乘一步，降一次",soundType:"brass",
        tag:"降幂",hint:"看 A³ 的解题过程，蓝格收 A，金格收 I。"},
      {...furniture.keyBook,kind:"inverse",term:"矩阵求逆",meaning:"逆矩阵的定义，凑出单位矩阵 I",soundType:"paper",
        tag:"求逆",hint:"课件第 48 页例 1，找出与 M − I 相乘等于 I 的矩阵。"}
    ],
    windows:[
      [[34,23],[39,11],[48,16],[56.5,11],[56.5,42],[38,42]],
      [[56.5,42],[56.5,31],[64.5,31],[64.5,10],[76,10],[76,27],[70,27],[70,42]],
      [[63.8,79],[63.8,67],[73,59],[80,64],[84,70],[79,79]],
      [[80,12],[84,13],[82,36],[80,34]]
    ],
    lights:[[9,16,9],[31,17,8],[97,10,7],[31,60,10],[67,61,10],[49.7,71,13]],
    spots:[]
  },
  lab:{
    interactions:[
      {kind:"focus",label:"显微镜",x:31.2,y:58.5,term:"Distinguish",meaning:"辨别",soundType:"brass",
        hint:"上下拖动调焦，辨别两把钥匙的齿形差异"}
    ],
    windows:[[[28,57],[28,19],[31,9],[37,1],[62,1],[68,8],[71.5,18],[71.5,57]]],
    lights:[[50,50,21]],
    spots:[
      spot("flowers","窗边绣球",17,56,13,22,"bloom","paper"),
      spot("core","悬浮晶体",50,49,13,21,"crystal","glass"),
      spot("dial","黄铜星仪",90,17,10,17,"turn","brass"),
      spot("flask","圆底烧瓶",62.2,64,6.6,14,"settle","glass"),
    ]
  },
  dorm:{
    windows:[[[34,58],[34,23],[37,8],[42,0],[62,0],[67,8],[71,21],[71,58]]],
    lights:[[12.6,55,24]],
    spots:[
      spot("lamp","台灯",11.5,50,9,14,"glow","brass"),
      spot("sleep","小猫",80.8,66.6,11,9,"cat","fur"),
    ]
  },
  classroom:{
    windows:[[[5.5,62],[5.5,9],[9,0],[16,0],[21.8,12],[21.8,57]],
      [[27,54],[27,13],[31,5],[35,5],[39,14],[39,51]]],
    lights:[[15,32,39],[96,17,13]],
    spots:[
      spot("plant","盆栽",45,45,9.8,14,"leaf","wood"),
      spot("desk","课桌",59.6,74,15,6,"depth","wood"),
    ]
  }
};

// 只试放仍在收藏册、尚未正式铭刻的原词卡。坐标随房间走，正文随卡走。
const trials:Record<string,{target:string; hint:string; easterEgg:string; parts:string[]; trap:string}> = {
  sediment:{target:"flask",hint:"悬浮的细沙慢慢落到底部",parts:["Sed","i","ment"],trap:"i",
    easterEgg:"沉到底的是 sediment。慢慢沉下去的过程叫 sedimentation。"},
  luminous:{target:"lamp",hint:"灯罩透亮，光落在书页上",parts:["Lu","mi","nous"],trap:"ous",
    easterEgg:"灯是 luminous，灯下被照亮的书页是 illuminated。"},
  tranquil:{target:"sleep",hint:"呼吸很轻，四周安宁",parts:["Tran","quil"],trap:"qu",
    easterEgg:"听得见呼噜声，依然可以很 tranquil。这个词强调的是不受打扰的平和。"},
  flourish:{target:"plant",hint:"叶片舒展，越长越旺",parts:["Flour","ish"],trap:"ou",
    easterEgg:"Plants flourish in the sun. 换成 ideas，蓬勃生长的就成了想法。"},
  perspective:{target:"desk",hint:"从前排望向远处，近大远小",parts:["Per","spec","tive"],trap:"tive",
    easterEgg:"换个位置，看到的关系也会变。A fresh perspective 就是一个新视角。"}
};

// 只对已存在的知识做场景演绎。换卡或移动锚点时，旧提示不会跟着地点留给新卡。
const cues:Record<string,{target:string; spot:Partial<Spot>; note:Partial<Note>}> = {
  ephemeral:{target:"flowers",spot:{ritualType:"envelope",hint:"一日 · 花开即散",
    easterEgg:"留住一片花瓣，也留不住它盛开的那一秒。",recipes:[{parts:["ephemer","al"],result:"ephemeral"}]},
    note:{parts:["e","phem","er","al"],trap:"ph",origin:"hēmera 意为「一天」。想象花只开一日，刚刚盛放就散了。"}},
  "material-mof":{target:"core",spot:{ritualType:"floppy",hint:"节点 × 连杆",
    easterEgg:"空出来的地方也有用。留意框架中分子能穿过的间隙。",recipes:[{parts:["金属节点","有机配体"],result:"多孔框架"}]},
    note:{origin:"金属离子或金属簇作为节点，有机配体作连杆，配位连接成延展框架。",
      caution:"示意图仅表现连接。实际吸附和分离效果还取决于孔道、活性位点与稳定性。"}},
  resilience:{target:"dial",spot:{hint:"弯折 → 回弹",easterEgg:"能恢复，不等于从未弯折。",recipes:[{parts:["resilien","t"],result:"resilient · 有韧性的"}]},
    note:{parts:["re","sil","i","ence"],trap:"ence",origin:"re-（回）与 salire（跳）合在一起，想象受力后重新弹起。"}}
};
function cardNote(card:KnowledgeCard):Note {
  const {id,title,category,meaning,phonetic,definition,example,exampleTranslation,memoryTip,memoryAnchor:a}=card;
  const math=category==="数学"||category==="错题复盘";
  return { id,title,kind:category,meaning,phonetic,definition,example,exampleZh:exampleTranslation,
    origin:a?.firstPrincipleFormula || memoryTip, clue:a?.visualSummary,
    image:a?.rawImagePath ? (import.meta.env?.BASE_URL ?? "/") + a.rawImagePath.slice(1) : getCardIllustration(card)?.src,
    ...(math ? {formula:definition.split("||"),steps:memoryTip.split("\n").slice(0,2),derivation:example} : {}) };
}
export function makeRoom(space:Space, cards:KnowledgeCard[]):Room {
  const known = !space.referenceImagePath && Object.hasOwn(rooms,space.id) ? rooms[space.id] : undefined;
  const set = known ?? {windows:[],lights:[[50,46,32]],spots:[]};
  const spots:Spot[]=[];
  const linked = cards.filter(c=>c.memoryAnchor?.spaceId===space.id).sort((a,b)=>a.memoryAnchor!.order-b.memoryAnchor!.order);
  for (const [i,card] of linked.entries()) {
    const a=card.memoryAnchor!;
    const cue=Object.hasOwn(cues, card.id) ? cues[card.id] : undefined;
    const original=cue && set.spots.find(p=>p.id===cue.target);
    const point = original || spot("anchor-"+card.id,a.locusName,16+(i%4)*22,
      100*(Math.floor(i/4)+1)/(Math.ceil(linked.length/4)+1),7,11,"book","paper");
    spots.push({...point,...cue?.spot,locus:a.locusName,card:{...cardNote(card),...cue?.note}});
  }
  for (const [id,{target,hint,easterEgg,parts,trap}] of Object.entries(trials)) {
    const point=set.spots.find(p=>p.id===target);
    if(!point)continue;
    const card=cards.find(c=>c.id===id && !c.memoryAnchor && !c.anchorHistory?.length && c.category==="词语秘典" && c.title.trim().toLowerCase()===id);
    if(card)spots.push({...point,preview:true,hint,easterEgg,card:{...cardNote(card),parts,trap}});
  }
  return {id:space.id,name:space.name,image:roomArt(space),windows:set.windows,lights:set.lights,spots,interactions:known?.interactions};
}
export function makePalace(palace:PalaceState,cards:KnowledgeCard[]) {
  return palace.spaces.map(s=>makeRoom(s,cards));
}
export function hitStep(previous:{id:string;count:number;time:number},id:string,time:number) {
  return {id,time,count:previous.id===id && time-previous.time<1250 ? Math.min(previous.count+1,6) : 1};
}
export function position(x:number,y:number):XY {
  const limit=(v:number)=>Math.max(0,Math.min(100,Math.round(v*100)/100));
  return {x:limit(x),y:limit(y)};
}
