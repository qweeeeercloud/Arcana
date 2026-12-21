import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Modal } from "./Modal";
import {
  categories,
  difficultyLabels,
  rarities,
  rarityLabels,
} from "../domain/types";
import type { Category, Deck, KnowledgeCard, Rarity } from "../domain/types";

export function DeckForm({
  deck,
  onClose,
  onSave,
}: {
  deck?: Deck;
  onClose: () => void;
  onSave: (name: string, description: string) => void;
}) {
  const [name, setName] = useState(deck?.name ?? "");
  const [description, setDescription] = useState(deck?.description ?? "");
  return (
    <Modal title={deck ? "编辑卡组" : "新建卡组"} onClose={onClose}>
      <form
        className="form-content"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onSave(name.trim(), description.trim());
        }}
      >
        <div className="section-kicker">COLLECT YOUR INSPIRATION</div>
        <h2>{deck ? "为卡组换个名字" : "让知识，彼此连接。"}</h2>
        <p className="form-intro">用一个主题，把散落的灵感收在一起。</p>
        <label className="field">
          卡组名称 <span>必填</span>
          <input
            required
            maxLength={40}
            placeholder="例如：那些美得不像话的词"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="field">
          写几句话
          <textarea
            maxLength={160}
            rows={3}
            placeholder="这个卡组，想珍藏什么？"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>
            取消
          </button>
          <button className="button primary" disabled={!name.trim()}>
            {deck ? "保存修改" : "创建卡组"}
            <ArrowRight size={14} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function NewCardForm({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (card: KnowledgeCard) => void;
}) {
  const [title, setTitle] = useState("");
  const [meaning, setMeaning] = useState("");
  return (
    <Modal title="新建知识卡牌" onClose={onClose}>
      <form
        className="form-content"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const get = (key: string) => String(data.get(key) ?? "").trim();
          onSave({
            id: crypto.randomUUID(),
            title: title.trim(),
            meaning: meaning.trim(),
            phonetic: get("phonetic"),
            partOfSpeech: get("partOfSpeech"),
            definition: get("definition"),
            example: get("example"),
            exampleTranslation: get("exampleTranslation"),
            memoryTip: get("memoryTip"),
            category: get("category") as Category,
            rarity: get("rarity") as Rarity,
            tags: [
              ...new Set(
                get("tags")
                  .split(/[,，]/)
                  .map((t) => t.trim())
                  .filter(Boolean),
              ),
            ],
            art: "portal",
            createdAt: new Date().toISOString(),
            source: { type: "manual" },
          });
        }}
      >
        <div className="section-kicker">A NEW DISCOVERY</div>
        <h2>收藏一束新的微光。</h2>
        <p className="form-intro">从一个单词、一点理解开始，慢慢丰富它。</p>
        <label className="field">
          单词 / 标题 <span>必填</span>
          <input
            required
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：Wonder"
          />
        </label>
        <label className="field">
          中文释义 <span>必填</span>
          <input
            required
            maxLength={160}
            value={meaning}
            onChange={(e) => setMeaning(e.target.value)}
            placeholder="例如：惊奇；好奇心"
          />
        </label>
        <div className="form-row">
          <label className="field">
            音标
            <input name="phonetic" maxLength={80} placeholder="/ˈwʌn.dər/" />
          </label>
          <label className="field">
            词性
            <select name="partOfSpeech">
              <option>n.</option>
              <option>v.</option>
              <option>adj.</option>
              <option>adv.</option>
              <option>n. / v.</option>
              <option value="">其他</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          <label className="field">
            分类
            <select name="category">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="field">
            记忆难度
            <select name="rarity">
              {rarities.map((r) => (
                <option key={r} value={r}>
                  {rarityLabels[r]} · {difficultyLabels[r]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          英文释义
          <textarea
            name="definition"
            rows={2}
            maxLength={1000}
            placeholder="用自己的话理解这个词。"
          />
        </label>
        <label className="field">
          英文例句
          <input
            name="example"
            maxLength={500}
            placeholder="A sense of wonder filled her heart."
          />
        </label>
        <label className="field">
          例句翻译
          <input
            name="exampleTranslation"
            maxLength={500}
            placeholder="她的心中充满了惊奇。"
          />
        </label>
        <label className="field">
          记忆线索
          <textarea
            name="memoryTip"
            rows={2}
            maxLength={1000}
            placeholder="有什么画面、词根或经历能帮你记住它？"
          />
        </label>
        <label className="field">
          标签
          <input
            name="tags"
            maxLength={200}
            placeholder="用逗号分隔，例如：情绪，美好"
          />
        </label>
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>
            取消
          </button>
          <button
            className="button primary"
            disabled={!title.trim() || !meaning.trim()}
          >
            <Plus size={14} />
            收入收藏
          </button>
        </div>
      </form>
    </Modal>
  );
}
