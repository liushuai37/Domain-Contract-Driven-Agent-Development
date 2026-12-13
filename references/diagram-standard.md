# 生成和校验架构图

按需选图。将 [diagram.js](../assets/diagram.js) 和 [diagram.css](../assets/diagram.css) 复制到目标项目文档资源目录，复用已有副本。生成可直接打开的 HTML，使用相对路径。修改时直接编辑节点、连线和坐标。保留文字契约，与图一起版本化。

| 图类 | 节点 kind | 连线 kind | 语义 |
|---|---|---|---|
| 概念图 | concept, core-concept | relation | 名词—动词—名词 |
| 模块图 | component, interface, boundary | dependency, association | 组件、接口、边界与依赖 |
| 契约图 | module, input, output | flow | 输入与输出 |
| 领域对象图 | entity, value-object | association, aggregation, composition, inheritance | 对象属性、关系及基数 |
| 状态图 | initial, state, final | transition | 事件及守卫条件 |
| DFD | external, process, datastore | flow | 外部实体、处理、存储与数据流 |

## 生成

按 [HTML 样本](../examples/index.html) 选取所需的 `diagram-canvas`，保留样式引用和带 `defer` 的脚本。自定义元素必须闭合，节点和连线是画布的直接子元素。显式布局，复用组件渲染，勿另建 SVG 实现、自动布局、编辑器或 DSL。

- `diagram-canvas` 设正数逻辑尺寸 `width`、`height`（默认 800×400）及可访问名称 `label`。
- `d-node` 设全页唯一的 `id`、`kind`、左上角 `x`、`y`、尺寸 `w`、`h`（默认 140×60）和文本 `label`。仅 `initial`、`final`、`boundary` 可省标签。`note` 可用于注释，`boundary` 只分组。圆形节点宽高相等。仅实体和值对象允许 `fields`，用 `|` 分隔属性，最小高度分别为 34 或 49 加属性数乘 16。
- `d-edge` 的 `from` 和 `to` 指向同一画布的节点。明确 `kind`（默认 `relation`）和关系、事件或数据名称 `label`。用 `from-card`、`to-card` 标基数。用 `via="300,90 300,210"` 指定折点，自环必须设置。用 `label-x`、`label-y` 调整标签中心。

## 核对

1. 概念关系能读成主谓宾。普通关联无箭头。聚合与组合的整体在 `from`，继承指向父类，依赖指向被依赖方。核对领域对象基数、状态守卫、数据来源和去向。
2. 节点和折点均在画布内。检查端点、交叉、标签遮挡和裁切。复杂图按视角拆开，避免混用图例。
3. 用浏览器打开目标 HTML，逐个检查 `diagram-canvas` 的 `data-status="ok"` 及 SVG 实际显示。修改组件时另运行[组件自检](../tests/browser.html)，核对 `body` 的 `data-result="pass"`。未能渲染时明确列为未验证。
