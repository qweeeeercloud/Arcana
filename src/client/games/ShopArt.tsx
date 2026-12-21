import { useState } from "react";
import { PixelIcon } from "../components/PixelIcon";
import { SceneArt } from "../components/SceneArt";
import { playChime } from "../audio/cardSounds";
import { selected, type Ware } from "./wares";
import { usePost } from "../secrets/PostOffice";

// Each row is half a sprite, from the left edge to the centre seam.
function portrait(rows: string[], colors: Record<string,string>) {
  const byColor = new Map<string,string>();
  rows.forEach((row,y) => [...row].forEach((key,x) => {
    if (key === ".") return;
    const color = colors[key] ?? "#1f2848";
    byColor.set(color, (byColor.get(color) ?? "") + "M"+x+" "+y+"h1v1h-1Z");
  }));
  const half = [...byColor].map(([color,d]) => <path key={color} fill={color} d={d}/>);
  const width = Math.max(...rows.map(row=>row.length)) * 2;
  return <svg aria-hidden="true" viewBox={`0 0 ${width} ${rows.length}`} shapeRendering="crispEdges">
    {half}<g transform={`translate(${width} 0) scale(-1 1)`}>{half}</g>
  </svg>;
}

// Clip just the white margin of the original sprite, keeping the light pixels in the face.
export const merchant = <svg aria-hidden="true" viewBox="0 0 121 130">
  <defs>
    <clipPath id="merchant-silhouette">
      <path d="M31 0H90V4H94V31H103V36H117V40H121V49H108V67H103V72H99V81H103V85H108V99H112V121H108V126H103V130H94V126H85V130H76V121H72V126H45V130H36V126H27V130H13V126H9V94H13V85H18V81H22V72H18V67H13V49H0V40H4V36H18V31H27V4H31Z"/>
    </clipPath>
  </defs>
  <image href="/art/pixel/mr-m.png" width="121" height="130" clipPath="url(#merchant-silhouette)" imageRendering="pixelated"/>
</svg>;

const fur = {w:"#fff6d9",p:"#ff9b90",g:"#ffbc3d"};
const friends = {
  fox: portrait([".##.....",".#o#....",".#oo####",".#pwoooo",".#pooooo",".#ooooow","#oo##oow","#ww##www","#wpwww##",".#wwwww#","..##www#","..#o####",".#oowwww",".#oo#www","..######"],{...fur,o:"#f88334"}),
  rabbit: portrait(["..##....",".#ww#...",".#wp#...",".#wp#...",".#wp####",".#wwwwww","#wwwwwww","#ww##www","#ww##www","#wppwww#",".#wwwwww","..######","..#wwppp",".#ww#www",".#######"],fur),
  frog: portrait(["..###...",".#afa###","#afwwwaa","#aw##wwa","#aw##wwa","#aaaaaaa","#appwww#",".#wwwwww","..######","..#awwww",".#aa#www","#aaa#www",".#######"],{...fur,a:"#60be74",f:"#c0ee6f"}),
  penguin: portrait(["...#####","..#abbbb",".#abbbbb",".#bwwwbb",".#wwwwww","#bww##ww","#bww##wg","#bwpwwwg",".#bwwwww","..#b####",".#bwwggw","#bbwwwww","#b#wwwww",".##gg###","..###..."],{...fur,a:"#628bc1",b:"#344875"}),
  owl: portrait([".#......",".##..###",".#b##bbb",".#bbgwwb","#bbgwwwg","#bgw##ww","#bgw##ww","#bbgwwwg",".#bbgggg","..#bwbbb",".#bbwbbw",".#bbwwwb","..##bwww","...#gg##","...###.."],{...fur,b:"#b26d43"}),
  cat: portrait([".##.....",".#b#....",".#bb####",".#ppbabb",".#bbabbb","#bbbbbbb","#bbggbbb","#bbggbbb","#bpbbbbw",".#bbbbbb","..##bbbb","..#r####",".#bbrbgg",".#bb#bbb","..######"],{...fur,a:"#7581ad",b:"#454568",r:"#ec5949"}),
  panda: portrait(["..###...",".#bbb###","#bbb#www","#bb#wwww",".##wwwww",".#ww###w","#ww#bwb#","#ww#bbb#","#wwwwww#","#wppwwww",".#wwwwww","..######",".#bbwbww",".#bb#www","..######"],{...fur,b:"#3e4866"}),
  bear: portrait([".###....","#bbb####","#bpgbbbb","#bggbbbb",".#bbbbbb","#bbb##bb","#bbb##ww","#bppwww#","#bbwwwww",".#bbwwww","..######",".#bbgggg",".#bb#gbg","..######"],{...fur,b:"#cc7a3c"}),
  slime: portrait([".......#","......#a","....##aa","..##aaww",".#awwwaa",".#awaaaa","#aaa##aa","#aaa##aa","#appaaa#","#baaaaaa",".#bbbbbb","..######"],{...fur,a:"#56cfec",b:"#528ff4"}),
};

export function ItemArt({ item }: {item: Ware}) {
  if (item.slot === "buddy") return item.id === "solo" ? <PixelIcon name="flag"/> : friends[item.id];
  if (item.slot === "theme") return <span className="set-view" style={{filter:item.filter}}>
    <SceneArt src={"/art/pixel/"+item.scene+".webp"} width={item.scene === "palace" || item.scene === "library" ? 384 : 256}/></span>;
  if (item.slot === "tune") return <svg aria-hidden="true" viewBox="0 0 24 24" shapeRendering="crispEdges">
    <path fill="#203557" d="M8 5h5V3h5V2h4v16h-2v2h-5v-2h-2v-4h2v-2h3V8h-3v1h-3v11h-2v2H4v-2H2v-4h2v-2h4Z"/>
    <path fill={item.color} d="M9 6h5V4h6v12h-1V6h-4v1h-4v11H9ZM4 16h6v4H4zm11-2h5v4h-5Z"/>
    <path fill="#ffbd49" d="M3 4h2v2h2v2H5v2H3V8H1V6h2Z"/>
  </svg>;
  return <PixelIcon name={item.id}/>;
}

export function Buddy({ id }: { id: keyof typeof friends }) {
  const send = usePost();
  const [talk, setTalk] = useState(false);
  const friend = selected("buddy", id);
  return <button className="arcade-friend" aria-label={"和"+friend.title+"打招呼"} aria-pressed={talk}
    onClick={() => {
      setTalk(!talk);
      if (!talk) playChime("quest");
      else send(({ fox:"shelf", rabbit:"shelf", frog:"music", penguin:"sky", owl:"lab", cat:"cinema",
        panda:"legend", bear:"gallery", slime:"arcade" } as const)[id]);
    }}>
    {talk && <span>{friend.call}</span>}{friends[id]}
  </button>;
}
