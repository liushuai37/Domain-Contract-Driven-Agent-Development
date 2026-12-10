# Domain Contract-Driven Agent Development (DCDAD)

领域契约驱动的 Agent 研发：人掌握领域、架构、契约与验证证据，Agent 自主实现代码。

本仓库本身就是一个可复用的开发 Skill。它包含研发方法、模块架构/实现/验收模板、场景构造 Skill 模板、可选的文档接手检查，以及零依赖 H5 绘图组件。不需要安装绘图软件，不需要人工拖拽或编辑图形。

## 使用

1. 克隆本仓库，将完整目录作为 Skill 加载（目录名建议为 domain-contract-driven-agent-development），或直接要求 Agent 阅读 [SKILL.md](SKILL.md)。安装位置取决于 Agent 宿主。
2. 指定功能和目标。需求分析后、开发前完成[文档影响分析](references/change-impact.md)，列出受影响的架构、实现、验收资料及模块级/系统级复验范围；任务上下文保存在会话中即可。
3. 先确定领域契约及独立验收预期。验收按真实功能入口发起：有页面就从页面操作，无页面走标准入口；按契约选择页面、API、存储、中间件及日志等证据。复用已有案例，或由场景构造 Skill 协助准备数据与执行条件。
4. 按契约实施，同步维护三类模块文档及受影响的系统级资料，让接手的人或 Agent 能恢复必要知识。按影响范围执行模块级及系统级验收，不默认全量回归。
5. 有绘图需要时，Agent 复制 assets/diagram.js 与 assets/diagram.css，生成可直接在浏览器打开的 HTML 图；不需要 npm 或服务器。通过对话修改图形。
6. 确认任务验收完成且必要知识、证据已保存后，归档会话并清理临时研发资料。

## 模块长期文档

| 目标文件 | 回答的问题 | 模板 |
|---|---|---|
| architecture.md | 模块应该做什么，边界和正确性是什么？ | [架构契约](references/module-contract.md) |
| implementation.md | 当前怎样实现、为什么如此，改动从哪里开始？ | [实现知识](references/module-implementation.md) |
| acceptance.md | 怎样构造、发起、查询并判定结果？ | [验收手册](references/module-acceptance.md) |

系统级维护整体架构及 [系统验收手册](references/system-acceptance.md)，不重复复制模块实现知识。模块级检验单个模块的功能与契约，系统级检验真实完整业务及跨模块一致性。两个层次的验收手册均分为**历史案例**与**场景构造 Skill**两部分；系统构造优先复用模块构造能力。历史案例用于快速复验；Skill 帮助新用户准备目标场景的数据、故障或并发条件，回读确认前置状态，再给出实际请求、SQL、日志查询和判断标准。历史案例的预期与当次运行证据分开保存。

**无历史上下文验收可选，默认不启用。** 需要时使用 [两阶段提示词](references/context-free-review.md)：先只读文档、记录缺失，再允许阅读相关源码核对一致性。不会自动增加新 Agent 或一轮完整回归。

## 资料

- [SKILL.md](SKILL.md)：唯一统一入口，按需加载参考资料。
- [研发方法](references/methodology.md)
- [模块架构契约模板](references/module-contract.md)
- [模块实现知识模板](references/module-implementation.md)
- [模块验收手册模板与通用验收规范](references/module-acceptance.md)
- [系统验收手册模板](references/system-acceptance.md)
- [需求变更影响分析清单](references/change-impact.md)
- [模块内场景构造 Skill 模板](assets/scenario-construction/SKILL.md)（接入真实构造入口后复用）
- [可选的无历史上下文验收提示词](references/context-free-review.md)
- [图例规范与组件 API](references/diagram-standard.md)
- [H5 组件 JS](assets/diagram.js) / [CSS](assets/diagram.css)
- [第三方支付扣款示例](examples/payment-debit.md)（用一笔 100 元支付说明契约、日志和验收）
- [支付模块验收手册示例](examples/payment-acceptance.md)（请求、SELECT、日志与故障构造；教学示例，未执行真实支付）
- [系统级支付与页面功能验收示例](examples/payment-system-acceptance.md)（教学示例，未运行真实系统）
- [同一笔支付的六类架构图](examples/index.html)（克隆后在浏览器打开）
- [浏览器自检](tests/browser.html)

## 原则

野心决定目标；模块划分控制复杂性；契约定义正确性；验收形成证据；长期运行建立信任。人的认知集中于领域和架构，不要求掌握具体类、方法与内部调用时序。

**研发知识的独立可恢复性**是核心原则：人和 Agent 共用模块文档，当前实现所需的有效研发知识集中保存在 implementation.md。完成验收后，旧会话可以归档，临时资料可以清理，后续接手不依赖历史聊天。

绘图复用 Concept Map、UML、DFD 等表达标准的必要子集，以 HTML/CSS/SVG 实现。Agent 显式安排节点和连线，组件处理样式、箭头和端点。没有自动布局、图形编辑器、人工修改界面、后台服务、PlantUML 或 Mermaid。

初版 v0.1；DCDAD 是项目方法名称，不是既有行业标准。许可证沿用 LICENSE。
