import { useEffect, useRef, useState, type Touch } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ImageOff } from "lucide-react";
import type { PalaceBatch } from "../../shared/types";
import { recallClue } from "../domain/recall";
import { Modal } from "./Modal";
import "../scene-walk.css";

export function SceneWalk({ batch, start, onClose }: {
  batch: PalaceBatch;
  start: number;
  onClose: () => void;
}) {
  const count = batch.stations.length;
  const [position, setPosition] = useState(start);
  const [hidden, setHidden] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const walk = useRef<HTMLElement>(null);
  const touch = useRef<Touch | null>(null);
  const index = Math.max(0, Math.min(position, count - 1));
  const station = batch.stations[index];
  const clue = station && recallClue(batch.spaceName, station);
  const image = [hidden ? undefined : station?.hudImagePath, clue?.image]
    .find(src => src && !failed.includes(src));

  useEffect(() => {
    const dialog = walk.current?.closest("dialog");
    function move(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      setPosition(index + (event.key === "ArrowLeft" ? -1 : 1));
    }
    dialog?.addEventListener("keydown", move);
    return () => dialog?.removeEventListener("keydown", move);
  }, [index]);

  return (
    <Modal title="展厅漫游" onClose={onClose} wide>
      <section className="scene-walk" ref={walk}>
        <div className="walk-stage"
          onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
          onTouchEnd={e => {
            const from = touch.current;
            touch.current = null;
            if (!from || e.touches.length) return;
            const to = e.changedTouches[0];
            const dx = to.clientX - from.clientX;
            if (Math.abs(dx) > Math.max(42, Math.abs(to.clientY - from.clientY) * 1.4)) {
              setPosition(index + (dx < 0 ? 1 : -1));
            }
          }}>
          {image ? (
            <img key={image} src={image} alt={clue.scene} draggable={false}
              onError={() => setFailed(list => [...list, image])} />
          ) : (
            <div className="walk-empty">
              <ImageOff size={24} />
              {clue ? clue.scene || "暂无场景图" : "展厅还没有站点"}
            </div>
          )}
        </div>
        {station && (
          <div className="walk-caption">
            <div className="walk-copy" aria-live="polite" aria-atomic="true">
              <h2>{hidden ? clue.location : station.locusName + " · " + station.keyword}</h2>
              {!hidden && station.firstPrincipleFormula && <p>{station.firstPrincipleFormula}</p>}
            </div>
            <nav aria-label="漫游控制">
              <button className="walk-hints" onClick={() => setHidden(!hidden)}>
                {hidden ? <Eye size={17} /> : <EyeOff size={17} />}
                {hidden ? "显示提示" : "隐藏提示"}
              </button>
              <button aria-label="上一站" aria-keyshortcuts="ArrowLeft" aria-disabled={!index}
                onClick={() => setPosition(index - 1)}><ArrowLeft size={20} /></button>
              <div className="walk-position">
                <span>{index + 1} / {count}</span>
                <progress value={index + 1} max={count} aria-label="漫游进度" />
              </div>
              <button aria-label="下一站" aria-keyshortcuts="ArrowRight" aria-disabled={index === count - 1}
                onClick={() => setPosition(index + 1)}><ArrowRight size={20} /></button>
            </nav>
          </div>
        )}
      </section>
    </Modal>
  );
}
