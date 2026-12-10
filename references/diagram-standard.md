# H5 架构图规范 v0.1

复用现有图形语义：UML 必要子集（[OMG UML](https://www.omg.org/spec/UML/)）、固定 DFD 图例、借鉴 Eric Evans 模式关系图的概念图，以及模块输入输出图。不是完整 UML 或 DFD 标准实现。

| 图类 | 节点 kind | 连线 kind | 语义 |
|---|---|---|---|
| 概念图 | concept, core-concept | relation | 名词—动词—名词 |
| 模块图 | component, interface, boundary | dependency, association | 组件、接口、边界与依赖 |
| 契约图 | module, input, output | flow | 输入与输出 |
| 领域对象图 | entity, value-object | association, aggregation, composition, inheritance | 对象属性、关系及基数 |
| 状态图 | initial, state, final | transition | 事件及守卫条件 |
| DFD | external, process, datastore | flow | 外部实体、处理、存储与数据流 |

公共节点 note 用于注释，boundary 是视觉分组，不自动判断归属。概念用椭圆，核心概念浅色填充；实体分栏矩形，值对象标注 «value object»；普通关联无箭头，聚合空心菱形和组合实心菱形在整体端 from，继承空心三角指向父类 to，依赖虚线箭头指向被依赖对象；状态圆角矩形、初态实心圆、终态同心圆；数据存储两条平行横线、过程圆角矩形、外部实体矩形。不要混用不同图类的含义。

## 组件调用

```html
<link rel="stylesheet" href="../assets/diagram.css">
<script defer src="../assets/diagram.js"></script>
<diagram-canvas width="600" height="180" label="概念关系图">
  <d-node id="a" kind="concept" x="20" y="55" w="150" h="60" label="分型"></d-node>
  <d-node id="b" kind="concept" x="420" y="55" w="150" h="60" label="笔"></d-node>
  <d-edge from="a" to="b" kind="relation" label="合法连接构成"></d-edge>
</diagram-canvas>
```

相对路径按输出位置调整；所有 HTML 自定义元素必须有闭合标签。普通浏览器打开即可，无需服务器或依赖。节点定义是普通 HTML，不另行引入绘图 DSL。

### diagram-canvas
width/height 为正数逻辑尺寸（默认 800×400）；label 为可访问名称。SVG 随容器缩放。

### d-node
id 全页唯一；kind 见表；x/y 为左上角；w/h 默认 140/60；label 为文本（initial/final/boundary 可空）；fields 仅用于 entity/value-object，以 | 分隔。圆形节点 w=h。实体标题和属性需足够高度。节点应在画布内。

### d-edge
from/to 为同画布节点 ID；kind 默认 relation；label 为语义、事件或数据名称；from-card/to-card 可选基数；via 为显式折点，例如 "300,90 300,210"；label-x/label-y 可覆盖默认标签中心。自环必须提供 via。默认直连，端点做基本几何裁切，不提供避障或自动布局。

## Agent 使用规则

- 图形的语义先于样式；每条概念关系可以读成完整句子，领域对象图不包含方法。
- Agent 显式指定节点坐标和连线，优先从左到右或上到下；为文字留空间。复杂图按视角拆分。
- 复用组件，不重复编写图形 SVG。没有人工编辑器；用户通过对话要求 Agent 调整 HTML。
- 在浏览器检查图形；组件只做基础参数检查，不检查所有重叠或领域规则。图形和契约一起版本化。
- 参考 examples/index.html，使用 tests/browser.html 自检。未运行浏览器时明确说明。
