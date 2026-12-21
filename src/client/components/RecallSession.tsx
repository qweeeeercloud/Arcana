import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, Eye, RotateCcw, Timer } from "lucide-react";
import type { PalaceBatch } from "../../shared/types";
import { playCardSfx } from "../audio/cardSounds";
import { grade, recallClue, recallOrders, startRound } from "../domain/recall";
import { Modal } from "./Modal";
import { PixelIcon } from "./PixelIcon";
import { usePost } from "../secrets/PostOffice";
import "../recall.css";

export function RecallSession({ batch, onClose }: { batch: PalaceBatch; onClose: () => void }) {
  const send = usePost();
  const [round, setRound] = useState(() => startRound(batch.stations));
  const { route, cursor, missed, order, revealed } = round;
  const station = route[cursor];
  const clue = station && recallClue(batch.spaceName, station);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }, [round]);

  function reveal() {
    playCardSfx("touch");
    setRound({ ...round, revealed: true });
  }

  function mark(remembered: boolean) {
    playCardSfx("drop");
    setRound(previous => grade(previous, remembered));
  }

  function shortcut(event: KeyboardEvent<HTMLElement>) {
    if (!station || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return;
    if (event.key === " " && !revealed && event.target === heading.current) {
      event.preventDefault();
      if (!event.repeat) reveal();
    } else if (revealed && (event.key === "1" || event.key === "2")) {
      event.preventDefault();
      if (!event.repeat) mark(event.key === "2");
    }
  }

  return (
    <Modal title="路线自测" onClose={onClose} wide>
      <section className="recall" onKeyDown={shortcut}>
        <div className="recall-bar">
          <strong><Timer size={17} />路线自测</strong>
          {station && route.length > 1 && (
            <div className="recall-order" role="group" aria-label="选择回想顺序">
              {recallOrders.map(mode => (
                <button key={mode} aria-pressed={mode === order}
                  disabled={revealed || cursor > 0}
                  title={revealed || cursor > 0 ? "每轮开始时可切换顺序" : undefined}
                  onClick={() => setRound(startRound(route, mode))}>
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>
        {route.length > 0 && (
          <progress value={cursor} max={route.length} aria-label="已自评站数" />
        )}
        {station && clue ? (
          <>
            <div className="recall-body">
              <p className="recall-counter">第 {cursor + 1} 站 / 共 {route.length} 站</p>
              <h2 ref={heading} tabIndex={-1}>{clue.location}</h2>
              {clue.image && (
                <img key={clue.image} src={clue.image} alt="" onError={e => { e.currentTarget.hidden = true; }} />
              )}
              {revealed ? (
                <div className="recall-answer" role="status">
                  <strong>{station.keyword}</strong>
                  {station.phoneticOrTag && <small>{station.phoneticOrTag}</small>}
                  <p>{station.coreMeaning}</p>
                  <div>{station.firstPrincipleFormula}</div>
                </div>
              ) : (
                <>
                  <p className="recall-scene">{clue.scene}</p>
                  <p className="recall-hint">回想这里的关键词和含义</p>
                </>
              )}
            </div>
            <div className="recall-actions">
              {revealed ? (
                <>
                  <button onClick={() => mark(false)} aria-keyshortcuts="1">
                    <RotateCcw size={16} />再练一次<kbd>1</kbd>
                  </button>
                  <button className="recall-primary" onClick={() => mark(true)} aria-keyshortcuts="2">
                    <Check size={17} />记住了<kbd>2</kbd>
                  </button>
                </>
              ) : (
                <button className="recall-primary" onClick={reveal} aria-keyshortcuts="Space">
                  <Eye size={17} />查看答案<kbd>空格</kbd>
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="recall-body recall-summary">
              {route.length > 0 && <button aria-label="纪念章" onClick={() => send(missed.length ? "shelf" : "gallery")}>
                <PixelIcon name="flag" size={32}/>
              </button>}
              <p className="recall-counter">{batch.spaceName} · {batch.title}</p>
              <h2 ref={heading} tabIndex={-1}>
                {route.length ? `本轮记住了 ${route.length - missed.length} / ${route.length} 站` : "暂无可复习的站点"}
              </h2>
              {missed.length > 0 && <p className="recall-scene">待加强 · {missed.map(s => s.locusName).join("、")}</p>}
              <p className="recall-hint">自评只用于本轮练习，卡牌难度保持不变</p>
            </div>
            <div className="recall-actions">
              <button onClick={onClose}>结束自测</button>
              {route.length > 0 && (
                <button className="recall-primary"
                  onClick={() => setRound(startRound(missed.length ? missed : batch.stations, order))}>
                  <RotateCcw size={16} />{missed.length ? `只练这 ${missed.length} 站` : "重走全程"}
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </Modal>
  );
}
