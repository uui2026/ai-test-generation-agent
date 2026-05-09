# 支付契约

`validatePaymentRequest(request)` 用于校验支付请求。

规则：

- 金额必须为正数且为有限值。
- 金额最多只能有两位小数。
- 支持的币种为 USD、CAD 和 GBP。
- 幂等键必须是 16 到 64 位 URL 安全字符。

`decidePaymentTransition(currentStatus, requestedStatus)` 用于校验支付状态流转。

允许的状态流转：

- pending -> authorized, failed
- authorized -> captured, failed
- captured -> refunded
- failed -> 无可用流转
- refunded -> 无可用流转

只有流转到 `captured` 时才应该向客户扣款。
