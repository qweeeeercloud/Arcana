import { describe, expect, it } from "vitest";
import { achievements, withBestScores, type Finish } from "../src/client/games/achievements";
import { initial, parseBag, updateBag, type Satchel } from "../src/client/games/satchel";
import { letters } from "../src/client/secrets/letters";

const finish = (bag: Satchel, clear: Finish) => updateBag(bag, { award:3, finish:clear });
const earned = (bag: Satchel) => achievements(bag).filter(e => e.prize);

describe("achievement book", () => {
  it("withholds all titles, guidance, icons and identifiers until earned", () => {
    const items = achievements(initial);
    expect(items.length).toBe(100);
    expect(items.every(item => item.prize === null && Object.keys(item).length === 2)).toBe(true);
    expect(earned(updateBag(initial, {award:9}))).toHaveLength(0);
    const visited = updateBag(updateBag(initial, { find:"lab" }), {receive:5});
    expect(earned(visited)).toHaveLength(2);
    expect(earned(visited)[1].prize).toMatchObject({title:letters[4][1],code:5});
    expect(earned(updateBag(visited,{receive:5+letters.length}))).toEqual(earned(visited));
    expect(earned(parseBag(JSON.stringify(visited)))).toEqual(earned(visited));
  });

  it("backfills only what legacy scores prove, preserving the wallet", () => {
    const scores = new Map([
      ["arcana.best.match.3","4"],["arcana.best.match.6","6"],
      ["arcana.best.corridor.lab-night.3.back.blind","0"],
      ["arcana.best.match.4","2"],["arcana.best.match.5",""],["arcana.best.corridor.bad.1","0"],
      ["arcana.best.corridor.lab.3","-1"],["arcana.best.echo","7"],["unrelated","3"],
    ]);
    const old = { length:scores.size, key:(i:number) => [...scores.keys()][i], getItem:(key:string) => scores.get(key) ?? null };
    const bag = updateBag(initial,{award:42});
    const next = withBestScores(bag,old);
    expect(next).toEqual({...bag, feats:["match","perfect","pairs3","pairs6","backBlind","flawless"]});
    expect(withBestScores(next,old)).toBe(next);
    expect(earned(next)).toHaveLength(7);
    expect(parseBag(JSON.stringify({...bag, feats:["unknown",0,"match","match"]})).feats).toEqual(["match"]);
  });

  it("separates retry and unassisted runs and keeps one badge per achievement", () => {
    const assisted = finish(initial, {key:"match.6",score:6,assisted:true});
    expect(earned(assisted)).toHaveLength(3);
    const clean = finish(assisted, {key:"match.6",score:6,assisted:false});
    expect(earned(clean)).toHaveLength(4);
    const again = finish(clean, {key:"match.6",score:6,assisted:false});
    expect(earned(again)).toEqual(earned(clean));
    expect(again.gold).toBe(9);
    const retry = finish(again,{key:"match.2",score:5,retry:true});
    expect(earned(retry)).toHaveLength(5);
    expect(earned(finish(retry,{key:"corridor.my-room.3.back.blind",score:0,assisted:true}))).toHaveLength(9);
  });

  it("can complete every category and reload a full collection", () => {
    let bag = initial;
    for (const size of [3,4,6]) bag = finish(bag, {key:"match."+size,score:size,assisted:false});
    bag = finish(bag, {key:"match.2",score:2,retry:true});
    for (const suffix of ["", ".back", ".blind", ".back.blind"]) {
      bag = finish(bag, {key:"corridor.lab.3"+suffix,score:0,assisted:false});
    }
    for (const id of ["lab","dorm","classroom","sky","books","airmail","kitten","constellation"]) {
      bag = updateBag(bag,{find:id});
    }
    for (let i=1;i<=letters.length;i++) bag = updateBag(bag,{receive:i});
    const result = earned(parseBag(JSON.stringify(bag)));
    expect(result).toHaveLength(100);
    expect(new Set(result.map(e=>e.prize?.title)).size).toBe(result.length);
  });
});
