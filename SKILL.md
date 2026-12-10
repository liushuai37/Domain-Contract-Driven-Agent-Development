---
name: domain-contract-driven-agent-development
description: Design, implement, review or refactor software with explicit domain contracts, recoverable implementation knowledge, executable acceptance runbooks and observable evidence. Use reusable acceptance cases and a scenario-construction skill to prepare independent verification. Draw standard architecture diagrams with the bundled lightweight HTML/CSS/SVG components.
---

# 领域契约驱动的 Agent 研发

## 工作原则

人掌握系统语义和验证方式；Agent 自主决定代码实现。保持模块边界、领域对象、标准输入输出、状态转换、数据流与验收标准稳定；不将类、方法数量及内部调用时序作为强制架构交付物。业务因果顺序、一致性和恢复约束仍须明确。

**研发知识的独立可恢复性是核心原则。** 模块文档应让新的人或 Agent 恢复接续研发所需的有效知识。实现机制、代码导航、决策理由和已知限制统一保存在模块的 implementation.md；架构契约和验收方法各自维护，互相引用。历史会话及临时任务记录不应成为继续开发的必要依赖。

## 研发流程

1. 阅读目标项目约定及模块现有文档，明确目标、已确认规则、未知项和风险；按需定位源码，不要将现有代码当作正确性依据。
2. **需求分析后、开发前必须做知识变更影响分析**：逐项列出受影响的系统及模块、架构文档、实现文档、验收手册/历史案例/场景构造 Skill，以及必要的查询和验证工具，标记新增、修改、废弃或不变及原因；另列模块级和系统级本次验收执行范围、复验案例与不执行理由。使用 [影响分析清单](references/change-impact.md)，记录在当前会话即可，不强制另建长期文件。文档变更范围与验收执行范围不同；开发中发现新影响及时补充。未完成设计须与已实现事实区分。
3. 按可独立验证的领域责任分解模块，明确边界、状态所有权、上下游及跨模块不变量。阅读 [方法](references/methodology.md) 与 [架构契约模板](references/module-contract.md)。定义领域对象、输入输出、状态机和数据流；无状态模块说明原因。模块不等于微服务。
4. **验收先行、功能驱动**：分别在 [模块验收手册](references/module-acceptance.md) 和适用的 [系统验收手册](references/system-acceptance.md) 中确定受影响的功能、场景、输入、独立预期及判据，覆盖适用边界和失败。依据领域定义、标准样本或人工推导，不允许由被测实现生成预期。页面功能从实际页面发起并验证展示与交互；无页面则使用模块/系统真实标准入口（API、消息、任务、库、存储/中间件标准操作等）。按契约选择页面查询、接口、权威存储、中间件、日志及下游证据；不强制查询全部组件，但不得省略必要断言或直接修改最终状态代替执行。记录可复用的操作与观察步骤。真实入口确定后补齐，未补齐不得声称可独立执行。复用历史案例或 [场景构造 Skill 模板](assets/scenario-construction/SKILL.md)；系统场景优先组合模块已有构造能力。
5. 核心契约及未定业务语义由人审核；已有明确批准的规则沿用，常规实现选择由 Agent 决定。已批准契约不得被实现静默修改。
6. 完成实现时同步维护 [实现知识](references/module-implementation.md)：关键路径、机制、存储及事务边界、并发与恢复、决策原因、修改影响和已知限制。只保留接续研发所需知识，不复制整段对话或重复架构规则。
7. 完成质量审查，按已确定范围先验证受影响模块的独立功能，再验证受影响系统业务、接口衔接、跨模块一致性及恢复。文档不变也可能需要复验；不默认执行全量回归，按影响和风险选择，记录不适用、未运行及原因。按实际入口和契约逐项核对功能结果、领域结果及必要底层证据；记录真正执行的操作、命令、版本和证据。
8. 重要状态变化须有可查的领域事件。规则拒绝、处理异常，或无法从返回值和存储中查明判定依据时，必须打印详细的结构化日志。按请求标识核验具体规则或失败环节、脱敏依据、原因和处置。必需日志缺失、只有“失败”或原因不符，该分支不能通过验收；日志不能代替实际存储核对。
9. 验收时逐项回查开发前的文档影响分析，检查受影响模块的三类长期文档及系统级架构/验收资料与当前实现一致、入口可用、必要知识已沉淀；记录范围变化、未解决缺口和实际复验结果。**无历史上下文验收为可选项**，仅在用户选择或已约定的验收计划中启用；默认在当前会话检查，不自动启动新 Agent 或完整回归。启用时使用 [两阶段检查提示词](references/context-free-review.md)：先只读文档、登记缺失，再读相关源码核对。
10. 确认任务验收完成、必要知识及证据已保存后，归档会话，清理本任务的临时研发资料；宿主不支持归档时说明待人工完成。无需另建长期任务记忆文件。保留模块文档、代码、可复用案例、版本及验收证据；未验收任务保留接续所需上下文。

## 绘图能力

需要绘制架构图时才读取 [绘图规范与组件 API](references/diagram-standard.md)。将 assets/diagram.js 和 assets/diagram.css 复制到目标项目文档目录，按 [examples/index.html](examples/index.html) 生成可浏览器直接打开的 HTML。

- 使用标准组件描述节点、关系、坐标和必要折点，不重复生成底层 SVG 样式。
- Agent 负责全部绘制及修改。禁止把绘图任务转成开发自动布局、拖拽编辑器、人工编辑工具或新 DSL。
- 检查语义、箭头、基数、标签、交叉及裁切；能使用浏览器则实际渲染检查，否则说明未验证。人只审核结果、通过对话提出修改。
- 图形不替代契约文字；不混用不同图例的含义。

## 交付要求

每个模块维护三类长期资料，人和 Agent 共用，按需阅读：

| 文件 | 内容与入口 |
|---|---|
| architecture.md | [架构契约](references/module-contract.md)：职责、领域对象、规则、状态、不变量、输入输出、数据流及必要图形 |
| implementation.md | [实现知识](references/module-implementation.md)：恢复有效研发知识，定位代码，理解机制、理由、影响与限制 |
| acceptance.md | [验收手册](references/module-acceptance.md)：可复用的历史案例及场景构造 Skill，明确准备、执行、观察、判断和清理步骤 |

系统级文档维护整体架构及 [系统级验收手册](references/system-acceptance.md)，必要时维护系统级实现导航，不要求重复复制各模块实现文档。系统和模块验收手册都包含历史案例与场景构造 Skill。资料较多时保留入口并拆分附件，系统级图可复用。场景构造 Skill 属于验收资料，不增加一套长期任务记忆；历史案例与当次执行证据分开保存。参考 [支付契约](examples/payment-debit.md)、[支付模块验收示例](examples/payment-acceptance.md) 和 [系统级/页面验收示例](examples/payment-system-acceptance.md)，不要把教学示例当作真实运行记录。

最终报告区分设计、实现、真实验证、剩余风险。不可虚构测试和生产证据。
