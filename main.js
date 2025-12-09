const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

let db;

function initDb() {
  const userData = app.getPath('userData');
  const dbPath = path.join(userData, 'finance.db');
  db = new sqlite3.Database(dbPath);
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      label TEXT,
      cost REAL,
      category TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pattern TEXT,
      category TEXT
    )`);
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      enableRemoteModule: false,
    }
  });

  // Use dev server when provided, otherwise load the built files
  const startUrl = process.env.ELECTRON_START_URL || `file://${path.join(__dirname, 'dist/finance/index.html')}`;
  console.log('Loading URL:', startUrl);
  win.loadURL(startUrl);
}

app.whenReady().then(() => {
  initDb();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

/* Helper wrappers for sqlite3 callbacks -> Promises */
function runAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function runRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

/* Simple debug channel */
ipcMain.on('message', (event, message) => {
  console.log('Message from Renderer:', message);
});

/* Transactions API */
ipcMain.handle('db:getTransactions', async () => {
  return await runAll('SELECT * FROM transactions ORDER BY id DESC');
});

ipcMain.handle('db:addTransaction', async (event, tx) => {
  const res = await runRun(
    'INSERT INTO transactions (date,label,cost,category) VALUES (?,?,?,?)',
    [tx.date, tx.label, tx.cost, tx.category]
  );
  const rows = await runAll('SELECT * FROM transactions WHERE id = ?', [res.id]);
  return rows[0];
});

/* Rules API */
ipcMain.handle('db:getRules', async () => {
  return await runAll('SELECT * FROM rules ORDER BY id DESC');
});

ipcMain.handle('db:addRule', async (event, rule) => {
  const res = await runRun(
    'INSERT INTO rules (pattern,category) VALUES (?,?)',
    [rule.pattern, rule.category]
  );
  const rows = await runAll('SELECT * FROM rules WHERE id = ?', [res.id]);
  return rows[0];
});

ipcMain.handle('db:removeRule', async (event, id) => {
  return await runRun('DELETE FROM rules WHERE id = ?', [id]);
});