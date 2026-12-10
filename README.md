# Domain Contract-Driven Agent Development (DCDAD)

领域契约驱动的 Agent 研发：人掌握领域、架构、契约与验证证据，Agent 自主实现代码。

本仓库本身就是一个可复用的开发 Skill。它包含研发方法、模块契约模板、架构图规范和零依赖 H5 绘图组件。不需要安装绘图软件，不需要人工拖拽或编辑图形。

## 使用

1. 克隆本仓库，将完整目录作为 Skill 加载（目录名建议为 domain-contract-driven-agent-development），或直接要求 Agent 阅读 [SKILL.md](SKILL.md)。安装位置取决于 Agent 宿主。
2. 要求 Agent 按领域契约驱动方法设计或审查一个模块。
3. 审核领域对象、状态、数据流、输入输出和独立验收标准，再实施。
4. Agent 按需复制 assets/diagram.js 与 assets/diagram.css，生成可直接在浏览器打开的 HTML 图；不需要 npm 或服务器。
5. 图形不符合预期时，直接通过对话让 Agent 修改。

## 资料

- [SKILL.md](SKILL.md)：唯一统一入口，按需加载参考资料。
- [研发方法](references/methodology.md)
- [模块契约与验收模板](references/module-contract.md)
- [图例规范与组件 API](references/diagram-standard.md)
- [H5 组件 JS](assets/diagram.js) / [CSS](assets/diagram.css)
- [第三方支付扣款示例](examples/payment-debit.md)（用一笔 100 元支付说明契约、日志和验收）
- [同一笔支付的六类架构图](examples/index.html)（克隆后在浏览器打开）
- [浏览器自检](tests/browser.html)

## 原则

野心决定目标；模块划分控制复杂性；契约定义正确性；验收形成证据；长期运行建立信任。人的认知集中于领域和架构，不要求掌握具体类、方法与内部调用时序。

绘图复用 Concept Map、UML、DFD 等表达标准的必要子集，以 HTML/CSS/SVG 实现。Agent 显式安排节点和连线，组件处理样式、箭头和端点。没有自动布局、图形编辑器、人工修改界面、后台服务、PlantUML 或 Mermaid。

初版 v0.1；DCDAD 是项目方法名称，不是既有行业标准。许可证沿用 LICENSE。
