# 3DCA-diagram

独立的架构绘图 Skill 与 HTML 渲染组件。支持概念关系图、模块图、输入输出契约图、领域对象图、状态图及数据流图（DFD）。

从 [Domain Contract-Driven Agent Development](https://github.com/liushuai37/Domain-Contract-Driven-Agent-Development) 拆分而来。绘图组件沿用原有标记和行为，无运行时第三方依赖；不依赖 DCDAD 的文档结构或方法论。

## 使用

- 将仓库目录作为 Skill 提供给 Agent，入口为 [SKILL.md](SKILL.md)。
- 将 [diagram.js](assets/diagram.js) 与 [diagram.css](assets/diagram.css) 复制到项目的文档资源目录，按[绘图规范](references/diagram-standard.md)编写 HTML，使用相对路径加载。
- 直接用浏览器打开 [六类图样本](examples/index.html)（本地文件）。已有图的自定义元素和属性保持兼容。
- 修改组件时打开 [组件自检](tests/browser.html)，确认全部用例通过且 `body[data-result="pass"]`。

图描述已确定的设计，不取代文字契约或业务验收。无自动布局、图形编辑器或后台服务。

[MIT 许可证](LICENSE)
