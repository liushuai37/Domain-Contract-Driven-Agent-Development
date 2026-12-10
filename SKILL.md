---
name: domain-contract-driven-agent-development
description: Design, implement, review or refactor software with explicit domain contracts, module boundaries, domain objects, state transitions, data flows, independent acceptance tests and observable evidence. Use the bundled lightweight HTML/CSS/SVG components to draw standard architecture diagrams without editors or automatic layout.
---

# 领域契约驱动的 Agent 研发

## 工作原则

人掌握系统语义和验证方式；Agent 自主决定代码实现。保持模块边界、领域对象、标准输入输出、状态转换、数据流与验收标准稳定；不将类、方法数量及内部调用时序作为强制架构交付物。业务因果顺序、一致性和恢复约束仍须明确。

## 研发流程

1. 阅读目标项目约定和现状，明确目标、已确认规则、未知项和风险；不要将现有代码当作正确性依据。
2. 按可独立验证的领域责任分解模块，明确边界、状态所有权、上下游依赖、跨模块不变量。模块不等于微服务。
3. 为每个模块定义输入输出契约、领域对象关系、状态机、数据流和验证规范。阅读 [方法](references/methodology.md) 与 [模板](references/module-contract.md)。概念图、模块图用于建立上层认知；无状态模块说明原因。
4. 验收先行：独立定义输入、预期输出、判定依据及适用的状态和存储结果。依据领域定义、标准样本或人工推导，不允许由被测实现生成预期来证明自身正确。覆盖适用的边界和失败情形。
5. 核心契约及未定业务语义由人审核；常规实现选择由 Agent 决定。已批准契约不得被实现静默修改。
6. 完成实现、质量审查和独立验收，验证跨模块组合及异常恢复。记录真正执行的测试及未验证事项。
7. 按业务分支验证结果。重要状态变化须有可查的领域事件，涉及持久化时须核对实际存储结果。规则拒绝、处理异常，或无法从返回值和存储中查明判定依据时，必须打印详细的结构化日志。按请求标识核验具体规则或失败环节、脱敏后的判定依据、原因和结果。只有“失败”或缺少关键日志时，该分支不能通过验收。
8. 领域语义变动须更新契约、图和验收标准；代码重构不要求修改未变化的架构资料。保留历史版本和证据。

## 绘图能力

需要绘制架构图时才读取 [绘图规范与组件 API](references/diagram-standard.md)。将 assets/diagram.js 和 assets/diagram.css 复制到目标项目文档目录，按 [examples/index.html](examples/index.html) 生成可浏览器直接打开的 HTML。

- 使用标准组件描述节点、关系、坐标和必要折点，不重复生成底层 SVG 样式。
- Agent 负责全部绘制及修改。禁止把绘图任务转成开发自动布局、拖拽编辑器、人工编辑工具或新 DSL。
- 检查语义、箭头、基数、标签、交叉及裁切；能使用浏览器则实际渲染检查，否则说明未验证。人只审核结果、通过对话提出修改。
- 图形不替代契约文字；不混用不同图例的含义。

## 交付要求

每个模块可用一份 architecture.md 配合 HTML 图，也可按复杂度拆分。交付：模块责任及输入输出、领域对象及关系、状态图或无状态说明、数据流、业务不变量、事件、判定日志及适用的存储验证、验收案例。系统级概念图和模块图可复用。

最终报告区分设计、实现、真实验证、剩余风险。不可虚构测试和生产证据。
