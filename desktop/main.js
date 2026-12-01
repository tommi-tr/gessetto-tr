/* Gessetto per Windows.
   Una finestra che mostra la stessa lavagna del sito (index.html), con queste regole di prudenza:
   - nessuna installazione, nessun privilegio di amministratore, nessuna modifica al registro,
     nessun avvio automatico, nessun aggiornamento automatico, nessun servizio in background;
   - i dati restano nella cartella "Gessetto-dati" accanto a Gessetto.exe (se la cartella non e'
     scrivibile, in %APPDATA%\Gessetto). Per rimuovere tutto basta cancellare la cartella;
   - una sola copia del programma alla volta;
   - la lavagna non puo' navigare altrove: i collegamenti esterni si aprono nel browser normale;
   - si chiedono al sistema solo i permessi che servono (schermo intero, salvataggio file). */
'use strict';
var electron = require('electron');
var app = electron.app, BrowserWindow = electron.BrowserWindow, Menu = electron.Menu,
    protocol = electron.protocol, net = electron.net, shell = electron.shell, session = electron.session;
var path = require('path'), fs = require('fs'), url = require('url');

var SCHEME = 'gessetto';
var ORIGIN = SCHEME + '://lavagna';
var APP_DIR = path.join(__dirname, 'app');

/* ---- dati accanto al programma (modalita' portatile) ---- */
function portableDir() {
  if (!app.isPackaged) return null;
  var exeDir = process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath);
  /* aperto direttamente dallo .zip senza estrarlo: Windows lo mette in una cartella temporanea
     che viene svuotata, quindi i dati vanno in %APPDATA%\Gessetto */
  var tmp = path.resolve(require('os').tmpdir()).toLowerCase();
  if (path.resolve(exeDir).toLowerCase().indexOf(tmp) === 0) return null;
  var dir = path.join(exeDir, 'Gessetto-dati');
  try {
    fs.mkdirSync(dir, { recursive: true });
    var probe = path.join(dir, '.prova-scrittura');
    fs.writeFileSync(probe, 'ok'); fs.unlinkSync(probe);
    return dir;
  } catch (e) { return null; }   /* es. cartella di sola lettura: si usa %APPDATA%\Gessetto */
}
var dataDir = portableDir();
if (dataDir) { app.setPath('userData', dataDir); app.setPath('sessionData', dataDir); }

/* niente gesti "indietro/avanti" del browser e niente cache su disco oltre a quella necessaria */
app.commandLine.appendSwitch('disable-features', 'OverscrollHistoryNavigation');

/* ---- una sola copia aperta ---- */
if (!app.requestSingleInstanceLock()) { app.quit(); }
else {
  app.on('second-instance', function () {
    if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  });
}

/* indirizzo fisso e "sicuro": cosi' i dati salvati (IndexedDB, localStorage) restano sempre allo stesso posto */
protocol.registerSchemesAsPrivileged([{
  scheme: SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true }
}]);

var win = null, closing = false;

function serveFile(request) {
  var p = decodeURIComponent(new URL(request.url).pathname);
  if (p === '/' || p === '' || /^\/guarda\/?$/.test(p)) p = '/index.html';
  var file = path.normalize(path.join(APP_DIR, p));
  if (file.indexOf(APP_DIR + path.sep) !== 0) return new Response('', { status: 403 });   /* niente uscite dalla cartella */
  return net.fetch(url.pathToFileURL(file).toString());
}

function isInternal(u) { return typeof u === 'string' && u.indexOf(ORIGIN + '/') === 0; }
function isWeb(u) { return /^https?:\/\//i.test(u || ''); }

/* nome libero nella cartella Download: "lavagna.png", "lavagna (2).png", ... */
function freeName(dir, name) {
  var ext = path.extname(name), base = name.slice(0, name.length - ext.length), p = path.join(dir, name), i = 2;
  while (fs.existsSync(p)) { p = path.join(dir, base + ' (' + i + ')' + ext); i++; }
  return p;
}

function createWindow() {
  var ses = session.defaultSession;
  ses.protocol.handle(SCHEME, serveFile);
  /* nessun correttore ortografico: evita anche lo scaricamento automatico dei dizionari */
  try { ses.setSpellCheckerEnabled(false); ses.setSpellCheckerLanguages([]); } catch (e) {}

  /* permessi: solo quelli che servono alla lavagna */
  var ALLOWED = { 'fullscreen': 1, 'fileSystem': 1, 'clipboard-sanitized-write': 1 };
  ses.setPermissionRequestHandler(function (wc, perm, cb) { cb(!!ALLOWED[perm]); });
  ses.setPermissionCheckHandler(function (wc, perm) { return !!ALLOWED[perm]; });

  /* "Salvato nella cartella Download": i download finiscono li' senza finestre in piu' */
  ses.on('will-download', function (e, item) {
    try { item.setSavePath(freeName(app.getPath('downloads'), item.getFilename() || 'lavagna')); } catch (err) {}
  });

  win = new BrowserWindow({
    title: 'Gessetto',
    width: 1280, height: 800, minWidth: 640, minHeight: 400,
    backgroundColor: '#26323a',
    icon: path.join(APP_DIR, 'icon-512.png'),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: true,
      devTools: !app.isPackaged
    }
  });
  Menu.setApplicationMenu(null);

  var wc = win.webContents;
  /* lo zoom lo gestisce la lavagna, non il browser */
  wc.on('did-finish-load', function () { Promise.resolve(wc.setVisualZoomLevelLimits(1, 1))['catch'](function () {}); });

  /* la finestra mostra solo la lavagna; il resto va nel browser normale */
  wc.setWindowOpenHandler(function (d) {
    if (isWeb(d.url)) shell.openExternal(d.url);
    else if (/^blob:/.test(d.url)) wc.downloadURL(d.url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', function (e, u) {
    if (isInternal(u)) return;
    e.preventDefault();
    if (isWeb(u)) shell.openExternal(u);
  });
  wc.on('will-attach-webview', function (e) { e.preventDefault(); });

  /* F11 = schermo intero (oltre al pulsante della lavagna) */
  wc.on('before-input-event', function (e, input) {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });

  /* se la pagina si blocca o si chiude per errore, la si riapre (i dati sono gia' salvati) */
  wc.on('render-process-gone', function (e, d) {
    if (d.reason !== 'clean-exit' && !closing) setTimeout(function () { if (win && !win.isDestroyed()) win.loadURL(ORIGIN + '/index.html'); }, 500);
  });

  /* alla chiusura: si lascia alla lavagna il tempo di salvare, poi si scrivono i dati su disco */
  win.on('close', function (e) {
    if (closing) return;
    closing = true;
    e.preventDefault();
    var done = false;
    function finish() {
      if (done) return; done = true;
      ses.flushStorageData();
      setTimeout(function () { if (win && !win.isDestroyed()) win.destroy(); }, 150);
    }
    wc.executeJavaScript('try{window.dispatchEvent(new Event("pagehide"))}catch(e){};1', true)
      .then(function () { setTimeout(finish, 700); }, finish);
    setTimeout(finish, 3000);   /* in ogni caso la finestra si chiude */
  });
  win.on('closed', function () { win = null; });

  win.once('ready-to-show', function () { win.maximize(); win.show(); });
  win.loadURL(ORIGIN + '/index.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', function () { app.quit(); });
/* qualunque altro contenuto (es. finestre aperte per errore) non puo' navigare fuori */
app.on('web-contents-created', function (e, contents) {
  contents.on('will-navigate', function (ev, u) { if (!isInternal(u)) ev.preventDefault(); });
});
