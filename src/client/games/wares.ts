export const labels = { supply: "道具", design: "徽章", buddy: "玩伴", theme: "布景", tune: "乐曲" };
const goods = [
  { slot:"supply", id:"lamp", title:"引路灯", cost:2, info:"点亮一对相配的牌。" },
  { slot:"buddy", id:"fox", title:"橘子狐", cost:8, info:"尾巴扫过的地方，总有柑橘的香气。", call:"再走一站吧！" },
  { slot:"design", id:"gem", title:"星辉水晶", cost:9, info:"从夜空里敲下来的一角，翻面时请轻一点。" },
  { slot:"theme", id:"dusk", title:"落日窗台", cost:10, info:"云海染上杏色，给赶路的人留一盏灯。", scene:"dorm", filter:"none", colors:["#ffd5ba","#ffeab4"] },
  { slot:"tune", id:"march", title:"云上巡游", cost:6, info:"踩着小鼓点，跟飞船一起返航。", notes:[392,523,523,659,784,1047,784,1047], color:"#f16f59" },
  { slot:"design", id:"berry", title:"野莓糖", cost:4, info:"一颗不会融化的糖，藏在图鉴的背面。" },
  { slot:"supply", id:"glass", title:"时光沙漏", cost:3, info:"查看全部牌面，持续 5 秒。" },
  { slot:"buddy", id:"frog", title:"荷叶蛙", cost:5, info:"一位小小的气象员，今天也期待下雨。", call:"呱！晴转幸运！" },
  { slot:"design", id:"moon", title:"晚安月", cost:7, info:"攒够一晚的月光，就能把梦照亮。" },
  { slot:"theme", id:"study", title:"碧空书阁", cost:12, info:"蓝色书脊排成一片海，等你启航。", scene:"library", filter:"none", colors:["#c9ddff","#dbd3ff"] },
  { slot:"buddy", id:"penguin", title:"小礼服", cost:9, info:"每场比赛都穿正装出席的企鹅。", call:"向冠军致意！" },
  { slot:"supply", id:"quill", title:"回溯羽", cost:1, info:"消去本局已记的 1 次失误，保留错配复习记录。" },
  { slot:"design", id:"paw", title:"猫的脚印", cost:16, info:"掌柜曾在刚刷好漆的柜台上见过它。" },
  { slot:"supply", id:"magnet", title:"磁力环", cost:4, info:"自动配好一对牌。优先配对已翻开的牌。" },
  { slot:"tune", id:"rain", title:"玻璃雨", cost:5, info:"高低错落的雨点敲在天窗上。", notes:[1175,880,988,659,784,587,784], color:"#3c9df5" },
  { slot:"theme", id:"garden", title:"薄荷课间", cost:8, info:"窗外的树影在黑板上写下了夏天。", scene:"classroom", filter:"none", colors:["#bfeeda","#ffedb7"] },
  { slot:"buddy", id:"rabbit", title:"棉花兔", cost:7, info:"耳朵竖起来，就能听到云朵的脚步。", call:"听到了，是好消息！" },
  { slot:"design", id:"potion", title:"汽水瓶", cost:6, info:"薄荷味的气泡，被封存在夏天。" },
  { slot:"buddy", id:"owl", title:"夜读鸮", cost:12, info:"图书馆的值夜员，擅长在半夜想起答案。", call:"咕，慢慢想。" },
  { slot:"design", id:"palace", title:"白石城", cost:11, info:"掌心里的城堡，正好住下一段回忆。" },
  { slot:"theme", id:"scope", title:"观星台", cost:14, info:"星图、蓝晶石，还有一台向天的望远镜。", scene:"lab", filter:"none", colors:["#bedcff","#ffdabd"] },
  { slot:"tune", id:"waltz", title:"花园舞会", cost:8, info:"三步一转，裙摆拂过盛开的绣球花。", notes:[523,659,784,587,698,880,659,784,1047], color:"#ae7adf" },
  { slot:"design", id:"sprout", title:"发芽日", cost:3, info:"每天认得一点点，也能长出整座森林。" },
  { slot:"buddy", id:"panda", title:"芝麻团", cost:14, info:"总是把竹子削成书签，分给新朋友。", call:"先歇一口茶？" },
  { slot:"design", id:"games", title:"老街机", cost:8, info:"投进一枚硬币，回到放学后的街角。" },
  { slot:"theme", id:"lavender", title:"紫藤暮色", cost:16, info:"东边的云变成丁香色，桥那边的晚钟响了。", scene:"palace", filter:"hue-rotate(55deg) saturate(1.2)", colors:["#ecd2ff","#ffcfdc"] },
  { slot:"tune", id:"bass", title:"地下月台", cost:7, info:"一声低低的汽笛，末班列车载着满兜金币进站。", notes:[196,294,392,330,262,294,392,523], color:"#569494" },
  { slot:"buddy", id:"slime", title:"苏打冻", cost:6, info:"弹性极佳，落在云上会弹得更高。", call:"啵啵！再来一局！" },
  { slot:"design", id:"cup", title:"金冠杯", cost:18, info:"给每一位肯从头再来的冠军。" },
  { slot:"buddy", id:"cat", title:"墨水猫", cost:10, info:"只要书摊开，它就知道该坐在哪儿。", call:"喵，这页我会。" },
  { slot:"design", id:"mail", title:"远方来信", cost:5, info:"来自明天的你，封口还留着红色火漆。" },
  { slot:"theme", id:"frost", title:"冰糖清晨", cost:15, info:"初雪落在树梢上，教室静得只听得见粉笔声。", scene:"classroom", filter:"hue-rotate(155deg) saturate(.65) brightness(1.12)", colors:["#c6f5fa","#e1dbff"] },
  { slot:"tune", id:"spark", title:"焰火大会", cost:12, info:"一串飞快的八音，像焰火在云层上炸开。", notes:[330,494,659,988,1319,988,1319,1568], color:"#ee9a24" },
  { slot:"buddy", id:"bear", title:"蜂蜜熊", cost:16, info:"口袋里装着两勺蜜，一勺留给赢了的你。", call:"今天也很甜！" },
  { slot:"design", id:"favorites", title:"愿望星", cost:10, info:"轻轻碰一下，许愿的那一刻就定格了。" },
  { slot:"tune", id:"night", title:"晚安曲", cost:9, info:"配好最后一对，月亮也该休息了。", notes:[784,659,587,523,392,494,523], color:"#747de2" },
  { slot:"design", id:"trail", title:"晨星", cost:0, info:"最初的星光与书页，各自照亮一边。" },
  { slot:"buddy", id:"solo", title:"独自旅行", cost:0, info:"让玩伴回店里小憩，随时可以接回来。", call:"" },
  { slot:"theme", id:"sky", title:"晨光云桥", cost:0, info:"最初的晴天，天空蓝和奶油黄。", scene:"palace", filter:"none", colors:["#c7e2ff","#ffe4a7"] },
  { slot:"tune", id:"classic", title:"凯旋", cost:0, info:"经典的四声上行，旅途圆满。", notes:[523,659,784,1047], color:"#e19f3c" },
] as const;
export type Ware = typeof goods[number];
export type Slot = Ware["slot"];
export type InSlot<T extends Slot> = Extract<Ware, {slot:T}>;
export const wares: readonly Ware[] = goods;
export const supplies = wares.filter(item => item.slot === "supply");
export function selected<T extends Slot>(slot: T, id: string) {
  return wares.find(item => item.slot === slot && item.id === id) as InSlot<T>;
}
