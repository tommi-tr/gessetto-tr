# Gessetto

Lavagna digitale essenziale per la scuola, in **un solo file HTML**: funziona da chiavetta USB anche senza internet, oppure come sito (Vercel).

## Uso rapido

- **Da chiavetta USB**: copia `index.html` sulla chiavetta e aprilo con il browser della lavagna (o del PC collegato).
- **Online**: apri l'indirizzo Vercel del progetto (vedi sotto).

Tutto si salva da solo nel browser in uso (pagine, impostazioni, lavagne salvate). Per portare le lavagne salvate su un altro computer usa *Lavagne salvate → Esporta* e poi *Importa*.

## Funzioni

| Dove | Pulsanti |
|---|---|
| In basso al centro | mano (sposta; con due dita zoom libero), zoom (cursore a comparsa), penna stilografica, evidenziatore, gomma, gomma del tratto, annulla, ripeti (a coppie, separate da uno spazio) |
| Palmo | con il palmo appoggiato si cancella una fascia larga come il palmo (la gomma è grande quanto il palmo, in base alla dimensione del contatto che il browser comunica). Si disattiva nelle impostazioni; lì si indica anche la diagonale dello schermo, così i 5 cm sono corretti. Richiede che il browser comunichi la dimensione del contatto |
| In basso a sinistra | inverti lati dei pulsanti, forme, seleziona (sposta, duplica, elimina; eliminando un riquadro si cancella anche la parte di immagine) |
| In basso a destra | pagina precedente, numero pagina, pagina successiva, aggiungi pagina |
| Colonna laterale | colori (bianco, nero, blu, verde, giallo, arancione, rosso, personalizzato da spettro visibile o esadecimale) e spessore a 10 livelli |
| In alto a sinistra | impostazioni, guida, extra (calcolatrice, scientifica, collega telefono) |
| In alto a destra | nascondi pulsanti, schermo intero, orologio |

Forme: rettangolo, quadrato, parallelogramma, ellisse, circonferenza (dal centro), retta (con tratteggi sfumati), semiretta (dall'origine verso un punto), retta dei numeri reali, vettore, piano cartesiano (dall'origine verso un angolo, tacche allineate ai quadretti, etichette *x* e *y* cancellabili). Accanto al piano compare il pulsante *f(x)*: si possono aggiungere **più funzioni** sullo stesso piano, ognuna con il proprio colore (fino a 8). Ogni funzione si scrive con la **tastiera «calcolatrice»** (formula su una riga come sul display, con tasti per sin, cos, tan, √, frazione, x², xʸ, ln, log, eˣ…) oppure in **LaTeX** (`\frac{x^{2}}{2}`, `\sqrt{x}`, `\sin(x)`, `\cdot`…); passando da una scrittura all'altra la formula si converte, e si può **incollare** testo in entrambe (anche LaTeX dentro la calcolatrice). Angoli in radianti; una tacca vale 1. Il pulsante riappare selezionando il piano con lo strumento di selezione, dove si possono cambiare o togliere le funzioni (annullabile).

Scorciatoie: Ctrl+Z / Ctrl+Y, Pag↑ / Pag↓, Esc, rotellina per scorrere, Ctrl+rotellina per lo zoom.

## Versione per Windows (Gessetto.exe)

Per le lavagne digitali con Windows 10/11 (o il PC collegato) c'è anche la versione «programma».

- Scarica `Gessetto-…-windows.zip` dalla pagina *Releases* del progetto, **estrai** la cartella (tasto destro → *Estrai tutto*) dove vuoi, anche su una chiavetta, e apri `Gessetto.exe`.
- **Nessuna installazione**: non servono permessi di amministratore, non tocca il registro, non si avvia da solo, non si aggiorna da solo, non lascia programmi in background. Per toglierlo basta cancellare la cartella.
- I dati (pagine, lavagne salvate, impostazioni) stanno nella cartella `Gessetto-dati` accanto a `Gessetto.exe`; se lì non si può scrivere, in `%APPDATA%\Gessetto`. Si possono copiare insieme alla cartella su un altro computer.
- PNG e PDF si salvano con la finestra «Salva con nome» di Windows.
- F11 o il pulsante della lavagna per lo schermo intero; si apre una sola copia per volta.
- Rispetto al browser è la stessa lavagna, ma i dati non vengono cancellati da pulizie del browser o dalla cronologia, e non ci sono barre, schede o gesti del browser a disturbare.

