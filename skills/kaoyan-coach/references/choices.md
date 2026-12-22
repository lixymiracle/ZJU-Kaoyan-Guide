# 院校、试卷和数据口径

本包采用[择校指南](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/home/top10)的静态快照。指南是二次整理，报名与考试要求仍需核实当届官方材料。

## 历史路线索引

下列顺序沿用指南，按 2027 年目录整理的科目只作试学索引。缩写“英一数一”指英语一和数学一，政治未单列。2028 年入学是否沿用须另核。点击方向可看编程练习与任务。

| 序号 | 院校与方向 | 公共课 | 历史专业课 | 先验证的一个问题 |
|---|---|---|---|---|
| 1 | [中科大先研院控制](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/m-ustc-iat) | 英一数一 | 845 自动控制理论 | 愿不愿意去实践基地，能否讲清工程验证？ |
| 2 | [上交机械 01](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/m-sjtu-m) | 英一数一 | 813 机械设计原理与基础 | 校本部和临港班是否都接受？另核 02 联培。 |
| 3 | [中科大信息学院控制](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/m-ustc-ist) | 英一数一 | 845 自动控制理论 | 数学和 C 语言上机能否成为优势？ |
| 4 | [浙大软件学院 02 软件工程](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/c-zju-se) | 英一数一 | 408 计算机学科专业基础 | 能否接受宁波培养，能否独立用 C++ 复写车辆日志查询？ |
| 5 | [北大软微软件工程／人工智能](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/c-pku-ss-se) | 英一数一 | 408 计算机学科专业基础 | 四科是否有足够完整复习时间？ |
| 6 | [浙大控制](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/m-zju-c) | 英一数一 | 845 自动控制原理 | 限时题能否完成建模、计算和检验？ |
| 7 | [浙大机械 00](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/m-zju-me) | 英一数一 | 832 机械设计基础 | 对机构、传动和设计校核哪项最熟？ |
| 8 | [北大软微金融科技](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/c-pku-ss-fin) | 英一数二 | 831 经济学综合 | 除了数据分析，愿不愿系统学经济学？ |
| 9 | [南大苏州控制](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/m-nju) | 英二数二 | 865 自动控制原理 | 公共课组合和培养地点能否接受？ |
| 10 | [浙大集电先进制造](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/python/route/c-zju-ic-02) | 英一数一 | 842 信号系统与数字电路 | 能否独立做信号系统和时序逻辑题？ |

同校同年度要核对命题单位和大纲。特别注意浙大 845 与中科大 845，以及北大软微 803 与复旦 803。代码相同不能推断共卷。换校时把已学可复用章节、新补内容、英语数学组合和复试上机分别列出。

## 分数与名额

[历史表](../assets/top10-history.csv)按入学年整理 2024–2026 年，使用 UTF-8 BOM。用 CSV 解析器读取，先按项目编号和入学年定位，再看“录取口径”“说明”“出处”。[网页对照](https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/home/scores)可帮助查找逐年来源。

- 先核实研究方向、校区、联培、普通统考和专项范围。区分计划、入围、建议录取、拟录取和录取统计。名单口径不同就单列，空白写“未核实”，不能用零、学院合计或计划代填。
- 浙大软院 c-zju-se 选的是 02 软件工程。2024 年考 878，2025 年起改考 408。2025、2026 年与人工智能合并划线，2025 年 B 线只适用海洋（海南）专项。分数分布要标明入围或录取及统计范围，不能把合组人数当作软件工程单独录取人数。
- 北大软微 01、02 在榜单中共列一项。项目编号 c-pku-ss-all 是混合样本，不属于某个方向的实录，也不能和分方向相加。上交机械 01 的记录含临港，不能整体归到校本部。
- 区分复试线、入围初试最低、录取初试最低和中位数。缺数就留空。历史分位数只能定位同卷同组的分数区间，不能给出精确名次、录取概率或未来保底线。跨校自命题原始分差不直接表示难度。
- 一次模考先确定是哪套卷、各科实得分、计时方式和是否重复做过。若科目不同，先比较缺口和新增备考时间。输出历史对照时附年份、统计对象及来源，明确哪些是个人建议。
- 核对新信息时保留“年份、学校、学院、专业与方向、普通统考范围、公告链接、取数位置、尚未解决的差异”。学校目录与复试公告用于不同阶段，不能用一张表替代所有环节。
