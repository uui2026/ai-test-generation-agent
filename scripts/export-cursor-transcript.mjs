#!/usr/bin/env node
/**
 * 将 Cursor agent-transcript .jsonl 导出为可读 Markdown（UTF-8）。
 * 用法: node scripts/export-cursor-transcript.mjs <输入.jsonl> [输出.md]
 */
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import path from "node:path";

function extractPatchSummary(input) {
  if (typeof input !== "string") return JSON.stringify(input, null, 0).slice(0, 200);
  const lines = input.split("\n").slice(0, 12);
  const head = lines.join("\n");
  if (head.length > 800) return `${head.slice(0, 800)}…`;
  return head;
}

function contentToMarkdown(role, content) {
  if (!Array.isArray(content)) {
    return typeof content === "string" ? content : JSON.stringify(content, null, 2);
  }

  const parts = [];
  for (const block of content) {
    if (block.type === "text" && block.text) {
      parts.push(block.text.trimEnd());
    } else if (block.type === "tool_use" && block.name) {
      let detail = "";
      if (block.name === "ApplyPatch" && typeof block.input === "string") {
        const m = block.input.match(/^\*\*\* (Add File|Update File): (.+)$/m);
        detail = m ? ` — ${m[1]}: \`${m[2]}\`` : "";
      } else if (block.input && typeof block.input === "object") {
        detail = ` — \`${JSON.stringify(block.input).slice(0, 120)}…\``;
      }
      parts.push(`\n_（工具: ${block.name}${detail}）_\n`);
    }
  }
  return parts.join("\n\n").trim();
}

async function main() {
  const [, , inPath, outPathArg] = process.argv;
  if (!inPath) {
    console.error("用法: node scripts/export-cursor-transcript.mjs <输入.jsonl> [输出.md]");
    process.exit(1);
  }

  const outPath =
    outPathArg ||
    path.join(
      process.cwd(),
      "docs",
      `cursor-transcript-${path.basename(inPath, ".jsonl").slice(0, 8)}.md`
    );

  const rl = createInterface({ input: createReadStream(inPath, { encoding: "utf8" }) });
  let index = 0;
  const sections = [
    "# Cursor 会话导出",
    "",
    `源文件: \`${inPath}\``,
    "",
    "---",
    ""
  ];

  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let row;
    try {
      row = JSON.parse(trimmed);
    } catch {
      sections.push(`_（第 ${++index} 行 JSON 解析失败，已跳过）_`, "");
      continue;
    }
    index += 1;
    const role = row.role === "user" ? "用户" : row.role === "assistant" ? "助手" : row.role;
    const raw = row.message?.content;
    const body = contentToMarkdown(role, raw);
    sections.push(`## ${index}. ${role}`, "", body || "_（无文本内容）_", "", "---", "");
  }

  await writeFile(outPath, sections.join("\n"), "utf8");
  console.log(`已写入: ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