Per ricostruire lo .zip dopo aver modificato `index.html` (serve Node.js, funziona anche da Linux o Mac):

```bash
cd desktop && npm install && npm run dist
```

Il file pronto è in `desktop/dist/`.

## Versione per Android (Gessetto.apk)

Per le lavagne digitali con Android (5.0 o successivo) c'è un'app piccolissima (circa 130 KB) che contiene la stessa lavagna.

- Scarica `Gessetto-…-android.apk` dalla pagina *Releases* direttamente dal browser della lavagna (o copialo con una chiavetta) e aprilo. Android chiede di permettere l'installazione «da questa fonte»: è un'autorizzazione che vale solo per l'app da cui apri il file (browser o gestore file) e si può togliere subito dopo.
- **Unico permesso: Internet**, usato solo per collegare telefono e tablet. Non si avvia da sola, non resta attiva in background, non sostituisce la schermata Home, non legge altri file e non cambia impostazioni. Lo schermo intero vale solo mentre Gessetto è aperto.
- Il tasto Indietro non chiude la lavagna: la mette da parte come il tasto Home.
- PNG e PDF si salvano con la finestra «Salva» di Android (si sceglie la cartella); *Importa* e *Carica* usano il normale selettore di file.
- I dati restano dentro l'app. **Disinstallando l'app si cancellano**: prima usa *Lavagne salvate → Esporta*.
- Per disinstallarla: Impostazioni → App → Gessetto → Disinstalla.

Per ricostruire l'APK (Ubuntu/Debian, senza Android Studio):

```bash
sudo apt install android-sdk android-sdk-platform-23 dalvik-exchange imagemagick zip default-jdk
```

```bash
GESSETTO_KEYSTORE=/percorso/gessetto.keystore GESSETTO_KEYSTORE_PASS=... android/build.sh
```

Usa sempre la stessa chiave (`gessetto.keystore`, da conservare e **non** caricare nel progetto): con una chiave diversa la lavagna rifiuta l'aggiornamento e bisogna disinstallare (perdendo i dati) e reinstallare.

## Pubblicare su Vercel

