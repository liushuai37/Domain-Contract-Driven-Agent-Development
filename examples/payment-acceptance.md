# 支付扣款验收演示

本例将[支付扣款契约](payment-debit.md)展开为模块级验收操作。这里假定目标支付扣款能力对外提供 API、无独立业务页面；面向商户的完整系统及页面功能验收参见[系统级与页面示例](payment-system-acceptance.md)。参照[验收手册模板](../references/module-acceptance.md)和[场景构造 Skill](../assets/scenario-construction/SKILL.md)使用。

**这是未执行的教学案例。本仓库没有支付服务、数据库或故障注入设施。** 下文的 URL、接口、表名、字段和配置名均是假设映射，不能据此认定真实项目存在这些设施。接入项目后，先替换并验证映射，再运行；未绑定的入口列为缺口。

## 目录

- [案例与证据](#案例与证据)
- [执行环境与示例映射](#执行环境与示例映射)
- [PAY-002：余额恰好够支付](#pay-002余额恰好够支付)
- [其他场景怎么构造和判断](#其他场景怎么构造和判断)
- [重复执行与收尾](#重复执行与收尾)

## 案例与证据

历史已验证案例：**暂无**。下面是从契约独立推导的候选案例，均为“待绑定环境、未执行”。执行通过后才可附上版本和证据，纳入历史案例；旧版本通过也不能代替本次结果。

| ID | 场景 | 独立预期 |
|---|---|---|
| PAY-001 | 余额 150 元，支付 100 元 | 成功；余额 50 元；一条 100 元扣款流水 |
| PAY-002 | 余额恰好 100 元，支付 100 元 | 成功；余额 0 元；一条 100 元扣款流水 |
| PAY-003 | 余额 80 元，支付 100 元 | 失败；余额 80 元；无扣款流水；余额不足日志 |
| PAY-004 | 扣款前读取余额超时 | 失败；初始余额不变；无扣款流水；比较未执行 |
| PAY-005 | 钱包已扣款，回执丢失 | 先处理中；查实后成功；全程只扣一次 |
| PAY-006 | 同订单成功后再次提交 | 返回原支付单；余额和流水不再变化 |

每次执行记录：案例 ID、契约版本、代码提交、环境、运行标识、实际命令、响应、查询前后值、日志/调用证据、通过或失败、未执行项。证据需能在会话归档后访问，不能只写“测试通过”。

## 执行环境与示例映射

示例仅处理已授权用户的钱包扣款。测试钱包没有其他收支。金额单位为整数分；`SUCCESS`、`FAILED`、`PROCESSING` 分别对应契约中的成功、失败、处理中。

| 资源 | 假设映射；接入时核实实际位置 |
|---|---|
| 支付入口 | `POST /payments`，成功同步返回 HTTP 200 和 `paymentId/status` |
| 测试环境 | `PAYMENT_BASE_URL=https://payment.example.test`，`.test` 为演示地址 |
| MySQL | 已配置的登录项 `payment-test`，隔离库 `payment_demo` |
| 钱包 | `wallet(wallet_id, available_fen)` |
| 支付单 | `payment_order(payment_id, merchant_id, order_id, wallet_id, amount_fen, status)` |
| 扣款流水 | `wallet_debit(ledger_id, payment_id, wallet_id, amount_fen)`；每行表示一笔已提交扣款 |
| 日志 | `PAYMENT_LOG` 指向测试环境实际日志文件，包含 `correlationId` |
| 数据构造 | 本例用隔离测试库 SQL；真实项目优先填写已存在的 fixture 命令及清理命令 |

真实项目需补齐访问权限、鉴权参数、服务版本和查询连接。若钱包在外部系统，使用该系统的测试查询接口核对余额和流水，不能用支付库中的缓存值替代。异步接口还须给出实际查单命令、轮询间隔和等待上限。

## PAY-002：余额恰好够支付

### 1. 先写预期，再准备数据

依据契约“可用余额大于等于支付金额时允许扣款”，`10000 >= 10000` 应通过；按算术推导，`10000 - 10000 = 0`。支付单成功且只产生一条 `10000` 分扣款流水。预期不从支付接口的实际输出反推。

本轮示例标识：商户 `M-ACC`，订单 `O-ACC-001`，钱包 `W-ACC-001`，请求 `req-acc-001`。每次新一轮都换一组标识；先确认测试商户和钱包支付授权已由项目的真实 fixture 建立。

以下 SQL 只适用于上表的假设表结构和允许直接准备钱包的隔离环境。真实模型要求开户、充值账务或其他关联数据时，必须换成完整 fixture，不能只补一行余额。

```bash
mysql --login-path=payment-test payment_demo <<'SQL'
INSERT INTO wallet (wallet_id, available_fen)
VALUES ('W-ACC-001', 10000);
SELECT wallet_id, available_fen
FROM wallet WHERE wallet_id = 'W-ACC-001';
SELECT COUNT(*) AS order_count FROM payment_order
WHERE merchant_id = 'M-ACC' AND order_id = 'O-ACC-001';
SELECT COUNT(*) AS debit_count FROM wallet_debit
WHERE wallet_id = 'W-ACC-001';
SQL
```

继续前必须读到：钱包恰好一行且 `available_fen=10000`，`order_count=0`，`debit_count=0`。任一项不符，停止本例并修复前置数据，不能当作支付验收失败或覆盖旧结果。

### 2. 在支付入口发起一次请求

先将 `PAYMENT_BASE_URL` 设置为已核实的测试服务地址，按真实项目补齐鉴权。保留本次响应的 HTTP 状态及正文。

```bash
curl --include --request POST "${PAYMENT_BASE_URL:?}/payments" \
  --header 'Content-Type: application/json' \
  --header 'X-Request-ID: req-acc-001' \
  --data '{"merchantId":"M-ACC","orderId":"O-ACC-001","walletId":"W-ACC-001","amountFen":10000}'
```

按本演示映射，预期 HTTP 200，正文 `status="SUCCESS"`，`paymentId` 非空。记下实际单号，下一步与支付单查询返回的 `payment_id` 精确比对，不能只看页面“支付成功”。

### 3. 在权威存储核对三个结果

```sql
SELECT payment_id, merchant_id, order_id, wallet_id, amount_fen, status
FROM payment_order
WHERE merchant_id = 'M-ACC' AND order_id = 'O-ACC-001';

SELECT wallet_id, available_fen
FROM wallet WHERE wallet_id = 'W-ACC-001';

SELECT d.ledger_id, d.payment_id, d.wallet_id, d.amount_fen
FROM wallet_debit d
JOIN payment_order p ON p.payment_id = d.payment_id
WHERE p.merchant_id = 'M-ACC' AND p.order_id = 'O-ACC-001';

SELECT COUNT(*) AS debit_count, COALESCE(SUM(amount_fen), 0) AS debit_total_fen
FROM wallet_debit WHERE wallet_id = 'W-ACC-001';
```

在同一测试库执行以上查询。第一组恰好一张支付单：钱包 `W-ACC-001`、金额 `10000`、状态 `SUCCESS`，单号与响应一致。第二组余额 `0`。第三组恰好一条流水，单号和钱包匹配、金额 `10000`。第四组 `debit_count=1`、`debit_total_fen=10000`，防止遗漏挂到错误支付单下的额外扣款。

### 4. 按请求号查询判定日志

```bash
rg -n -F 'req-acc-001' "${PAYMENT_LOG:?}"
# 没有 rg 时：grep -nF 'req-acc-001' "$PAYMENT_LOG"
```

逐条核对日志中的请求号、支付单号、规则 `AVAILABLE_BALANCE` 及版本、实际值 `availableFen=10000` 和 `amountFen=10000`、条件 `availableFen >= amountFen`，以及“通过”的结果。字段名和通过值应按实际日志契约映射。仅匹配到请求号或一个“成功”关键词不算完成核验。

返回值、存储、判定日志均符合时，本例通过。日志不能代替余额与流水查询；查询不到必需日志，也不能把该项记作通过。

## 其他场景怎么构造和判断

每个场景独立准备数据，不能沿用已经扣空的钱包。纯余额校验可以使用固定输入的测试替身；整笔支付验收仍核对真实测试存储。

| 场景 | 数据与执行条件 | 关键判定与观察 |
|---|---|---|
| PAY-003 余额不足 | 新钱包 `8000` 分，新订单支付 `10000` 分 | `FAILED`；余额仍为 `8000`；扣款流水为 0。按本次请求号查 `INSUFFICIENT_BALANCE`、`8000 < 10000`、终止扣款；另用下游调用记录或替身断言扣款调用为 0。 |
| PAY-004 读取超时 | 新钱包 `15000` 分；仅在扣款前“读取余额”处注入超时，并用注入命中记录证明 | `FAILED`；余额仍为 `15000`；流水为 0；扣款调用为 0。日志为 `BALANCE_READ_TIMEOUT`，余额比较未执行，未读到的余额不能写成 0。 |
| PAY-005 已扣款失回执 | 新钱包 `15000` 分；在钱包已提交余额和流水之后、支付模块接收结果之前丢弃回执；按本订单限定注入 | 支付单先 `PROCESSING`，此时余额已为 `5000`、流水一条 `10000`；按原单号执行项目真实查单/恢复入口，查实后 `SUCCESS`。再次查询余额与流水均不增加扣款。 |
| PAY-006 成功后重试 | 完成 PAY-002 后，保留订单、钱包和金额，使用新请求号 `req-acc-002` 重发相同业务请求 | 响应仍为同一 `paymentId` 和成功状态；重跑上述 SQL，余额仍为 0、流水仍只有一条。两次调用的日志分别关联，不能用同一请求号掩盖重复调用。 |

接入 PAY-004/005 时，在手册填写实际故障开关或替身启动命令、命中查询、恢复命令，以及查单入口和最大等待时间。没有这些能力时记为“构造入口缺失，未执行”。不能用 `UPDATE ... SET status='PROCESSING'` 代替回执丢失；它没有制造“扣款已提交而支付模块未知”的执行过程。

对拒绝和超时，必须同时证明“为何失败”和“未扣款”。没有成功日志只说明没有查到该日志，不能独立证明未发生扣款。未知结果一直未查实则验收未完成，不能自行改成失败以结束场景。

## 重复执行与收尾

先保存响应、查询结果和日志证据，再撤销本轮故障开关、隔离测试数据及临时配置。使用项目提供的按运行标识清理入口；本文未提供真实清理脚本，不对既有账务执行批量删除。无法清理时保留并标记本轮数据，下轮创建全新测试钱包与订单。

已通过且有复用价值的场景，可登记到历史案例索引，保留独立预期、数据构造方法、实际入口、验证命令、已验证版本和证据链接。未执行的教学示例仍保持未执行标记；后续新用户可以请求场景构造 Skill 按实际规则生成新的边界数据和操作步骤。
