const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const PUBLIC_DIR = __dirname;
const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSION_FILE = path.join(DATA_DIR, "session.json");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml"
};

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "{}", "utf8");
  }

  if (!fs.existsSync(SESSION_FILE)) {
    fs.writeFileSync(SESSION_FILE, JSON.stringify({ currentUser: "" }, null, 2), "utf8");
  }
}

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;

      if (body.length > 6 * 1024 * 1024) {
        reject(new Error("请求内容太大"));
        request.destroy();
      }
    });

    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("JSON 格式不正确"));
      }
    });

    request.on("error", reject);
  });
}

function getSafePublicPath(urlPath) {
  const decodedPath = decodeURIComponent(urlPath.split("?")[0]);
  const requestedPath = decodedPath === "/" ? "/index.html" : decodedPath;
  const filePath = path.normalize(path.join(PUBLIC_DIR, requestedPath));

  if (!filePath.startsWith(PUBLIC_DIR) || filePath.includes(`${path.sep}data${path.sep}`)) {
    return "";
  }

  return filePath;
}

async function handleApi(request, response) {
  const users = readJson(USERS_FILE, {});
  const session = readJson(SESSION_FILE, { currentUser: "" });

  if (request.method === "GET" && request.url === "/api/session") {
    const username = session.currentUser;
    const user = username ? users[username] : null;
    sendJson(response, 200, {
      loggedIn: Boolean(user),
      user: user ? { username, avatar: user.avatar || "" } : null
    });
    return;
  }

  if (request.method === "POST" && request.url === "/api/register") {
    const { username = "", password = "" } = await readBody(request);
    const cleanUsername = String(username).trim();
    const cleanPassword = String(password).trim();

    if (!cleanUsername || !cleanPassword) {
      sendJson(response, 400, { ok: false, message: "用户名和密码都要填写哦。" });
      return;
    }

    if (users[cleanUsername]) {
      sendJson(response, 409, { ok: false, message: "这个用户名已经被使用啦，换一个试试。" });
      return;
    }

    users[cleanUsername] = { password: cleanPassword, avatar: "" };
    writeJson(USERS_FILE, users);
    sendJson(response, 200, { ok: true, message: "注册成功！现在可以登录。" });
    return;
  }

  if (request.method === "POST" && request.url === "/api/login") {
    const { username = "", password = "" } = await readBody(request);
    const cleanUsername = String(username).trim();
    const cleanPassword = String(password).trim();
    const user = users[cleanUsername];

    if (!user || user.password !== cleanPassword) {
      sendJson(response, 401, { ok: false, message: "用户名或密码不对，再检查一下。" });
      return;
    }

    writeJson(SESSION_FILE, { currentUser: cleanUsername });
    sendJson(response, 200, {
      ok: true,
      message: `登录成功，${cleanUsername}！`,
      user: { username: cleanUsername, avatar: user.avatar || "" }
    });
    return;
  }

  if (request.method === "POST" && request.url === "/api/profile") {
    const { username = "", currentPassword = "", newPassword = "", avatar = "" } = await readBody(request);
    const cleanUsername = String(username).trim();
    const user = users[cleanUsername];

    if (!user) {
      sendJson(response, 404, { ok: false, message: "没有找到当前账号，请重新登录。" });
      return;
    }

    if (newPassword && currentPassword !== user.password) {
      sendJson(response, 403, { ok: false, message: "当前密码不正确，不能修改密码。" });
      return;
    }

    if (newPassword) {
      user.password = String(newPassword).trim();
    }

    user.avatar = String(avatar || "");
    users[cleanUsername] = user;
    writeJson(USERS_FILE, users);
    sendJson(response, 200, {
      ok: true,
      message: "资料保存成功！",
      user: { username: cleanUsername, avatar: user.avatar || "" }
    });
    return;
  }

  if (request.method === "POST" && request.url === "/api/logout") {
    writeJson(SESSION_FILE, { currentUser: "" });
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "GET" && request.url === "/api/inventory") {
    const username = session.currentUser;
    const user = username ? users[username] : null;

    if (!user) {
      sendJson(response, 401, { ok: false, message: "请先登录。" });
      return;
    }

    const inventory = user.inventory || [];
    sendJson(response, 200, { ok: true, inventory });
    return;
  }

  if (request.method === "POST" && request.url === "/api/inventory") {
    const username = session.currentUser;
    const user = username ? users[username] : null;

    if (!user) {
      sendJson(response, 401, { ok: false, message: "请先登录。" });
      return;
    }

    const { inventory = [] } = await readBody(request);

    if (!Array.isArray(inventory)) {
      sendJson(response, 400, { ok: false, message: "背包数据格式不正确。" });
      return;
    }

    if (inventory.length > 20) {
      sendJson(response, 400, { ok: false, message: "背包最多只能放20个物品。" });
      return;
    }

    user.inventory = inventory;
    users[username] = user;
    writeJson(USERS_FILE, users);
    sendJson(response, 200, { ok: true, message: "背包已保存！" });
    return;
  }

  if (request.method === "GET" && request.url === "/api/warehouse") {
    const username = session.currentUser;
    const user = username ? users[username] : null;

    if (!user) {
      sendJson(response, 401, { ok: false, message: "请先登录。" });
      return;
    }

    const warehouse = user.warehouse || [];
    sendJson(response, 200, { ok: true, warehouse });
    return;
  }

  if (request.method === "POST" && request.url === "/api/warehouse") {
    const username = session.currentUser;
    const user = username ? users[username] : null;

    if (!user) {
      sendJson(response, 401, { ok: false, message: "请先登录。" });
      return;
    }

    const { warehouse = [] } = await readBody(request);

    if (!Array.isArray(warehouse)) {
      sendJson(response, 400, { ok: false, message: "仓库数据格式不正确。" });
      return;
    }

    if (warehouse.length > 50) {
      sendJson(response, 400, { ok: false, message: "仓库最多只能放50个物品。" });
      return;
    }

    user.warehouse = warehouse;
    users[username] = user;
    writeJson(USERS_FILE, users);
    sendJson(response, 200, { ok: true, message: "仓库已保存！" });
    return;
  }

  if (request.method === "GET" && request.url === "/api/gold") {
    const username = session.currentUser;
    const user = username ? users[username] : null;

    if (!user) {
      sendJson(response, 401, { ok: false, message: "请先登录。" });
      return;
    }

    const gold = user.gold || 0;
    sendJson(response, 200, { ok: true, gold });
    return;
  }

  if (request.method === "POST" && request.url === "/api/gold") {
    const username = session.currentUser;
    const user = username ? users[username] : null;

    if (!user) {
      sendJson(response, 401, { ok: false, message: "请先登录。" });
      return;
    }

    const { gold = 0 } = await readBody(request);
    const goldNum = parseInt(gold) || 0;

    if (goldNum < 0) {
      sendJson(response, 400, { ok: false, message: "金块数量不能为负数。" });
      return;
    }

    user.gold = goldNum;
    users[username] = user;
    writeJson(USERS_FILE, users);
    sendJson(response, 200, { ok: true, message: "金块已保存！", gold: goldNum });
    return;
  }

  sendJson(response, 404, { ok: false, message: "接口不存在。" });
}

function serveStatic(request, response) {
  const filePath = getSafePublicPath(request.url);

  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("页面不存在");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  response.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(response);
}

ensureDataFiles();

const server = http.createServer(async (request, response) => {
  try {
    if (request.url.startsWith("/api/")) {
      await handleApi(request, response);
      return;
    }

    serveStatic(request, response);
  } catch (error) {
    sendJson(response, 500, { ok: false, message: error.message || "服务器出错了。" });
  }
});

server.listen(PORT, () => {
  console.log(`方块牌旅服务已启动：http://localhost:${PORT}`);
});
