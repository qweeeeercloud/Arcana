import type { KnowledgeCard, Deck } from "../domain/types";

// Transcribed from the user's notebook. Diagrams are conceptual, not atomic models.
type MaterialEntry = {
  id: string;
  title: string;
  name: string;
  kind: string;
  definition: string;
  application: string;
  tip: string;
  tags: string[];
  cue: string;
};
const entries: MaterialEntry[] = [
  {
    id: "pva-hydrogel", title: "PVA 水凝胶", name: "聚乙烯醇水凝胶", kind: "聚合物网络",
    definition: "PVA 是聚乙烯醇（polyvinyl alcohol）。链之间形成交联网络后可容纳大量水，得到柔软的水凝胶；交联可来自结晶域等物理作用，也可来自化学反应。",
    application: "可作为柔性传感器的基体。加入导电组分后，可研究形变引起的电阻变化。",
    tip: "记成“装满水的分子渔网”。PVA 本身不是水凝胶，也不意味着一定导电，关键是网络结构与配方。",
    tags: ["PVA", "水凝胶", "聚合物", "柔性传感"], cue: "分子渔网兜住水滴",
  },
  {
    id: "mof", title: "MOF", name: "金属有机框架", kind: "多孔框架",
    definition: "Metal–organic framework：金属离子或金属簇与有机配体通过配位作用连接，形成具有潜在孔隙的延展框架。金属节点、配体和连接方式共同决定结构。",
    application: "用于吸附、分离、催化及传感研究，具体表现取决于孔道、活性位点与稳定性。",
    tip: "金属像接头，配体像连杆，搭出带孔的建筑。MOF 是材料家族，UiO-66 是其中一个成员。",
    tags: ["MOF", "配位", "多孔材料"], cue: "金属接头与配体搭出孔道",
  },
  {
    id: "mxene", title: "MXene", name: "二维过渡金属碳化物／氮化物家族", kind: "二维材料",
    definition: "通常用 Mₙ₊₁XₙTₓ 表示：M 为过渡金属，X 为碳和／或氮，Tₓ 表示表面终止基团。Ti₃C₂Tₓ 是常见成员，但不能代表整个家族的性质。",
    application: "常被研究用于导电薄膜、电化学储能和电磁屏蔽，也可与聚合物或 MOF 构建复合材料。",
    tip: "记住“薄片＋表面基团”。它不是石墨烯；导电性、亲水性与稳定性会随成分和表面化学变化。",
    tags: ["MXene", "二维材料", "表面化学"], cue: "带表面基团的层状薄片",
  },
  {
    id: "hea", title: "HEA", name: "高熵合金", kind: "多主元合金",
    definition: "High-entropy alloy：以多种主要元素共同设计的合金，常用近等原子比的多组元体系作为例子。高构型熵是设计线索，实际相结构仍受焓、温度和加工条件影响。",
    application: "用于探索强度、韧性、耐蚀性或催化性能的组合；这些优势并非每种 HEA 都具备。",
    tip: "多种颜色的金属原子共享晶格位置。高熵不等于“必然单相”，也不等于“性能一定更好”。",
    tags: ["HEA", "高熵", "合金"], cue: "多种金属共同占据晶格",
  },
  {
    id: "hec", title: "HEC", name: "高熵陶瓷（缩写含义待确认）", kind: "多主元陶瓷",
    definition: "此处暂按 high-entropy ceramics 理解：在陶瓷结构的一个或多个子晶格上引入多种主要元素，可涉及氧化物、碳化物、氮化物等体系。",
    application: "可研究耐高温、热传导或力学性质，必须结合具体组成、物相和微结构判断。",
    tip: "照片中它紧邻 HEA，因此暂按高熵陶瓷录入。HEC 也可指羟乙基纤维素（hydroxyethyl cellulose），两者完全不同，需确认原笔记含义。",
    tags: ["HEC", "高熵", "陶瓷", "待确认"], cue: "多组元子晶格与非金属配对",
  },
  {
    id: "teng", title: "TENG", name: "摩擦纳米发电机", kind: "能量采集器件",
    definition: "Triboelectric nanogenerator：利用接触起电与静电感应，把接触、分离或滑动等机械运动转换为电信号。它是器件概念，不是某一种材料。",
    application: "用于机械能采集和自供能传感研究，例如把反复按压转换成脉冲信号。",
    tip: "两层材料接触后分离，表面电荷促使外电路电荷移动。区分 TENG 的接触起电与压电材料的压电效应。",
    tags: ["TENG", "摩擦电", "器件", "能量采集"], cue: "接触与分离驱动电荷移动",
  },
  {
    id: "perovskite", title: "钙钛矿", name: "钙钛矿结构材料", kind: "晶体结构家族",
    definition: "名称源自矿物 CaTiO₃，也用于描述具有相关晶体结构的材料。理想 ABX₃ 结构中，B 位于 BX₆ 八面体中心，A 位于骨架间隙。",
    application: "卤化物钙钛矿常用于光伏与发光研究；氧化物钙钛矿则有不同的功能与应用。",
    tip: "记成“八面体骨架里的住客”。钙钛矿不必含钙或钛，也不等同于所有含铅光伏材料。图为结构概念示意。",
    tags: ["钙钛矿", "ABX3", "晶体结构", "光电"], cue: "八面体骨架围住中心原子",
  },
  {
    id: "graphene", title: "石墨烯", name: "单层蜂窝状碳网络", kind: "二维碳材料",
    definition: "Graphene：碳原子以 sp² 键合形成的二维蜂窝状晶格。理想单层与实际含缺陷、堆叠或官能团的样品，其性质可能明显不同。",
    application: "用于导电网络、复合增强、传感和电子器件研究。",
    tip: "把石墨中的一张碳网单独取出。石墨烯、氧化石墨烯（GO）和还原氧化石墨烯（rGO）不能直接互换。",
    tags: ["石墨烯", "graphene", "二维材料", "碳材料"], cue: "一层碳原子织成蜂窝网",
  },
  {
    id: "zno-nanorods", title: "ZnO 纳米棒", name: "氧化锌一维纳米结构", kind: "半导体纳米结构",
    definition: "由氧化锌形成、长度大于横向尺寸的棒状纳米结构。ZnO 是宽带隙半导体；棒的尺寸、缺陷和排列方式会影响其表现。",
    application: "可作为光电极、传感结构或异质结构的骨架，也可用于压电相关研究。",
    tip: "ZnO 说明化学组成，纳米棒说明形貌。它与 TiO₂ 纳米管的差别既有材料，也有实心棒和空心管。",
    tags: ["ZnO", "氧化锌", "纳米棒", "半导体"], cue: "基底上生长一片纳米森林",
  },
  {
    id: "fto-glass", title: "FTO 导电玻璃", name: "氟掺杂氧化锡导电玻璃", kind: "透明导电基底",
    definition: "FTO 指 fluorine-doped tin oxide，即氟掺杂 SnO₂。FTO 导电玻璃通常是在玻璃上覆盖透明导电薄膜，兼顾透光与集流。",
    application: "常作为光电极或太阳能器件的基底，上面可继续生长或沉积功能材料。",
    tip: "记成“透光玻璃穿了一件导电外衣”。玻璃支撑，FTO 膜导电；FTO 与 ITO 的组成不同。",
    tags: ["FTO", "SnO2:F", "透明导电", "基底"], cue: "透光玻璃覆上导电薄膜",
  },
  {
    id: "tio2-nanotubes", title: "TiO₂ 纳米管", name: "二氧化钛空心纳米结构", kind: "半导体纳米结构",
    definition: "由二氧化钛构成的空心管状纳米结构，可形成排列的纳米管阵列。其晶相、管长、管径和表面状态会影响传输与反应。",
    application: "用于光催化、光电极和负载敏化剂等研究，例如在管壁上负载 CdS 量子点。",
    tip: "把管道想成增加可接触表面的结构。纳米管只说明形貌，并不自动保证高活性。",
    tags: ["TiO2", "二氧化钛", "纳米管", "光催化"], cue: "空心管阵列暴露内外表面",
  },
  {
    id: "cds-quantum-dots", title: "CdS 量子点", name: "硫化镉半导体量子点", kind: "零维纳米材料",
    definition: "尺寸足够小、可表现量子限域效应的 CdS 半导体纳米晶。能级及光学响应会受到尺寸、表面和缺陷的影响。",
    application: "可作为可见光敏化组分，与 TiO₂ 等材料结合进行光电或光催化研究。",
    tip: "小晶体像装住电子的微型盒子。不是所有 CdS 颗粒都应称为量子点；需要尺寸和光学表征支持。",
    tags: ["CdS", "量子点", "量子限域", "光敏化"], cue: "小晶体将电子限制在有限空间",
  },
  {
    id: "cof", title: "COF", name: "共价有机框架", kind: "多孔框架",
    definition: "Covalent organic framework：有机结构单元通过共价键连接形成有序、延展的多孔框架，可具有二维或三维结构。",
    application: "用于吸附、分离、催化与传感研究，孔道和官能团可通过构筑单元设计。",
    tip: "MOF 的标志是金属节点与配体的配位连接，COF 的骨架以共价连接为核心。图中的网孔只是概念示意。",
    tags: ["COF", "共价键", "多孔材料"], cue: "有机构筑单元以共价键成网",
  },
  {
    id: "uio-66", title: "UiO-66", name: "锆基金属有机框架", kind: "MOF 具体成员",
    definition: "典型 UiO-66 由 Zr₆ 金属氧簇与对苯二甲酸根连接组成，是常见的锆基 MOF。缺陷与官能化会改变孔结构和性质。",
    application: "常用于吸附、催化与复合材料研究；UiO-66-NH₂ 是引入氨基配体的相关材料。",
    tip: "普通 UiO-66 对应对苯二甲酸配体；照片中的 2-氨基对苯二甲酸通常关联 UiO-66-NH₂，不能把两个名称混用。",
    tags: ["UiO-66", "MOF", "锆", "UiO-66-NH2"], cue: "锆簇接头连接有机连杆",
  },
  {
    id: "zirconium-chloride", title: "ZrCl₄", name: "四氯化锆", kind: "金属前驱体",
    definition: "Zirconium(IV) chloride：含四价锆的氯化物，可作为锆源。它不是框架材料本身，需要与配体等组分在适当条件下反应。",
    application: "可用于锆基 MOF 的制备；最终产物取决于配体、溶剂、调节剂和反应条件。",
    tip: "它提供搭框架需要的锆。不要把 ZrCl₄ 的分子式直接当成 UiO-66 的节点结构。",
    tags: ["ZrCl4", "四氯化锆", "前驱体", "锆源"], cue: "锆源进入框架的金属节点",
  },
  {
    id: "aminoterephthalic-acid", title: "2-氨基对苯二甲酸", name: "氨基功能化有机配体", kind: "有机配体",
    definition: "2-Aminoterephthalic acid：带有两个羧基和一个氨基的芳香族化合物，分子式 C₈H₇NO₄。羧基可参与金属配位，氨基提供额外的功能化位点。",
    application: "常用于构筑 UiO-66-NH₂ 等氨基功能化 MOF。",
    tip: "苯环两端的羧基像连接接口，侧边氨基像额外功能。照片名称末尾被截断，此处按常用配体名称补全。",
    tags: ["2-氨基对苯二甲酸", "NH2-BDC", "配体", "UiO-66-NH2"], cue: "双羧基连杆带一个氨基侧臂",
  },
  {
    id: "zinc-acetate", title: "醋酸锌", name: "乙酸锌／锌源", kind: "金属前驱体",
    definition: "Zinc acetate：常写作 Zn(CH₃COO)₂，也常以二水合物 Zn(CH₃COO)₂·2H₂O 形式使用。无水物与水合物的摩尔质量不同。",
    application: "可作为制备含锌材料的锌源，例如氧化锌或部分锌基 MOF。",
    tip: "醋酸锌与乙酸锌是同一名称的两种写法。照片右侧化学式被截断，不能据此确定是否含结晶水。",
    tags: ["醋酸锌", "乙酸锌", "Zn(CH3COO)2", "锌源"], cue: "锌离子与乙酸根配对",
  },
  {
    id: "methylimidazole", title: "2-甲基咪唑", name: "常用 ZIF 配体前体（辨读待确认）", kind: "含氮有机配体",
    definition: "2-Methylimidazole，分子式 C₄H₆N₂。咪唑环含两个氮原子，去质子化形成的 2-甲基咪唑酸根可参与金属配位。",
    application: "与锌源等组分配合，可用于制备 ZIF-8 这类沸石咪唑酯骨架。",
    tip: "它常让人联想到 ZIF-8，不是 UiO-66 的对苯二甲酸配体。照片手写名称暂按“2-甲基咪唑”辨读，也可能是“2-巯基咪唑”；二者不同，原名称需确认。",
    tags: ["2-甲基咪唑", "2-MIM", "ZIF-8", "配体", "待确认"], cue: "含氮五元环连接金属节点",
  },
  {
    id: "dmf", title: "DMF", name: "N,N-二甲基甲酰胺", kind: "有机溶剂",
    definition: "N,N-Dimethylformamide，分子式 C₃H₇NO，结构可写作 H–C(=O)–N(CH₃)₂，是常见的极性非质子溶剂。",
    application: "常作为 MOF 溶剂热合成的溶剂，帮助反应组分在液相中混合与反应。",
    tip: "把它记成反应的“液体环境”。溶剂与最终框架的节点、配体是不同角色；不同条件下它也可能参与副反应。",
    tags: ["DMF", "N,N-二甲基甲酰胺", "溶剂", "溶剂热"], cue: "反应组分分散在溶剂环境中",
  },
  {
    id: "he-mof", title: "HE-MOF", name: "高熵金属有机框架", kind: "多金属框架概念",
    definition: "通常用于描述在金属节点等位点引入多种主要金属组分的高熵 MOF。应明确具体组成、位点分布与文献中的命名标准。",
    application: "通过多金属位点设计探索催化或吸附性质，并验证元素是否真正进入框架。",
    tip: "照片写的“HEA＋MOF＝HE-MOF”不能当作化学等式。把 HEA 颗粒与 MOF 混合可得到复合物，但不自动形成高熵框架。",
    tags: ["HE-MOF", "高熵", "MOF", "多金属"], cue: "多种颜色的金属节点共建框架",
  },
  {
    id: "mxene-uio-sandwich", title: "MXene / UiO-66 / MXene", name: "层间夹持的复合结构构想", kind: "复合结构",
    definition: "按照片示意图辨读：上下为 MXene 层，中间放置 UiO-66 单元。它描述空间排列，是一个复合结构构想，不是独立化合物的化学式。",
    application: "可探索 MOF 孔隙与 MXene 层间结构的协同作用，实际排列与性能需要显微、结构及性能表征支持。",
    tip: "想象两张薄片中间夹着多孔积木。若配体是 2-氨基对苯二甲酸，需进一步确认是否应写 UiO-66-NH₂。",
    tags: ["MXene", "UiO-66", "复合材料", "研究构想"], cue: "两层薄片夹住多孔框架单元",
  },
  {
    id: "heterostructure", title: "异质结构", name: "不同材料形成的界面结构", kind: "界面概念（辨读待确认）",
    definition: "Heterostructure：由不同材料或不同结构区域结合形成的体系，界面可能带来与单一组分不同的电荷、光学或力学行为。",
    application: "半导体异质结构可用于调控电荷分离与传输，但具体机制取决于能带、界面与缺陷。",
    tip: "照片右侧字迹暂辨为“异质结构”，需确认。把它记成“交界处会发生什么”；异质结构不自动等同于有效异质结。",
    tags: ["异质结构", "heterostructure", "界面", "待确认"], cue: "两种材料相遇形成界面",
  },
  {
    id: "mof-mxene-teng", title: "MOF + MXene + TENG", name: "复合材料用于摩擦电器件的构想", kind: "器件研究构想（原文截断）",
    definition: "照片右上组合式末尾被截断，结合左侧 TENG 暂按此构想记录：将 MOF／MXene 复合体系引入摩擦纳米发电机。它不是一个已确认的材料名称或反应方程。",
    application: "可研究材料如何影响接触起电、导电路径与器件输出。必须说明各组分是摩擦层、填料还是电极。",
    tip: "MOF 与 MXene 是材料，TENG 是器件。加入导电填料可能改变输出，也可能造成漏电，不能凭相加推断性能提升。",
    tags: ["MOF", "MXene", "TENG", "研究构想", "待确认"], cue: "多孔组分与薄片走向器件",
  },
];

export const materialCards: KnowledgeCard[] = entries.map((entry, index) => ({
  id: `material-${entry.id}`,
  title: entry.title,
  phonetic: "",
  partOfSpeech: entry.kind,
  meaning: entry.name,
  definition: entry.definition,
  example: entry.application,
  exampleTranslation: "",
  memoryTip: entry.tip,
  category: "材料学",
  rarity: "common",
  tags: entry.tags,
  art: "portal",
  createdAt: `2026-10-02T10:${String(index).padStart(2, "0")}:00+08:00`,
  source: { type: "manual", path: "材料学手写笔记照片" },
}));

export const materialDeck: Deck = {
  id: "materials-notebook-20261002",
  name: "材料学 · 从结构到器件",
  description: "来自手写笔记的 23 张概念卡，含材料、试剂、器件与研究构想。标有待确认的内容保留辨读说明。",
  cardIds: materialCards.map((card) => card.id),
  createdAt: "2026-10-02T10:00:00+08:00",
};
