const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "data.db");

(async () => {
  const SQL = await initSqlJs();
  const buffer = fs.readFileSync(DB_PATH);
  const db = new SQL.Database(buffer);

  // 1. 查看所有表
  console.log("=== 数据库中的表 ===");
  const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
  console.log(tables);

  // 2. 查看 exercises 表结构
  console.log("\n=== exercises 表结构 ===");
  const schema = db.exec("PRAGMA table_info(exercises)");
  console.log("列名:", schema[0].columns);
  schema[0].values.forEach(col => {
    console.log(`  ${col[0]}: ${col[1]} (${col[2]})`);
  });

  // 3. 查看所有数据
  console.log("\n=== exercises 所有数据 ===");
  const data = db.exec("SELECT * FROM exercises");
  const rows = data[0].values;

  rows.forEach((row, i) => {
    console.log(`\n--- 第 ${i + 1} 条 ---`);
    console.log("ID:", row[0]);
    console.log("标题:", row[1]);
    console.log("难度:", row[2]);
    console.log("音频:", row[3] || "无");
    console.log("原文:", row[4] ? row[4].slice(0, 60) + "..." : "无");

    // 解析 JSON 题目
    const questions = JSON.parse(row[5]);
    console.log("题目数:", questions.length);
    questions.forEach((q, j) => {
      console.log(`  Q${j+1}: ${q.text.replace(/_{2,}/g, '____')} → 答案: ${q.answer}`);
    });
  });

  console.log("\n✅ 查询完成");
})();
