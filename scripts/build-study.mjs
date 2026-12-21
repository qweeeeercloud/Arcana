import {build} from "esbuild";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {makePalace} from "../src/client/study/palaceData.ts";

const read=async path=>JSON.parse(await readFile(path,"utf8"));
const rooms=makePalace(await read("data/palace.json"),(await read("data/library.json")).cards);
if(!rooms.length) throw Error("请先创建至少一个房间");
const dataURL=async(path,mime)=>"data:"+mime+";base64,"+(await readFile(path)).toString("base64");
const images={};
for(const r of rooms)for(const src of [r.image,...r.spots.map(p=>p.card?.image)]){
  if(!src||Object.hasOwn(images,src))continue;
  const match=src.match(/^\/(art|assets)\/[a-zA-Z0-9_\-/]+\.(jpg|webp|png)$/u);
  if(!match)continue;
  images[src]=await dataURL((match[1]==="assets"?"data":"public")+src,"image/"+(match[2]==="jpg"?"jpeg":match[2]));
}
const {outputFiles}=await build({entryPoints:["src/client/study/standalone.tsx"],jsx:"automatic",bundle:true,
  minify:true,platform:"browser",target:"es2022",outdir:"output",write:false,legalComments:"inline",
  define:{"import.meta.env.BASE_URL":'"/"',"process.env.NODE_ENV":'"production"'}});
const code=ext=>outputFiles.find(f=>f.path.endsWith(ext)).text;
const font=await dataURL("public/fonts/fusion/fusion-pixel-12px-proportional-zh_hans.ttf.woff2","font/woff2");
const license=(await readFile("public/fonts/fusion/OFL.txt","utf8")).replaceAll("--","–");
const safe=value=>JSON.stringify(value,null,2).replaceAll("<","\\u003c");
const html=`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Arcana</title>
<link rel="icon" type="image/png" href="${await dataURL("public/pixel-a-192.png","image/png")}">
<script>
// 编辑下面的场景数组。image 可引用文件末尾内嵌的原图或自定义路径。
// spots 中 x、y 是物件中心相对底图的百分比，w、h 是响应区域宽高百分比，links 指向相关物件 id。
// gesture 决定动作，soundType 决定材质音色，ritualType 可选 none、envelope、floppy。
// interactions 是独立的地图机关，和卡牌无关。spots 中 preview 为 true 的试放词可在图鉴中收起。
// 词卡用 parts 和 trap，数学用 formula 数组，错题用 steps 和 derivation，文献用 image 与 caution。
// recipes 中的 parts 是可拖动零件，result 为组合结果。灯光用 lights，窗区用 windows 多边形。
const PALACE_DATA = ${safe(rooms)};
</script>
<style>@font-face{font-family:"Fusion Pixel";src:url("${font}") format("woff2");font-display:swap}
body{margin:0;background:#202e48}${code(".css")}</style></head>
<body><div id="pc-app"></div>
<script type="application/json" id="pc-images">${safe(images)}</script>
<script>${code(".js").replace(/<\/script/gi,"<\\/script")}</script>
<!-- Fusion Pixel Font
${license} -->
</body></html>`;
await mkdir("output",{recursive:true});
const out="output/ARCANA-像素自习室.html";
await writeFile(out,html);
console.log(out,rooms.length,"间房间",rooms.flatMap(r=>r.spots).length,"个词条物件",rooms.flatMap(r=>r.interactions??[]).length,"个独立机关");
