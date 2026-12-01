/* Mette icona e nome di Gessetto dentro Gessetto.exe (al posto di quelli di Electron).
   Scritto in JavaScript puro, cosi' il pacchetto per Windows si puo' preparare anche da Linux o Mac. */
var fs = require('fs'), path = require('path');
var ResEdit = require('resedit');
var pngToIco = require('png-to-ico');
var pkg = require('./package.json');

var exe = path.join(__dirname, 'dist', 'win-unpacked', 'Gessetto.exe');
var icoPath = path.join(__dirname, 'build', 'icon.ico');

(pngToIco.default || pngToIco)(path.join(__dirname, '..', 'icon-512.png')).then(function (buf) {
  fs.writeFileSync(icoPath, buf);
  var data = fs.readFileSync(exe);
  var exeObj = ResEdit.NtExecutable.from(data, { ignoreCert: true });
  var res = ResEdit.NtExecutableResource.from(exeObj);

  var ico = ResEdit.Data.IconFile.from(buf);
  var groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  var gid = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, gid, lang, ico.icons.map(function (i) { return i.data; }));

  var vers = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  var vi = vers[0];
  var v = pkg.version.split('.').map(Number);
  vi.setFileVersion(v[0], v[1], v[2], 0, 1033);
  vi.setProductVersion(v[0], v[1], v[2], 0, 1033);
  vi.setStringValues({ lang: 1033, codepage: 1200 }, {
    FileDescription: 'Gessetto - lavagna digitale',
    ProductName: 'Gessetto',
    CompanyName: '',
    LegalCopyright: '',
    OriginalFilename: 'Gessetto.exe',
    InternalName: 'Gessetto'
  });
  try { vi.removeStringValue({ lang: 1033, codepage: 1200 }, 'SquirrelAwareVersion'); } catch (e) {}
  vi.outputToResourceEntries(res.entries);

  res.outputResource(exeObj);
  fs.writeFileSync(exe, Buffer.from(exeObj.generate()));
  console.log('Icona e nome aggiornati in Gessetto.exe');
}).catch(function (e) { console.error(e); process.exit(1); });
