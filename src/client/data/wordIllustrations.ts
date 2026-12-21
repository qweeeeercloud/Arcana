import { materialIllustrations } from "./materialArtwork";

/** Positions and sizes use percentages of the original image, with x/y at the center. */
export interface ArtMotionPoint {
  x: number;
  y: number;
  width: number;
  height: number;
  delay?: number;
}

export interface ArtMotionLayer {
  kind: "glow" | "mist" | "particles" | "stars";
  color: string;
  opacity: number;
  duration: number;
  points: ArtMotionPoint[];
  /** Travel in original-image percentage points; durations and phase delays are seconds. */
  drift?: [number, number];
  variant?: "dust" | "petal";
}

export interface WordIllustration {
  src: string;
  fallbackSrc?: string;
  alt: string;
  cue: string;
  scene: string;
  collectionFit?: "contain";
  motion?: ArtMotionLayer[];
}

export const wordIllustrations: Record<string, WordIllustration> = {
  ...materialIllustrations,
  distinguish: {
    src: "/art/words/distinguish.png",
    alt: "放大镜下，两把相似的黄铜钥匙分别呈现三角形与方形齿纹。",
    cue: "看似相同的钥匙，齿形各不同",
    scene: "两把钥匙的外形很相似，放大镜却揭示了一把是三角齿，另一把是方齿。通过观察差异将它们区分开，就是 distinguish。记住 distinguish A from B：把 A 与 B 区分开。",
    motion: [
      {
        kind: "glow",
        color: "#ffe6ab",
        opacity: 0.5,
        duration: 9,
        points: [
          { x: 33.5, y: 8.6, width: 8, height: 4, delay: 1.4 },
          { x: 69.7, y: 45.4, width: 3.5, height: 11, delay: 5.1 },
          { x: 56.7, y: 48.8, width: 6, height: 3, delay: 3.5 },
        ],
      },
    ],
  },
  serendipity: {
    src: "/art/words/serendipity.webp",
    alt: "行人走入一条陌生岔路，意外发现藏在街角、散发暖光的秘密书店。",
    cue: "走错路却发现秘密书店",
    scene:
      "原本走错的路，竟通向一家令人惊喜的书店。把这份偶然得到的美好，与 serendipity 的机缘巧合联系起来。",
    motion: [
      {
        kind: "glow",
        color: "#ffc86d",
        opacity: 0.56,
        duration: 7.6,
        points: [
          { x: 35.5, y: 18, width: 13, height: 16, delay: 0.8 },
          { x: 70, y: 16.5, width: 17, height: 11, delay: 1.6 },
          { x: 72.5, y: 35, width: 19, height: 24, delay: 2.7 },
        ],
      },
      {
        kind: "particles",
        color: "#ffda91",
        opacity: 0.74,
        duration: 11,
        drift: [2, -8],
        points: [
          { x: 48, y: 57, width: 0.45, height: 0.45, delay: 0.6 },
          { x: 60, y: 65, width: 0.34, height: 0.34, delay: 3.9 },
          { x: 69, y: 49, width: 0.4, height: 0.4, delay: 7.6 },
          { x: 77, y: 59, width: 0.3, height: 0.3, delay: 5.4 },
          { x: 55, y: 38, width: 0.3, height: 0.3, delay: 9.3 },
        ],
      },
    ],
  },
  ephemeral: {
    src: "/art/words/ephemeral.webp",
    alt: "一朵悬在空中的樱花刚刚盛放，边缘便散成随风远去的花瓣。",
    cue: "樱花盛放又转瞬飘散",
    scene:
      "樱花从完整盛放到花瓣飘散，仿佛只隔了一瞬。ephemeral 描述的正是这种短暂、转瞬即逝的存在。",
    motion: [
      {
        kind: "particles",
        variant: "petal",
        color: "#f6bbd7",
        opacity: 0.65,
        duration: 10.5,
        drift: [17, -8],
        points: [
          { x: 52, y: 39, width: 1.35, height: 0.75, delay: 0.7 },
          { x: 58, y: 50, width: 1, height: 0.6, delay: 4.6 },
          { x: 61, y: 62, width: 1.5, height: 0.8, delay: 7.8 },
          { x: 67, y: 33, width: 0.95, height: 0.55, delay: 2.9 },
          { x: 73, y: 53, width: 1.1, height: 0.65, delay: 9.1 },
        ],
      },
    ],
  },
  resilience: {
    src: "/art/words/resilience.webp",
    alt: "风雨过后，一段烧焦倒伏的树干上，新生的嫩枝重新朝天空伸展。",
    cue: "受伤的树干再次抽芽",
    scene:
      "树干留下了受伤的痕迹，嫩枝却再次向上生长。用遭遇打击后仍能恢复的生命力，记住 resilience 的韧性。",
    motion: [
      {
        kind: "glow",
        color: "#e6ee94",
        opacity: 0.32,
        duration: 10.8,
        points: [
          { x: 73, y: 28, width: 17, height: 10, delay: 2.4 },
          { x: 59.3, y: 39, width: 10, height: 8, delay: 5.2 },
        ],
      },
      {
        kind: "particles",
        color: "#f6e2a4",
        opacity: 0.65,
        duration: 12.6,
        drift: [3, -8],
        points: [
          { x: 60, y: 50, width: 0.35, height: 0.35, delay: 1.3 },
          { x: 70, y: 40, width: 0.4, height: 0.4, delay: 4.7 },
          { x: 73, y: 30, width: 0.3, height: 0.3, delay: 8.4 },
          { x: 55, y: 58, width: 0.3, height: 0.3, delay: 10.1 },
        ],
      },
    ],
  },
  luminous: {
    src: "/art/words/luminous.webp",
    alt: "明亮的月轮悬在黑暗湖面之上，柔和光芒照亮薄云、湖岸与水中的倒影。",
    cue: "一轮明月照亮黑暗湖面",
    scene:
      "先看漆黑的湖岸，再看月轮与水面上清晰的光辉。luminous 指发光或反射光而显得明亮的，画面用明暗差异突出这个词义。",
    motion: [
      {
        kind: "glow",
        color: "#eee2ff",
        opacity: 0.3,
        duration: 11.8,
        points: [{ x: 50, y: 30, width: 40, height: 40, delay: 4.2 }],
      },
      {
        kind: "mist",
        color: "#e3d5f6",
        opacity: 0.21,
        duration: 18,
        drift: [5, 0],
        points: [
          { x: 43, y: 54, width: 53, height: 6, delay: 2.5 },
          { x: 64, y: 58, width: 40, height: 4, delay: 10.8 },
        ],
      },
    ],
  },
  solitude: {
    src: "/art/words/solitude.webp",
    alt: "一个人安然坐在辽阔群山间的平台上，独自望着层叠山峦与远方云海。",
    cue: "一个人也能安然看山",
    scene:
      "山间只有一个人，他却自在而平静。solitude 强调独处的状态，这幅画面把它与痛苦的孤独感区分开。",
    motion: [
      {
        kind: "mist",
        color: "#cbd9d1",
        opacity: 0.17,
        duration: 23,
        drift: [4, 0],
        points: [
          { x: 38, y: 34, width: 38, height: 8, delay: 6.2 },
          { x: 64, y: 40, width: 31, height: 6, delay: 15.4 },
        ],
      },
    ],
  },
  endeavor: {
    src: "/art/words/endeavor.webp",
    alt: "一位登山者在强风中俯身前行，沿着陡峭山路一步步向高处攀登。",
    cue: "顶着逆风一步步攀登",
    scene:
      "山顶还远，登山者仍迎着风努力迈出下一步。用这份朝目标持续付出的努力，记住 endeavor。",
    motion: [
      {
        kind: "particles",
        color: "#dfc3a0",
        opacity: 0.55,
        duration: 7.2,
        drift: [-18, 7],
        points: [
          { x: 72, y: 35, width: 0.6, height: 0.2, delay: 0.5 },
          { x: 84, y: 50, width: 0.75, height: 0.2, delay: 2.8 },
          { x: 64, y: 66, width: 0.5, height: 0.18, delay: 5.4 },
          { x: 46, y: 43, width: 0.65, height: 0.2, delay: 4.1 },
          { x: 75, y: 75, width: 0.55, height: 0.18, delay: 6.6 },
        ],
      },
    ],
  },
  epiphany: {
    src: "/art/words/epiphany.webp",
    alt: "原本散乱的星图碎片突然对齐，星光沿连线亮起，显出一个完整而清晰的图案。",
    cue: "散乱星图突然连成答案",
    scene:
      "刚才还互不相干的线索，突然拼成了清晰的整体。epiphany 就像这一下亮起的星图，表示突如其来的领悟。",
    motion: [
      {
        kind: "glow",
        color: "#ffe39a",
        opacity: 0.48,
        duration: 9.4,
        points: [{ x: 50, y: 22.2, width: 23, height: 23, delay: 3.2 }],
      },
      {
        kind: "stars",
        color: "#fff1bf",
        opacity: 0.88,
        duration: 6.7,
        points: [
          { x: 50, y: 9.3, width: 1.35, height: 1.35, delay: 0.4 },
          { x: 37.5, y: 11.6, width: 1, height: 1, delay: 2.1 },
          { x: 63.2, y: 12.3, width: 1.1, height: 1.1, delay: 4.6 },
          { x: 35.5, y: 22.1, width: 1.5, height: 1.5, delay: 1.5 },
          { x: 64.7, y: 22.1, width: 1.4, height: 1.4, delay: 5.7 },
          { x: 39.2, y: 30.4, width: 1, height: 1, delay: 3.6 },
          { x: 60.2, y: 29.4, width: 1.1, height: 1.1, delay: 0.9 },
          { x: 50.1, y: 33.5, width: 1.3, height: 1.3, delay: 4.1 },
        ],
      },
    ],
  },
  liminal: {
    src: "/art/words/liminal.webp",
    alt: "同一道门槛连接左侧深蓝夜晚与右侧金色黎明，一个身影停在两种光线交界的中央。",
    cue: "跨在黑夜与黎明的门槛",
    scene:
      "门槛上的身影处在夜晚与黎明之间，尚未完全进入另一侧。liminal 描述这种位于边界或过渡阶段的状态。",
    motion: [
      {
        kind: "glow",
        color: "#92a8f5",
        opacity: 0.25,
        duration: 14,
        points: [{ x: 35, y: 31, width: 23, height: 36, delay: 1.8 }],
      },
      {
        kind: "glow",
        color: "#ffda84",
        opacity: 0.34,
        duration: 14,
        points: [{ x: 68, y: 51.5, width: 24, height: 27, delay: 8.8 }],
      },
    ],
  },
  flourish: {
    src: "/art/words/flourish.webp",
    alt: "一株植物从同一根茎向四周舒展茂盛枝叶，层层新芽间开出繁密而鲜艳的花朵。",
    cue: "枝叶向外舒展繁花盛放",
    scene:
      "沿着同一根茎向外看，新叶与花朵不断展开。用这股蓬勃生长的力量，记住 flourish 表示的茁壮成长与繁荣。",
    motion: [
      {
        kind: "glow",
        color: "#ffdf8c",
        opacity: 0.26,
        duration: 10.2,
        points: [
          { x: 56, y: 38, width: 16, height: 14, delay: 5.1 },
          { x: 44, y: 18, width: 11, height: 10, delay: 1.9 },
        ],
      },
      {
        kind: "particles",
        color: "#ffe9aa",
        opacity: 0.7,
        duration: 13.4,
        drift: [4, -9],
        points: [
          { x: 42, y: 37, width: 0.4, height: 0.4, delay: 2.3 },
          { x: 58, y: 46, width: 0.45, height: 0.45, delay: 6.1 },
          { x: 73, y: 53, width: 0.35, height: 0.35, delay: 10.9 },
          { x: 51, y: 24, width: 0.3, height: 0.3, delay: 8.3 },
          { x: 65, y: 68, width: 0.35, height: 0.35, delay: 0.5 },
        ],
      },
    ],
  },
  tranquil: {
    src: "/art/words/tranquil.webp",
    alt: "无风的湖面平整如镜，安静映出远山，柔和薄雾贴着水面缓缓铺开。",
    cue: "无风的湖面静得像镜子",
    scene:
      "没有波浪，也没有喧闹，远山在湖中的倒影几乎纹丝不动。tranquil 描述这份宁静、平和的氛围。",
    motion: [
      {
        kind: "mist",
        color: "#dce8db",
        opacity: 0.1,
        duration: 28,
        drift: [1.8, 0],
        points: [
          { x: 46, y: 37, width: 44, height: 4, delay: 9.6 },
          { x: 72, y: 39, width: 34, height: 3, delay: 20.3 },
        ],
      },
    ],
  },
  perspective: {
    src: "/art/words/perspective.webp",
    collectionFit: "contain",
    alt: "同一个圆柱体位于左右两面镜子之间，左镜呈现圆形端面，右镜呈现矩形侧面。",
    cue: "同一圆柱映出圆与矩形",
    scene:
      "圆柱体没有改变，左右镜中却分别出现圆形端面与矩形侧面。perspective 是观察事物的视角，也可延伸为理解问题的观点。",
    motion: [
      {
        kind: "glow",
        color: "#f5dfa2",
        opacity: 0.39,
        duration: 12.4,
        points: [
          { x: 49, y: 53, width: 15, height: 3, delay: 5.5 },
          { x: 21.5, y: 30, width: 6, height: 3, delay: 1.4 },
          { x: 78.5, y: 30.7, width: 6, height: 3, delay: 8.2 },
        ],
      },
    ],
  },
  ethereal: {
    src: "/art/words/ethereal.webp",
    alt: "一根半透明羽毛轻盈悬浮在淡雾中，纤细羽枝透出柔光，边缘仿佛融入空气。",
    cue: "薄雾里的羽毛轻得如梦",
    scene:
      "羽毛轻得像没有重量，透明边缘仿佛随时会融入雾气。ethereal 形容这种轻盈缥缈、仿佛不属于尘世的美。",
    motion: [
      {
        kind: "mist",
        color: "#d8c8f4",
        opacity: 0.16,
        duration: 20.6,
        drift: [3.5, -0.7],
        points: [
          { x: 46, y: 78, width: 48, height: 12, delay: 4.3 },
          { x: 28, y: 55, width: 23, height: 14, delay: 13.2 },
        ],
      },
      {
        kind: "particles",
        color: "#ede0ff",
        opacity: 0.68,
        duration: 14.7,
        drift: [2.5, -7],
        points: [
          { x: 29, y: 61, width: 0.35, height: 0.35, delay: 2.7 },
          { x: 71, y: 67, width: 0.45, height: 0.45, delay: 7.6 },
          { x: 44, y: 32, width: 0.3, height: 0.3, delay: 11.3 },
          { x: 82, y: 44, width: 0.35, height: 0.35, delay: 5.1 },
          { x: 56, y: 77, width: 0.4, height: 0.4, delay: 13.5 },
        ],
      },
    ],
  },
  mitigate: {
    src: "/art/words/mitigate.webp",
    alt: "暴雨裹挟洪水冲下山谷，石堤与溢流道将急流导开，让村庄前的水势减弱。",
    cue: "堤坝分流，让洪水水势减弱",
    scene:
      "上游洪水仍很猛烈，石堤把冲击导入宽阔水域，到村庄前水流已经缓慢而分散。画面强调减轻损害的严重程度，而不是让暴雨消失，对应 mitigate。常见搭配：mitigate the effects / risks / damage。",
  },
  sediment: {
    src: "/art/words/sediment.webp",
    alt: "清澈湖水中，细小颗粒缓缓下沉，在湖底堆成清晰的褐金色沉积层。",
    cue: "颗粒沉入湖底，层层堆积",
    scene:
      "湖水中悬浮的细小颗粒逐渐沉到湖底，形成一层层沉积物。把沉下并积起来的泥沙与 sediment 联系起来。",
  },
  trade: {
    src: "/art/words/trade.webp",
    alt: "集市柜台两侧的商人正在交换陶罐、麦束和铜币。",
    cue: "商人当面交换陶罐与麦束",
    scene:
      "柜台两边的人把陶罐、麦束和钱币交换给对方，呈现商品买卖与交换的过程。trade 作名词可指贸易、交易或商业活动。",
  },
  commodity: {
    src: "/art/words/commodity.webp",
    alt: "仓库里成批摆放着谷物、铜锭和油桶，展示可交易的大宗商品。",
    cue: "成批储存的谷物、铜锭与石油",
    scene:
      "仓库中的谷物、铜锭和油桶本身就是可买卖的商品；像石油、金属、谷物这类大量交易的原材料，常称为 commodities。画面聚焦商品本身，而不是交易动作。",
  },
  minimise: {
    src: "/art/words/minimise.webp",
    alt: "几乎关闭的黄铜闸阀只让水库中的水流出一条细细的水线。",
    cue: "大水库只放出一线水流",
    scene:
      "巨大的水量经过几乎关闭的阀门，最终只剩一线细流。把水量被尽可能减少的画面与英式拼法 minimise 联系起来；美式常写 minimize。",
  },
  method: {
    src: "/art/words/method.webp",
    alt: "炼金学者依次称量草药、研磨材料，再把调好的药液倒入玻璃瓶。",
    cue: "称量、研磨、调配的固定步骤",
    scene:
      "学者按顺序称量、研磨、调配，桌上的工具也摆放整齐。这套有计划的做事方式就是 method；常见搭配：a method of doing something。",
  },
  trait: {
    src: "/art/words/trait.webp",
    alt: "三只银狐站在月光下，中间那只胸前有一道醒目的金色毛纹。",
    cue: "狐群中独特的金色毛纹",
    scene:
      "中间的银狐有一道其他狐狸没有的金色毛纹，这是它身上一项容易辨认的特征。trait 指人或事物的某种特点或特质。",
  },
};

export function getWordIllustration(
  title: string,
): WordIllustration | undefined {
  const key = title.trim().toLocaleLowerCase();
  return Object.hasOwn(wordIllustrations, key)
    ? wordIllustrations[key]
    : undefined;
}

export function getCardIllustration(
  card: { title: string; customIllustration?: { src: string; alt: string; cue: string; scene: string } },
): WordIllustration | undefined {
  return card.customIllustration ?? getWordIllustration(card.title);
}
