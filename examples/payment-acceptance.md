# 支付模块验收样本

**虚构映射，全部候选案例未执行，无已验证历史案例。** 按[钱包支付契约](payment-debit.md)推导预期。仅在已授权的隔离环境中，核实服务版本、鉴权、测试数据、权威查询、日志和复位入口后替换样本值。缺少必要映射时列出阻塞项。

## 候选向量

金额均为分，每次支付 `10000`。钱包已授权且无其他收支。流水指本次已提交的扣款，每条金额须为 `10000`。每行独立构造，重试在同一行内复用原业务键。

| ID | 规则 | 原余额及条件 | 预期支付单 | 预期余额 / 流水数 |
|---|---|---|---|---|
| PAY-001 | R1–R3 | 15000 | SUCCESS | 5000 / 1 |
| PAY-002 | R2、R3 | 10000，恰好够扣 | SUCCESS | 0 / 1 |
| PAY-003 | R2、R3 | 8000 | FAILED | 8000 / 0 |
| PAY-004 | R2、R3 | 15000，扣款前读取余额超时 | FAILED | 15000 / 0 |
| PAY-005 | R3、R4 | 15000，扣款提交后丢失回执 | PROCESSING → 查实后 SUCCESS | 查单前后均为 5000 / 1 |
| PAY-006 | R1、R5 | 10000，成功后重发 | 原单 SUCCESS | 重试前后均为 0 / 1 |

## PAY-002 执行与断言

假定支付模块提供 `POST /payments` 且无页面，调用测试钱包。单独验证钱包模块时从钱包扣款入口传入支付单号、钱包和金额。验证跨模块业务另从[商户实际入口](payment-system-acceptance.md)发起。

### 构造与回读

先固定 `10000 >= 10000` 和 `10000 - 10000 = 0`。替换本轮商户、订单、钱包、请求号，保持下列命令中的标识一致。优先用项目 fixture 完成开户、充值和授权。仅在隔离测试库允许直接准备独立钱包时使用下列 INSERT。已由 fixture 建好钱包时只执行查询。

```bash
mysql --login-path=payment-test payment_demo <<'SQL'
INSERT INTO wallet (wallet_id, available_fen) VALUES ('W-ACC-001', 10000);
SELECT wallet_id, available_fen FROM wallet WHERE wallet_id = 'W-ACC-001';
SELECT COUNT(*) AS order_count FROM payment_order
WHERE merchant_id = 'M-ACC' AND order_id = 'O-ACC-001';
SELECT COUNT(*) AS debit_count FROM wallet_debit WHERE wallet_id = 'W-ACC-001';
SQL
```

确认授权有效、钱包恰好一行且余额为 `10000`，订单数与流水数均为 `0`。前置不符则停止本例，标记构造阻塞。

### 调用

将 `PAYMENT_BASE_URL` 绑定到实际测试服务，按项目注入鉴权。保留脱敏请求、响应状态和正文。

```bash
curl --include --request POST "${PAYMENT_BASE_URL:?}/payments" \
  --header 'Content-Type: application/json' \
  --header 'X-Request-ID: req-acc-001' \
  --data '{"merchantId":"M-ACC","orderId":"O-ACC-001","walletId":"W-ACC-001","amountFen":10000}'
```

同步成功预期 HTTP 200、`status=SUCCESS`、`paymentId` 非空。异步入口按实际契约另定受理、查单、轮询间隔与等待上限。

### 权威查询

假定下列 MySQL 表同属测试库 `payment_demo`。外部钱包改用钱包侧权威查询，按实际单号关联，禁止用支付缓存代替账务。

```sql
SELECT payment_id, merchant_id, order_id, wallet_id, amount_fen, status
FROM payment_order
WHERE merchant_id = 'M-ACC' AND order_id = 'O-ACC-001';

SELECT wallet_id, available_fen FROM wallet WHERE wallet_id = 'W-ACC-001';

SELECT d.ledger_id, d.payment_id, d.wallet_id, d.amount_fen
FROM wallet_debit d
JOIN payment_order p ON p.payment_id = d.payment_id
WHERE p.merchant_id = 'M-ACC' AND p.order_id = 'O-ACC-001';

SELECT COUNT(*) AS debit_count, COALESCE(SUM(amount_fen), 0) AS debit_total_fen
FROM wallet_debit WHERE wallet_id = 'W-ACC-001';
```

依次核对四组结果。

1. 唯一支付单，单号与响应相同，钱包 `W-ACC-001`，金额 `10000`，状态 `SUCCESS`。
2. 唯一钱包，余额 `0`。
3. 恰好一条流水，单号、钱包、金额与支付单一致。
4. 钱包全部扣款 `debit_count=1` 且 `debit_total_fen=10000`，排除挂在其他单号下的重复扣款。

### 判定依据

```bash
rg -n -F -- 'req-acc-001' "${PAYMENT_LOG:?}"
```

精确核对 `correlationId`、支付单号、`AVAILABLE_BALANCE`、版本、两个比较值均为 `10000`、比较条件及通过结果。按单号核实状态转换和提交事件。按契约逐项核对响应、领域状态、权威账务和必需日志，缺证据不得通过。

## 变体与复位

- **PAY-003 / 004** 按向量换初始余额，分别查 `INSUFFICIENT_BALANCE` 与 `BALANCE_READ_TIMEOUT`。前者检查 `8000 < 10000`，后者仅在读取环节注入超时并确认命中、比较未执行。两者都用调用记录或替身核对后续扣款执行次数为零，再查余额和流水。
- **PAY-005** 仅对本单在钱包提交之后、支付模块接收之前阻断回执。留存命中证据，独立确认已扣款。按原单号执行真实查单恢复入口，前后复查账务。禁止直接修改支付状态。超出等待上限仍未知时记录未查实，不能改判业务失败。
- **PAY-006** 用新数据先执行 PAY-002。仅替换请求号为 `req-acc-002`，重发原请求，断言两次响应的单号与成功状态一致，重跑查询，分别关联两次日志。另测 R5 冲突时，仅改变金额或钱包，断言拒绝、保留原单、无新增扣款。
- **故障控制** 绑定真实开关、触发顺序、命中查询、撤销命令和恢复入口。缺失则记未执行。
- **每轮** 分列预期和实际，记录案例、版本、环境、时间、标识、命令、结果及可追溯证据。保存证据后撤销本轮注入和临时配置，按运行标识清理本轮数据并回读。清理受阻则标明遗留项，下轮换新数据。仅将实际通过且可复用的案例纳入历史索引。
