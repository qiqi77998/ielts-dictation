// sql.js 的 initSqlJs() 是 async 函数，返回 SQL 构造函数
const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "data.db");

let instance = null;
let initPromise = null;

module.exports = async () => {
  if (instance) return instance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const SQL = await initSqlJs();
    let db;

    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
      console.log("📂 加载已有数据库");
    } else {
      db = new SQL.Database();
      console.log("🆕 创建新数据库");
    }

    // 建表
    db.run(`
      CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        level TEXT DEFAULT 'intermediate',
        audio_url TEXT,
        transcript TEXT,
        questions TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 检查是否有数据
    const countResult = db.exec("SELECT COUNT(*) as c FROM exercises");
    const hasData = countResult.length && countResult[0].values[0][0] > 0;

    if (!hasData) {
      console.log("📝 插入示例练习题...");

      const sample1 = JSON.stringify([
        { text: "1. The museum opens at ________.", answer: "9:30" },
        { text: "2. Ticket price for students: £________.", answer: "6.50" },
        { text: "3. The nearest bus stop is on ________ Street.", answer: "Oak" }
      ]);
      const transcript1 = "A: Good morning, I'd like some information about the museum. B: Certainly. We open at 9:30 every morning. A: And how much is the ticket? B: Standard is £8.50, but students pay only £6.50. A: Is there a bus stop nearby? B: Yes, the nearest one is on Oak Street, just a two-minute walk.";

      db.run(
        "INSERT INTO exercises (title, level, audio_url, transcript, questions) VALUES (?, ?, ?, ?, ?)",
        ["Section 1 - Museum Visit", "easy", "", transcript1, sample1]
      );

      const sample2 = JSON.stringify([
        { text: "1. The library is open until ________ pm.", answer: "8:30" },
        { text: "2. Membership fee: £________ per year.", answer: "15" },
        { text: "3. You can borrow up to ________ books at a time.", answer: "6" }
      ]);
      const transcript2 = "A: Hello, I'd like to register for the library. B: Certainly. We're open until 8:30 pm on weekdays. A: How much is the membership? B: It's £15 per year for adults. A: How many books can I borrow? B: You can borrow up to 6 books at a time.";

      db.run(
        "INSERT INTO exercises (title, level, audio_url, transcript, questions) VALUES (?, ?, ?, ?, ?)",
        ["Section 1 - Library Registration", "easy", "", transcript2, sample2]
      );
    }

    // 保存到文件
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));

    instance = db;
    return db;
  })();

  return initPromise;
};
