import { SceneArt } from "./SceneArt";
import { PixelIcon } from "./PixelIcon";
import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  GripVertical,
  Plus,
} from "lucide-react";
import type { Space } from "../../shared/types";
import type { StateSnapshot } from "../../server/storage/store";
import { playCardSfx, playChime } from "../audio/cardSounds";
import { json, request } from "../data/localState";
import { Modal } from "./Modal";

import { moveToTarget } from "../domain/moveToTarget";
import { makeRoom } from "../study/palaceData";
import { roomArt } from "../data/palaceArt";
import { RoomLife, Skyline } from "./SceneLife";

type Run = (task: () => Promise<StateSnapshot>) => Promise<void>;

export function PalaceGallery({ state, onDraw, onStudy, notify, run }: {
  onDraw: () => void;
  state: StateSnapshot;
  onStudy: (id:string) => void;
  notify: (message: string) => void;
  run: Run;
}) {
  const [editor, setEditor] = useState<{ space: Space; revision: string }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { spaces } = state.palace;
  const anchoredTotal = state.library.cards.filter(card => !!card.memoryAnchor).length;
  function createSpace() {
    setError("");
    setEditor({ space: { id: crypto.randomUUID(), name: "", description: "", loci: [] }, revision: state.palaceRevision });
  }

  async function operate(task: () => Promise<void>, success?: string) {
    setBusy(true);
    setError("");
    try { await task(); if (success) notify(success); }
    catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  }

  function saveSpace(next: Space, revision: string) {
    return operate(async () => {
      await run(() => request<StateSnapshot>("/api/palace/spaces", json("PUT", [...spaces, next], revision)));
      setEditor(undefined);
      onStudy(next.id);
    }, "空间已保存");
  }

  return (
    <section className="palace-page">
      {error && !editor && <p className="storage-warning" role="alert">{error}</p>}
      <header className="palace-horizon">
        <div className="sky-window">
          <div className="panorama">
            <Skyline/>
            {!!spaces.length && (
              <button className="traveller" aria-label="跟随旅人随机探访" onClick={() => {
                playChime("quest");
                onStudy(spaces[Math.floor(Math.random()*spaces.length)].id);
              }}>
                <b aria-hidden="true">!</b><span>随机探访</span>
              </button>
            )}
            {!!state.library.cards.length && (
              <button className="secret-star" onClick={onDraw} aria-label="偶遇一张藏品">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path fill="currentColor" d="M7 0h2v4h2v2h2v1h3v2h-3v1h-2v2H9v4H7v-4H5v-2H3V9H0V7h3V6h2V4h2Z"/>
                  <path fill="#fffbe7" d="M7 4h2v3h3v2H9v3H7V9H4V7h3Z"/>
                </svg>
                <span>偶遇一张藏品</span>
              </button>
            )}
          </div>
        </div>
        <div className="museum-width">
          <div className="atlas-caption"><i />MEMORY PALACE</div>
          <h1>记忆殿堂</h1>
          <div className="atlas-stats">
            <span><b>{spaces.length}</b>空间</span>
            <span><b>{anchoredTotal}</b>锚点</span>
            <span><b>{state.library.cards.length}</b>藏品</span>
          </div>

        </div>
      </header>
      <div className="museum-width">
        <section className="space-index" aria-label="记忆空间">
          <div className="atlas-heading">
            <h2>我的殿堂</h2>
            <div className="palace-actions">
              {!!spaces.length && <button className="button study-door" onClick={()=>onStudy(spaces[0].id)}><PixelIcon name="lamp" size={21}/>进入殿堂</button>}
              <button className="text-action" onClick={createSpace}><Plus size={18} />新建空间</button>
            </div>
          </div>
          <SpaceGrid state={state} busy={busy} onSpace={onStudy} onMove={(next, revision) => {
            void operate(async () => {
              await run(() => request<StateSnapshot>("/api/palace/spaces", json("PUT", next, revision)));
              playCardSfx("drop");
            }, "殿堂顺序已保存");
          }}/>
          {!spaces.length && <p className="quiet">从每天经过的房间开始，按行走顺序添加地点桩。</p>}
        </section>
      </div>

      {editor && (
        <SpaceEditor
          initial={editor.space}
          error={error}
          busy={busy}
          onSave={next => void saveSpace(next, editor.revision)}
          onClose={() => { setError(""); setEditor(undefined); }}
        />
      )}
    </section>
  );
}

