const express = require("express");
const path = require("path");
const initDB = require("./database");

const app = express();
const PORT = 3000;

// 解析 JSON 请求体
app.use(express.json());

// 静态文件
app.use(express.static(path.join(__dirname, "public")));

// ====== API 接口 ======
// 获取所有练习列表
app.get("/api/exercises", async (req, res) => {
  try {
    const db = await initDB();
    const exercises = db.exec("SELECT id, title, level, audio_url FROM exercises");
    // db.exec 返回 [{columns: [...], values: [[...], ...]}]
    const rows = exercises[0]?.values || [];
    const result = rows.map(row => ({
      id: row[0],
      title: row[1],
      level: row[2],
      audio_url: row[3]
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "数据库错误" });
  }
});

// 获取某道练习
app.get("/api/exercise/:id", async (req, res) => {
  try {
    const db = await initDB();
    const id = parseInt(req.params.id);

    // sql.js 不支持参数化查询的 prepared statement
    // 用 exec + 手动过滤
    const all = db.exec("SELECT * FROM exercises");
    const rows = all[0]?.values || [];
    const exercise = rows.find(r => r[0] === id);

    if (!exercise) {
      return res.status(404).json({ error: "练习不存在" });
    }

    res.json({
      id: exercise[0],
      title: exercise[1],
      level: exercise[2],
      audio_url: exercise[3],
      transcript: exercise[4],
      questions: JSON.parse(exercise[5])
    });
  } catch (err) {
    res.status(500).json({ error: "数据库错误" });
  }
});

// 提交答案批改
app.post("/api/exercise/:id/submit", async (req, res) => {
  try {
    const db = await initDB();
    const id = parseInt(req.params.id);
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: "请提供 answers 数组" });
    }

    const all = db.exec("SELECT * FROM exercises");
    const rows = all[0]?.values || [];
    const exercise = rows.find(r => r[0] === id);

    if (!exercise) {
      return res.status(404).json({ error: "练习不存在" });
    }

    const questions = JSON.parse(exercise[5]);
    let correctCount = 0;
    const results = questions.map((q, i) => {
      const userAnswer = (answers[i] || "").trim().toLowerCase();
      const isCorrect = userAnswer === q.answer.toLowerCase();
      if (isCorrect) correctCount++;
      return {
        questionIndex: i,
        questionText: q.text,
        userAnswer: answers[i] || "",
        correctAnswer: q.answer,
        isCorrect
      };
    });

    res.json({
      exerciseId: id,
      total: questions.length,
      correctCount,
      results
    });
  } catch (err) {
    res.status(500).json({ error: "数据库错误" });
  }
});

// ====== 启动服务器 ======
async function start() {
  await initDB();
  app.listen(PORT, () => {
    console.log(`✅ IELTS Dictation 服务已启动`);
    console.log(`   http://localhost:${PORT}`);
  });
}

start();
