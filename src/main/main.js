// Electron 主进程入口
const { app, BrowserWindow, session } = require('electron');
const path = require('path');
const { db } = require('./db/connection');
const { initSampleData } = require('../providers/sampleDataProvider');
const { registerIpcHandlers } = require('./ipc');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (!app.isPackaged) {
    // dev 模式：加载本地 Vite dev server
    win.loadURL('http://localhost:5173');
  } else {
    // 打包模式：加载构建产物
    win.loadFile(path.join(__dirname, '../renderer/dist/index.html'));
  }
}

app.whenReady().then(() => {
  // 桌面演示用权限策略：自动放行地理位置请求（生产环境应按需提示用户授权）
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission === 'geolocation');
  });
  // 初始化数据库并写入种子数据（幂等）
  initSampleData(db);
  // 注册 IPC handler
  registerIpcHandlers();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
