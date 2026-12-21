import type { WordIllustration } from "./wordIllustrations";

// These are visual memory metaphors; none is an exact molecular or device model.
const artwork = [
  {
    "id": "pva-hydrogel",
    "cue": "透明分子渔网兜住水滴",
    "scene": "柔软透明的网丝代表交联聚合物网络，被包在网里的水滴代表水凝胶容纳的水。用“渔网兜水”记住网络与含水量这两个特征。"
  },
  {
    "id": "mof",
    "cue": "金属接头搭起多孔宫殿",
    "scene": "金色接头代表金属节点，细长桥梁代表有机配体；敞开的房间与窗洞代表孔隙。看见“接头＋连杆＋孔道”，就想起 MOF。"
  },
  {
    "id": "mxene",
    "cue": "带表面珠光的层叠金属薄片",
    "scene": "纸一样薄的金属层代表 MXene 的二维片层，附着的小珠光代表表面终止基团。它与单层碳网的石墨烯有不同的组成与表面化学。"
  },
  {
    "id": "hea",
    "cue": "五色金属共同织成晶格",
    "scene": "切开的合金中，五种金属色交错占据晶格位置，代表多主元共同参与设计。图中的颜色只是记忆符号，不指定真实元素或保证单相。"
  },
  {
    "id": "hec",
    "cue": "五色位点藏在白瓷骨架中",
    "scene": "白瓷质感提示陶瓷，骨架中的不同色位点提示多组元子晶格。这里沿用“高熵陶瓷”的暂定辨读，原笔记的 HEC 含义仍待确认。"
  },
  {
    "id": "teng",
    "cue": "两层轻触又分离，外环亮起微光",
    "scene": "面对面的两层材料对应接触与分离，表面的双色微光提示接触起电，外侧发光回路提示电荷经外电路移动。TENG 是器件，不是材料名称。"
  },
  {
    "id": "perovskite",
    "cue": "八面体玻璃屋里住着中心原子",
    "scene": "玻璃八面体围住中心珠子，提示 BX₆ 配位单元；骨架间的大珠子提示 A 位。用“屋内的 B、屋间的 A”记住理想 ABX₃ 结构关系。"
  },
  {
    "id": "graphene",
    "cue": "一张薄如蝉翼的碳蜂窝",
    "scene": "只有一层的蜂窝网对应石墨烯的二维碳晶格；它与 MXene 的层状金属碳／氮化物形象区分开。网格是放大的记忆隐喻。"
  },
  {
    "id": "zno-nanorods",
    "cue": "闭口晶棒长成一片微型森林",
    "scene": "直立的实心晶棒提示 ZnO 纳米棒。闭合的顶面帮助它与 TiO₂ 的空心纳米管区分；底座提示基底上的阵列形貌。"
  },
  {
    "id": "fto-glass",
    "cue": "阳光穿过玻璃，电流沿薄衣流动",
    "scene": "穿透的光代表透光，沿表面行走的金色光迹代表导电膜。记住玻璃负责支撑，FTO 薄膜负责导电。"
  },
  {
    "id": "tio2-nanotubes",
    "cue": "月白管林露出空心入口",
    "scene": "管口与剖开的管壁突出“空心”，内外表面提示可接触的结构空间。看到这片管林，就记起 TiO₂ 纳米管的形貌。"
  },
  {
    "id": "cds-quantum-dots",
    "cue": "金色微晶把光的波纹收在小盒中",
    "scene": "微小晶体像限制载流子活动的盒子，壳内波纹提示量子限域。不同大小的微晶提示尺寸会影响光学响应；颜色是记忆隐喻。"
  },
  {
    "id": "cof",
    "cue": "有机连杆织成一座多孔蕾丝亭",
    "scene": "连续相连的有机单元与孔洞提示共价有机框架。它与 MOF 的金属接头宫殿形成对照，帮助记住两类框架的连接方式。"
  },
  {
    "id": "uio-66",
    "cue": "六颗银珠成锆簇，连杆搭出孔道",
    "scene": "前景的六珠簇提示 Zr₆ 节点，连接它们的连杆提示有机配体。把“六珠锆簇”作为 UiO-66 的专属记忆点。"
  },
  {
    "id": "zirconium-chloride",
    "cue": "锆色种子为框架送来金属接头",
    "scene": "银色种子代表锆源，下方待完成的接头代表它在框架制备中的角色。四颗绿色伴珠只提示 ZrCl₄ 名称，不能视为准确分子构型。"
  },
  {
    "id": "aminoterephthalic-acid",
    "cue": "双端红色接口，侧边蓝色氨基枝",
    "scene": "两端带红珠的接口提示两个羧基，侧边蓝色小枝提示氨基。记成“能接两端、还能带侧功能”的芳香配体。"
  },
  {
    "id": "zinc-acetate",
    "cue": "一颗锌珠配上两枚乙酸小枝",
    "scene": "中央银珠提示锌，两枚相同的小枝提示两个乙酸根。画面用于记住醋酸锌的组成与锌源角色，不确定照片试剂的水合状态。"
  },
  {
    "id": "methylimidazole",
    "cue": "双氮五元环带一支甲基枝",
    "scene": "两个蓝色环位提示咪唑环中的氮，短小侧枝提示甲基。图按“2-甲基咪唑”的暂定辨读绘制；原名称仍需确认。"
  },
  {
    "id": "dmf",
    "cue": "银色节点与有机连杆漂在液体中",
    "scene": "透明液体代表溶剂环境，分散的节点与连杆代表反应组分。记住 DMF 通常扮演溶剂角色，与最终框架的节点、配体不同。"
  },
  {
    "id": "he-mof",
    "cue": "五色金属接头共搭一座孔隙宫殿",
    "scene": "五色接头提示多金属节点，敞开的孔道提示 MOF。它与致密合金的 HEA 图相区分，也不表示将合金与 MOF 混合就能得到高熵框架。"
  },
  {
    "id": "mxene-uio-sandwich",
    "cue": "两张金属薄片夹住多孔积木",
    "scene": "上下薄片代表 MXene，中间多孔积木代表 UiO-66。侧面视角帮助记住照片里的层间夹持构想；真实排列仍需表征。"
  },
  {
    "id": "heterostructure",
    "cue": "蓝色层晶与琥珀晶体在界面相遇",
    "scene": "两种不同材质接合，交界细线提示界面。把注意力放在“交界处发生什么”，记住异质结构关注不同组分及其界面行为。"
  },
  {
    "id": "mof-mxene-teng",
    "cue": "多孔积木与薄片装入接触发电器件",
    "scene": "多孔组分提示 MOF，深蓝薄片提示 MXene，面对面的膜与外部回路提示 TENG。把材料与器件角色分开记；这是笔记构想，不代表已验证的结构或性能。"
  }
];
const titles: Record<string, string> = {
  "pva-hydrogel": "PVA 水凝胶",
  "mof": "MOF",
  "mxene": "MXene",
  "hea": "HEA",
  "hec": "HEC",
  "teng": "TENG",
  "perovskite": "钙钛矿",
  "graphene": "石墨烯",
  "zno-nanorods": "ZnO 纳米棒",
  "fto-glass": "FTO 导电玻璃",
  "tio2-nanotubes": "TiO₂ 纳米管",
  "cds-quantum-dots": "CdS 量子点",
  "cof": "COF",
  "uio-66": "UiO-66",
  "zirconium-chloride": "ZrCl₄",
  "aminoterephthalic-acid": "2-氨基对苯二甲酸",
  "zinc-acetate": "醋酸锌",
  "methylimidazole": "2-甲基咪唑",
  "dmf": "DMF",
  "he-mof": "HE-MOF",
  "mxene-uio-sandwich": "MXene / UiO-66 / MXene",
  "heterostructure": "异质结构",
  "mof-mxene-teng": "MOF + MXene + TENG"
};

export const materialIllustrations: Record<string, WordIllustration> = Object.fromEntries(
  artwork.map(({ id, cue, scene }) => [titles[id].toLocaleLowerCase(), {
    src: `/art/materials/${id}-v2.webp`,
    fallbackSrc: `/art/materials/${id}.svg`,
    alt: `${titles[id]} 的记忆插画：${cue}。`,
    cue,
    scene,
  }]),
);
