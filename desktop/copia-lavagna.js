/* Copia la lavagna (index.html e icone, dalla radice del progetto) dentro desktop/app,
   cosi' la versione per Windows e' sempre identica a quella del sito. */
var fs = require('fs'), path = require('path');
var src = path.join(__dirname, '..'), dst = path.join(__dirname, 'app');
fs.mkdirSync(dst, { recursive: true });
['index.html', 'icon-192.png', 'icon-512.png'].forEach(function (f) {
  fs.copyFileSync(path.join(src, f), path.join(dst, f));
});
console.log('Lavagna copiata in desktop/app');
