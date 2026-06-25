# 方块牌旅

一个本地运行的网页卡牌冒险游戏原型。

## 启动方式

### 方法一：双击启动

双击项目里的：

```text
start-server.bat
```

然后在浏览器打开：

```text
http://localhost:3000
```

### 方法二：终端启动

进入项目文件夹后运行：

```powershell
node server.js
```

如果你的电脑没有安装 Node，也可以使用 Codex 自带的 Node：

```powershell
& "C:\Users\mima0\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server.js
```

## 数据存储

- 用户名、密码、头像保存在：`data/users.json`
- 当前登录用户保存在：`data/session.json`

这是小项目原型，所以目前没有做密码加密和安全管理。
