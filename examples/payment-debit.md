# 钱包支付契约样本

虚构规则 `demo-v1`，未执行。仅复用契约结构与断言方式。目标项目的规则、入口及字段须从已确认的契约取得。

## 边界和关联键

- 限定已授权的钱包扣款。排除退款和商户结算。金额均用整数分表示，100 元为 `10000` 分。
- 商户输入 `merchantId=M01`、`orderId=O1001`、`walletId=W01`、`amountFen=10000`。支付模块持有支付单，返回 `paymentId` 和 `status`。样本单号 `P1001`，实际核验时取返回值比对存储。
- 钱包模块按支付单号、钱包和金额校验余额、扣款、登记流水。每张支付单只关联一个钱包，一个钱包可对应多张支付单。
- 用商户号与订单号定位支付单，用支付单号关联流水，用钱包标识查询权威余额。每次尝试使用独立请求号关联日志。

## 规则与状态转换

| 规则 | 触发条件 | 必须满足 |
|---|---|---|
| R1 订单唯一 | 首次受理 | 同一商户订单只建一张支付单，初态 `PROCESSING` |
| R2 余额校验 | 读取可用余额 | 只读判定 `availableFen >= amountFen`，不足或读取超时均终止扣款，区分判定依据 |
| R3 扣款结果 | 已确认提交或已确认终止且未扣款 | 提交后为 `SUCCESS`，余额减少扣款额且成功流水恰好一条。终止未扣款为 `FAILED`，余额不变、无扣款流水 |
| R4 结果未知 | 扣款请求已发出，回执丢失 | 保持 `PROCESSING`，按原单号查钱包，查实后按 R3 转入终态。禁止凭超时判失败或重复扣款 |
| R5 重试 | 商户订单键相同 | 钱包和金额一致时返回原单当前结果。任一不一致则拒绝并保留原单。两种情况均不再扣款 |

## 判定证据

只读校验向调用方返回通过或失败。按请求号核对规则、版本、输入依据和后续处置。下列 JSON 为 `req-02` 的预期字段，禁止当作采集到的日志。

```json
{
  "correlationId": "req-02",
  "paymentId": "P1001",
  "module": "wallet",
  "operation": "checkBalance",
  "ruleId": "AVAILABLE_BALANCE",
  "ruleVersion": "demo-v1",
  "availableFen": 8000,
  "amountFen": 10000,
  "expected": "availableFen >= amountFen",
  "result": "REJECTED",
  "reasonCode": "INSUFFICIENT_BALANCE",
  "reason": "可用余额不足",
  "action": "STOP_BEFORE_DEBIT"
}
```

另取独立请求 `req-03` 触发余额读取超时。要求日志标明读取环节、`BALANCE_READ_TIMEOUT`、比较未执行和终止扣款，禁止将未知余额填为零。两种失败均核对时间、关联键、脱敏依据、扣款执行调用数为零及权威账务。按 [PAY-001 至 PAY-006](payment-acceptance.md) 取输入向量和查询断言。
