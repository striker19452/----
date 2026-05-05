# 联网说明

本文说明如何本地启动《魔戒对决》服务，并让同一局域网或外网的朋友加入联机房间。

## 本地启动服务

在项目目录运行：

```powershell
npm start
```

服务默认监听：

```text
http://localhost:5173/
```

本机玩家可以直接打开该地址。服务运行期间不要关闭当前 PowerShell 窗口，否则房间会断开。

## 后台运行服务

如果希望服务在后台运行，使用：

```powershell
Start-Process -FilePath node -ArgumentList "server.mjs" -WorkingDirectory "D:\MyProjects\魔戒对决" -WindowStyle Hidden
```

查看 Node 进程：

```powershell
Get-Process node
```

停止所有 Node 进程：

```powershell
Stop-Process -Name node
```

如果电脑上还有其他 Node 项目，先查占用 `5173` 端口的进程：

```powershell
netstat -ano | findstr :5173
```

再停止指定 PID：

```powershell
Stop-Process -Id <PID>
```

## 外网联机：ngrok

ngrok 可以把本机的 `5173` 端口临时映射成公网 HTTPS 地址，适合让外网朋友加入。

1. 先启动本地服务：

```powershell
npm start
```

2. 新开一个 PowerShell 窗口，运行：

```powershell
ngrok http 5173
```

3. 复制 ngrok 显示的公网地址，例如：

```text
https://example.ngrok-free.app
```

4. 你和朋友都打开这个公网地址。创建房间后，把房间码发给朋友，朋友输入房间码加入。

注意：免费 ngrok 地址通常是临时的，重启 ngrok 后可能变化。联机期间必须同时保持本地服务和 ngrok 都在运行。

## 局域网联机

如果朋友和你在同一个 Wi-Fi 或局域网，不需要 ngrok。

1. 查询本机局域网 IP：

```powershell
ipconfig
```

2. 找到 `IPv4 Address`，例如：

```text
192.168.1.23
```

3. 朋友访问：

```text
http://192.168.1.23:5173/
```

如果无法访问，检查 Windows 防火墙是否允许 Node.js 入站连接。

## 常见问题

- 房间不存在：服务重启后内存房间会清空，需要重新创建房间。
- 朋友打不开地址：确认 `npm start` 正在运行，ngrok 地址没有变，或局域网 IP 填写正确。
- 端口被占用：用 `netstat -ano | findstr :5173` 找到进程，再停止对应 PID。
- 页面能打开但不同步：刷新双方页面，确认两人使用的是同一个服务地址和同一个房间码。

## 安全提示

当前项目没有账号、密码或房间权限控制。不要把 ngrok 地址公开发布，只分享给要一起游戏的朋友。
