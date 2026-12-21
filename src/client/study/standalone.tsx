import {createRoot} from "react-dom/client";
import Study from "./Study";
import type { Room } from "./palaceData";

declare const PALACE_DATA: Room[];
const media:Record<string,string>=JSON.parse(document.getElementById("pc-images")!.textContent!);
const asset=(src:string)=>Object.hasOwn(media,src)?media[src]:src;
const rooms=PALACE_DATA.map(r=>({...r,image:asset(r.image),spots:r.spots.map(s=>({
  ...s,card:s.card&&{...s.card,image:s.card.image&&asset(s.card.image)}
}))}));
createRoot(document.getElementById("pc-app")!).render(<Study rooms={rooms} start={location.hash.slice(1)}/>);