function SpaceGrid({ state, busy, onSpace, onMove }: {
  state: StateSnapshot;
  busy: boolean;
  onSpace: (id: string) => void;
  onMove: (spaces: Space[], revision: string) => void;
}) {
  const { spaces } = state.palace;
  const canMove = !busy && spaces.length > 1;
  function caption(item:Space){
    const actions=!item.loci.length && makeRoom(item,[]).interactions;
    if(actions&&actions.length)return <>{actions.length} 个知识机关<i />{actions.slice(0,2).map(a=>a.kind==="focus"?a.term:a.tag).join(" · ")}</>;
    return <>{item.loci.length} 个地点桩<i />{state.library.cards.filter(c => c.memoryAnchor?.spaceId === item.id).length} 个锚点</>;
  }
  const [drag, setDrag] = useState<{ id: string; revision: string }>();
  const [over, setOver] = useState<string>();
  const didDrag = useRef(false);

  function lift(id: string) {
    didDrag.current = true;
    setDrag({ id, revision: state.palaceRevision });
    playCardSfx("lift");
  }
  function clear() {
    setDrag(undefined);
    setOver(undefined);
  }
  function drop(id?: string) {
    clear();
    const from = spaces.find(s => s.id === drag?.id);
    const to = spaces.find(s => s.id === id);
    if (canMove && drag && from && to && from !== to) onMove(moveToTarget(spaces, from, to), drag.revision);
  }
  function atPoint(x: number, y: number) {
    return document.elementFromPoint(x, y)?.closest<HTMLElement>(".space-tile")?.dataset.spaceId;
  }

  return <div className="space-grid" aria-busy={busy}>
    {spaces.map((item, index) => (
      <button key={item.id} className="space-tile" aria-label={"进入" + item.name}
        data-space-id={item.id} draggable={canMove}
        data-drag={drag && (drag.id === item.id ? "moving" : over === item.id ? "target" : undefined)}
        title={canMove ? "拖动排序，或按 Alt + 方向键移动" : undefined}
        onPointerDownCapture={() => { didDrag.current = false; }}
        onClick={event => {
          if (didDrag.current && event.detail) return;
          playCardSfx("touch");
          onSpace(item.id);
        }}
        onDragStart={event => {
          if (!canMove || drag) return event.preventDefault();
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", item.id);
          lift(item.id);
        }}
        onDragOver={event => {
          if (!drag) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setOver(item.id);
        }}
        onDragLeave={() => setOver(undefined)}
        onDragEnd={clear}
        onDrop={event => { event.preventDefault(); drop(item.id); }}
        onKeyDown={event => {
          if (!canMove || !event.altKey || event.repeat) return;
          const offset = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
          if (!offset) return;
          event.preventDefault();
          const target = spaces[index + offset];
          if (target) onMove(moveToTarget(spaces, item, target), state.palaceRevision);
        }}>
        <span className="space-view">
          <SceneArt src={roomArt(item)} width={288}/>
          {!item.referenceImagePath && <RoomLife room={item.id}/>}
          {canMove && <span className="space-grip" aria-hidden="true"
            onPointerDown={event => {
              if (event.pointerType === "mouse" || !event.isPrimary) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              lift(item.id);
            }}
            onPointerMove={event => {
              if (drag && event.currentTarget.hasPointerCapture(event.pointerId)) setOver(atPoint(event.clientX, event.clientY));
            }}
            onPointerUp={event => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) drop(atPoint(event.clientX, event.clientY));
            }}
            onPointerCancel={clear}>
            <GripVertical size={22}/>
          </span>}
        </span>
        <span className="space-caption">
          <strong>{item.name}</strong>
          <small>{caption(item)}</small>
          <ArrowRight size={21} />
        </span>
      </button>
    ))}
  </div>;
}

function SpaceEditor({ initial, onSave, onClose, busy, error }: {
  initial: Space;
  onSave: (space: Space) => void;
  onClose: () => void;
  busy: boolean;
  error: string;
}) {
  const [space, setSpace] = useState(initial);
  function move(index: number, by: number) {
    const loci = [...space.loci];
    [loci[index], loci[index + by]] = [loci[index + by], loci[index]];
    setSpace({ ...space, loci });
  }
  function update(index: number, field: "name" | "description", value: string) {
    setSpace({ ...space, loci: space.loci.map((locus, i) => i === index ? { ...locus, [field]: value } : locus) });
  }
  return (
    <Modal title="新建空间" onClose={onClose}>
      <form className="form-content palace-form" onSubmit={event => { event.preventDefault(); onSave(space); }}>
        <h2>新建空间</h2>
        <label>空间名称<input required value={space.name} onChange={e => setSpace({ ...space, name: e.target.value })} /></label>
        <label>空间氛围与感官线索<textarea value={space.description} onChange={e => setSpace({ ...space, description: e.target.value })} /></label>
        <h3>单向地点桩路线</h3>
        {space.loci.map((locus, index) => (
          <fieldset className="palace-locus-edit" key={locus.id}>
            <legend>{String(index + 1).padStart(2, "0")} · 地点桩</legend>
            <label>名称<input required value={locus.name} onChange={e => update(index, "name", e.target.value)} /></label>
            <label>环境细节<input value={locus.description} onChange={e => update(index, "description", e.target.value)} /></label>
            <div className="palace-actions">
              <button type="button" className="button" aria-label="上移地点桩" disabled={!index} onClick={() => move(index, -1)}><ArrowUp size={15} /></button>
              <button type="button" className="button" aria-label="下移地点桩" disabled={index === space.loci.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15} /></button>
              <button type="button" className="button danger" onClick={() => setSpace({ ...space, loci: space.loci.filter(item => item.id !== locus.id) })}>移除地点桩</button>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          className="button"
          onClick={() => setSpace({
            ...space,
            loci: [...space.loci, { id: crypto.randomUUID(), name: "", description: "", order: space.loci.length + 1 }],
          })}
        >
          <Plus size={15} />添加地点桩
        </button>
        {error && <p role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>取消</button>
          <button className="button primary palace-gold-btn" disabled={busy}>保存空间</button>
        </div>
      </form>
    </Modal>
  );
}