1. Su [vercel.com](https://vercel.com) → *Add New… → Project* → importa `tommi-tr/gessetto-tr`.
2. Framework: **Other**, nessun comando di build, cartella di output: la radice.
3. Pubblica. Il file `vercel.json` fa aprire anche `/guarda` (pagina dove l'alunno scrive il codice). Se l'indirizzo assegnato **non** è `https://gessetto-tr.vercel.app/`, aggiorna la costante `SITE_URL` all'inizio dello script in `index.html`: è l'indirizzo che il QR code mostra al telefono quando la lavagna gira da chiavetta.

## Collegare il telefono

*Extra → Collega telefono* mostra un QR code. Il telefono apre la pagina del sito e:

- **foto** → compaiono sulla lavagna, da posizionare e ridimensionare;
- **PDF** → ogni pagina diventa una pagina della lavagna (la conversione avviene sul telefono con pdf.js);
- **altri file** → si aprono dalla lista «Ricevuti».

Dalla lavagna si possono inviare al telefono le lavagne salvate, come **immagine PNG** o **PDF**.

Come funziona: i due dispositivi si «presentano» con brevi messaggi su [ntfy.sh](https://ntfy.sh) (serve internet), il collegamento è **immediato via internet** (i file passano come allegati temporanei di ntfy.sh, su un canale con nome casuale), quindi il telefono può stare su una rete diversa da quella della lavagna (dati mobili compresi). In parallelo si prova il collegamento diretto sulla rete locale con WebRTC: se riesce, i file viaggiano lì (più veloce).

## Requisiti tecnici rispettati

- Un unico file, nessuna libreria, font o richiesta di rete per la lavagna (solo il collegamento col telefono usa la rete).
- JavaScript ES5, flexbox con prefissi, niente CSS grid né `gap`; eventi pointer con ripiego touch/mouse.
- Scala in `em` (1em = 1% dell'altezza dello schermo, adattato a 16:9 e 4:3).
- Tratto fluido: `getCoalescedEvents`, curve di Bézier sui punti medi, un solo puntatore alla volta, gomma con `destination-out`.
- Salvataggio in IndexedDB (con ripiego su localStorage, sempre protetto da `try/catch`).

## Versione

1.1.1


## Aggiornamento 18/11

- Lo zoom (anche con due dita) funziona solo con il pulsante zoom attivo.
- Extra contiene anche: carica immagine o PDF dal computer, lavagne salvate, salva area.
- Per aprire i PDF senza internet copia `pdf.min.js` e `pdf.worker.min.js` (pdf.js 3.11.174) accanto a `index.html`: vengono usati al posto del CDN.
- Impostazioni: nitidezza del tratto (3 livelli) e nome della rete Wi-Fi mostrato nel collegamento telefono.

## Gesto a tre dita

Appoggia insieme tre dita (pollice, indice e medio) sulla lavagna: annulla l'ultima cosa. Con quattro dita ripete. Ogni appoggio vale un passo (non si ripete tenendo le dita ferme) e compare un anello giallo. Non scatta se le dita scorrono o se è in corso un tratto. Sostituisce il vecchio gesto con rotazione della mano, che andava in conflitto con lo screenshot della lavagna.

## Aggiornamento 27/11

- **Condividi con il tablet**: in *Extra → Collega telefono* c'è un secondo QR. Il tablet lo inquadra e vede la lavagna (immagine che si aggiorna da sola ogni pochi secondi, solo se qualcuno sta guardando). Servono solo internet su lavagna e tablet, non la stessa rete.
- **Installabile e offline**: aprendo l'indirizzo Vercel una volta, il browser può installarlo come app a schermo intero; poi funziona anche senza internet (manifest, `sw.js`, icone).
- **Scrittura**: nelle impostazioni, *bassa latenza* (prova, ricarica la pagina) e *misure di fluidità* (mostra Hz del tocco, tempi di gestione e frame). Se la scrittura risulta lenta per due tratti di fila, la nitidezza scende da sola.
- **Invia sempre via internet**: nella finestra *Collega telefono* un interruttore salta il tentativo in rete locale (15 s) e usa subito ntfy.sh. Più lento e con limite di 15 MB a file; dopo averlo cambiato, inquadra di nuovo il codice sul telefono.
- **Pagina del tablet** più essenziale: la lavagna occupa tutto lo schermo, con una piccola barra di sole icone in alto a destra (stato, ora, salva immagine, schermo intero/esci). Lo zoom (due dita, doppio tocco, rotellina) ingrandisce solo la lavagna, non la pagina.
- **Pausa / Sincronizza sul tablet**: l'alunno sceglie. In diretta il pulsante mostra *Pausa*; in pausa l'immagine resta ferma e compaiono *Sincronizza* (aggiorna una volta) e *Riprendi diretta*. In pausa la lavagna non invia nulla, così si risparmia traffico.

## Aggiornamento 30/11

- **Condivisione tablet più robusta**: il codice (6 caratteri, per esempio `DON5AL`) resta lo stesso finché non lo cambi col pulsante di aggiornamento, anche se ricarichi la lavagna: la condivisione riparte da sola. Il collegamento ntfy si riconnette automaticamente (controllo ogni 110 s, ripresa al risveglio del tablet o al ritorno della rete). Ogni cambio di pagina o nuova lavagna invia subito un'immagine. Se un invio fallisce la lavagna lo dice e riprova (5, 10, 20, 40, 60 s). Se il tablet perde un'immagine, la richiede lui.
- **Codice da digitare**: in *Extra → Collega telefono*, sotto il QR del tablet, c'è il codice in grande. Lo studente apre `gessettotr.vercel.app/guarda`, scrive il codice e vede la lavagna (0 e 1 vengono letti come O e I). Il codice non usa le lettere/cifre che si confondono.
- **Barra colori e spessore spostabile**: trascina il punto in cima alla barra. Va a sinistra o a destra a qualsiasi altezza; vicino al bordo basso diventa orizzontale e gli altri pulsanti in basso si alzano. La posizione è ricordata.
- **Salva su file**: *Extra → Salva su file* salva la pagina intera (non A4: le dimensioni dell'area usata) come PNG, PDF o **PDF in negativo** (sfondo chiaro, colori adattati per la stampa). Lo stesso pulsante è sulle lavagne salvate. Si apre la finestra di Windows e il file viene scritto davvero (se il browser non la supporta parte il download normale).
- **Pulsanti Muovi / Penna / Gomma**: sempre uno solo attivo; il tocco viene riconosciuto anche con la mano che trema un po', e uno stato rimasto in sospeso viene azzerato.
- **Elenchi che si chiudono**: zoom, spessore e le altre finestrelle si chiudono toccando altrove.
- **Cambio scheda con tratti orizzontali**: probabilmente è un gesto del sistema (scorrimento orizzontale a più dita) o del browser. La lavagna blocca il gesto di scorrimento e di pinch della pagina. Se capita ancora in una sola classe, conviene controllare le impostazioni gesti del touchscreen/Windows e provare un altro browser.
- Il service worker ora cerca prima la versione in rete della pagina (aggiornamenti subito disponibili) e usa la copia salvata se la rete manca.

## Aggiornamento 30/11 (2)

- **Barra colori in basso**: ora sta nella stessa riga dei pulsanti, a sinistra o a destra del gruppo centrale (che si sposta se serve spazio), non più sotto. Se lo schermo è troppo stretto per stare tutto in una riga, sale sopra i pulsanti.
- **Gesto a tre dita** al posto della bacchetta (vedi sopra).
- **Codice scelto da te**: in *Extra → Collega telefono*, sotto il codice del tablet, scrivi il tuo (da 5 a 12 lettere o numeri, per esempio `AULA3B`) e tocca la spunta. Resta lo stesso, e quindi anche il QR, finché non lo cambi tu. Il pulsante di aggiornamento (nuovo codice casuale) chiede un secondo tocco per non perdere il codice per sbaglio. Lo 0 e l'1 si leggono come O e I. Attenzione: chi conosce il codice può guardare la lavagna, e due lavagne con lo stesso codice si mescolano; meglio un codice non banale. Chi guarda scrive il codice e tocca *Entra* (o Invio).
- **Zoom**: si spegne da solo quando scegli un altro strumento (tranne la mano) o dopo un tratto.

## Aggiornamento 3/12

- **Palmo**: la cancellazione col palmo (*Impostazioni → Cancella con il palmo*) funziona anche con le dita appoggiate insieme al palmo: non viene più scambiata per il gesto a tre dita.
- **Aggiornamenti automatici**: la pagina cerca la versione nuova all'apertura, quando la scheda torna visibile e ogni 10 minuti. Se ne trova una compare in alto *«È disponibile una versione nuova. Aggiorna ora»*: il tocco salva la lavagna, svuota la copia vecchia e ricarica. In *Guida* c'è anche *Cerca aggiornamenti*. `vercel.json` impedisce al browser di tenere vecchie copie di `index.html` e `sw.js`.
- **Una volta sola** su ogni browser che aveva la versione vecchia: ricaricare la pagina due volte (oppure Ctrl+F5). Dalla 1.1.1 in poi non serve più.
