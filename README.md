# AI 自动化测试生成 Agent

这是一个完整的 TypeScript 项目，用来演示“AI Agent 自动生成测试”的闭环流程。Agent 会读取业务代码、接口契约和历史 bug 记录，通过 OpenAI 生成 Jest 测试，写入测试文件，运行 Jest，并在测试失败时把错误信息反馈给模型继续修复。

## 项目背景

很多团队知道哪些行为应该补测试，但由于回归测试编写重复、耗时，测试覆盖缺口会长期存在。这个项目展示了一个可落地的 Agent 工作流：

1. 收集源码、接口契约和历史 bug 上下文。
2. 使用大模型生成聚焦的 Jest 测试。
3. 自动运行生成的测试。
4. 将编译错误或运行失败反馈给大模型。
5. 测试通过或达到最大重试次数后停止。

## 技术栈

- Node.js + TypeScript
- Jest + ts-jest
- OpenAI Chat Completions API
- Commander CLI
- dotenv 本地环境变量配置

## 项目结构

```text
src/
  agent/
    context-loader.ts   # 读取源码、契约文档和历史 bug
    generator.ts        # 编排生成、写入测试和失败修复循环
    jest-runner.ts      # 运行 Jest 并捕获输出
    openai-client.ts    # OpenAI 兼容的 Chat Completions 客户端
    prompt-builder.ts   # 构建初始提示词和修复提示词
  sample-app/
    order.ts            # 示例业务逻辑
    payment.ts
    user.ts
contracts/              # 作为测试上下文的行为契约
bugs/                   # 作为回归上下文的历史 bug 记录
generated-tests/         # AI 生成测试的默认输出目录
```

## 安装与配置

```bash
npm install
cp .env.example .env
```

在 `.env` 中配置 API Key：

```bash
OPENAI_API_KEY=sk-your-api-key
OPENAI_MODEL=gpt-4.1-mini
```

如果使用 OpenAI 兼容服务，也可以配置：

```bash
OPENAI_BASE_URL=https://your-provider.example/v1
```

## 运行内置测试

```bash
npm test
```

## 不调用 OpenAI 预览提示词

```bash
npm run agent:generate -- --target src/sample-app/order.ts --contract contracts/order.md --bugs bugs/order-bugs.md --dry-run
```

## 使用 OpenAI 生成测试

```bash
npm run agent:generate -- --target src/sample-app/order.ts --contract contracts/order.md --bugs bugs/order-bugs.md
```

默认情况下，Agent 会写入：

```text
generated-tests/order.generated.test.ts
```

也可以指定输出路径：

```bash
npm run agent:generate -- --target src/sample-app/payment.ts --contract contracts/payment.md --bugs bugs/payment-bugs.md --output generated-tests/payment.generated.test.ts
```

## Demo 命令

```bash
npm run demo
```

该命令会运行内置示例测试，并打印一条可直接使用的 Agent 命令。

## Agent 流程

```mermaid
flowchart TD
  cli[CLI] --> contextLoader[上下文加载器]
  contextLoader --> sourceCode[业务源码]
  contextLoader --> contracts[契约文档]
  contextLoader --> bugReports[历史 Bug]
  contextLoader --> promptBuilder[提示词构建器]
  promptBuilder --> openaiClient[OpenAI 客户端]
  openaiClient --> testWriter[测试写入器]
  testWriter --> jestRunner[Jest 运行器]
  jestRunner --> resultCheck{测试通过}
  resultCheck -->|是| finalReport[最终报告]
  resultCheck -->|否| repairPrompt[修复提示词]
  repairPrompt --> openaiClient
```

## 作品集描述

我构建了一个用于自动化测试补全的 AI Agent 工作流。它会读取 TypeScript 业务代码、行为契约和历史 bug 记录，然后通过 OpenAI 生成 Jest 单元测试。Agent 会自动运行生成的测试，捕获编译错误或运行失败，并通过修复提示词继续迭代，直到测试通过或达到重试上限。这个项目模拟了真实研发场景中减少测试债务、提升回归覆盖率、降低边界条件测试编写成本的流程。

## 接入真实代码库

- 将 `--target` 指向真实业务模块。
- 添加描述预期行为和边界条件的 Markdown 契约文档。
- 添加历史 bug 或线上事故记录作为回归上下文。
- 运行 Agent，并在提交前人工审查生成的测试。
