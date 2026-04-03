const { app, BrowserWindow, dialog } = require('electron')
app.disableHardwareAcceleration()
app.commandLine.appendSwitch('disable-gpu')
app.commandLine.appendSwitch('disable-software-rasterizer')
app.setName('투자코끼리')
const path = require('path')
const { spawn } = require('child_process')
const fs = require('fs')
const http = require('http')

let engineProc = null
const port = process.env.ENGINE_PORT || '4981'
const userDataDir = app.getPath('userData')
const logPath = path.join(userDataDir, 'engine.log')

function waitForServer(url, tries = 90) {
  return new Promise((resolve, reject) => {
    const tryOnce = (left) => {
      http.get(url, (res) => {
        res.resume()
        resolve(true)
      }).on('error', () => {
        if (left <= 0) return reject(new Error('engine wait timeout'))
        setTimeout(() => tryOnce(left - 1), 1000)
      })
    }
    tryOnce(tries)
  })
}

async function startEngine() {
  const entryJs = path.join(__dirname, 'dist-server', 'engine-server.js')
  const out = fs.openSync(logPath, 'a')
  engineProc = spawn(process.execPath, [entryJs], {
    env: { ...process.env, ENGINE_PORT: port, ELECTRON_RUN_AS_NODE: '1' },
    stdio: ['ignore', out, out],
  })
  engineProc.on('exit', (code) => {
    fs.appendFileSync(logPath, `\n[engine exit] ${code}\n`)
  })
  await waitForServer(`http://127.0.0.1:${port}/health`)
}

async function createWindow() {
  try {
    fs.appendFileSync(logPath, `\n[app start] packaged=${app.isPackaged} cwd=${process.cwd()} execPath=${process.execPath} dirname=${__dirname}\n`)
    await startEngine()
    const win = new BrowserWindow({
      width: 1600,
      height: 1000,
      minWidth: 1280,
      minHeight: 820,
      backgroundColor: '#0b1220',
      title: '투자코끼리',
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
      },
    })
    const indexPath = path.join(__dirname, 'ui', 'dist', 'index.html')
    fs.appendFileSync(logPath, `[load] ${indexPath}\n`)
    await win.loadFile(indexPath)
  } catch (error) {
    fs.appendFileSync(logPath, `[fatal] ${String(error)}\n`)
    dialog.showErrorBox('투자코끼리 시작 실패', `${error}\n\n로그: ${logPath}`)
    app.quit()
  }
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => {
  if (engineProc) engineProc.kill('SIGTERM')
  if (process.platform !== 'darwin') app.quit()
})
