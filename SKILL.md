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
2. **开发前明确文档影响**：架构知识是否需要修改及原因；需要新增或修改哪些实现知识；验收场景、预期和构造方法是否变化。记录在本次会话即可，不强制另建任务上下文文件。未完成设计须与已实现事实区分。
3. 按可独立验证的领域责任分解模块，明确边界、状态所有权、上下游及跨模块不变量。阅读 [方法](references/methodology.md) 与 [架构契约模板](references/module-contract.md)。定义领域对象、输入输出、状态机和数据流；无状态模块说明原因。模块不等于微服务。
4. **验收先行**：在 [验收手册](references/module-acceptance.md) 中先确定场景、输入、独立预期和判定依据，覆盖适用的边界及失败。预期依据领域定义、标准样本或人工推导，不允许由被测实现生成。记录具体发起入口、数据准备、返回字段、存储查询、日志命令及通过条件；实现相关入口确定后补齐，未补齐不得声称可独立执行。复用已验证案例，或按需使用 [场景构造 Skill 模板](assets/scenario-construction/SKILL.md) 协助准备新场景。
5. 核心契约及未定业务语义由人审核；已有明确批准的规则沿用，常规实现选择由 Agent 决定。已批准契约不得被实现静默修改。
6. 完成实现时同步维护 [实现知识](references/module-implementation.md)：关键路径、机制、存储及事务边界、并发与恢复、决策原因、修改影响和已知限制。只保留接续研发所需知识，不复制整段对话或重复架构规则。
7. 完成质量审查和独立验收，验证适用的跨模块组合及异常恢复。按业务分支核对实际输出、状态、权威存储、事件及下游调用；记录真正执行的命令、版本、证据和未验证事项。
8. 重要状态变化须有可查的领域事件。规则拒绝、处理异常，或无法从返回值和存储中查明判定依据时，必须打印详细的结构化日志。按请求标识核验具体规则或失败环节、脱敏依据、原因和处置。必需日志缺失、只有“失败”或原因不符，该分支不能通过验收；日志不能代替实际存储核对。
9. 验收时检查三份模块文档与本次改动一致、入口可用、必要知识已沉淀。**无历史上下文验收为可选项**，仅在用户选择或已约定的验收计划中启用；默认在当前会话检查，不自动启动新 Agent 或完整回归。启用时使用 [两阶段检查提示词](references/context-free-review.md)：先只读文档、登记缺失，再读相关源码核对。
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

资料较多时保留入口并拆分附件，系统级图可复用。场景构造 Skill 属于验收资料，不增加一套长期任务记忆；历史案例与当次执行证据分开保存。参考 [支付契约](examples/payment-debit.md) 和 [支付验收示例](examples/payment-acceptance.md)，不要把教学示例当作真实运行记录。

最终报告区分设计、实现、真实验证、剩余风险。不可虚构测试和生产证据。
