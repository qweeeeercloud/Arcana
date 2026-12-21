// 原画 1671 × 941。物件固定在图中，只有绑定了知识的物件才接收操作。
function place(label:string,cx:number,cy:number,w:number,h:number){
  return {label,x:cx/16.71,y:cy/9.41,w:w/16.71,h:h/9.41};
}
export const furniture={
  machine:place("降幂计算机",763,687,152,102),
  keyBook:place("金钥匙书",928,687,139,102),
  hourglass:place("沙漏",91,368,54,91), abacus:place("算盘",421,173,99,70),
  globe:place("地球仪",446,274,86,99), books:place("青色书函",248,154,85,88),
  mobile:place("悬挂多面体",1012,192,122,169), telescope:place("望远镜",1254,354,158,176),
  chime:place("风铃",1304,186,54,145), sphere:place("浑天仪",1517,136,76,73),
  go:place("棋盘",1483,464,139,49), ink:place("砚台",1607,471,86,46),
  brushes:place("笔筒",1405,394,50,84), scrolls:place("卷轴筒",49,803,91,150),
  book:place("摊开的书",419,777,148,74), tea:place("茶杯",512,745,36,31),
  bonsai:place("银杏盆景",579,686,93,149), puzzle:place("七巧板",1209,834,194,98),
  ruler:place("三角尺",1376,855,110,61), scroll:place("图卷",1368,791,112,60),
  gourd:place("葫芦",1488,706,89,120), chest:place("锁箱",1601,774,104,88),
  persimmon:place("柿子树",1592,645,115,158)
};
export const drawers=Array.from({length:16},(_,i)=>
  place("格柜 "+(i+1),1485+46.5*(i%4),300+37.5*Math.floor(i/4),42,34));

// 仅适用于 A² = 2A + I。把 (aA + bI)A 中的每份 A² 换成 2A + I。
export function lower(a:number,b:number){
  return {a:2*a+b,b:a};
}
