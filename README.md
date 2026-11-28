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

Forme: rettangolo, quadrato, parallelogramma, ellisse, circonferenza (dal centro), retta (con tratteggi sfumati), retta dei numeri reali, vettore, piano cartesiano (dall'origine verso un angolo, tacche allineate ai quadretti, etichette *x* e *y* cancellabili).

Scorciatoie: Ctrl+Z / Ctrl+Y, Pag↑ / Pag↓, Esc, rotellina per scorrere, Ctrl+rotellina per lo zoom.

## Pubblicare su Vercel

1. Su [vercel.com](https://vercel.com) → *Add New… → Project* → importa `tommi-tr/gessetto-tr`.
2. Framework: **Other**, nessun comando di build, cartella di output: la radice.
3. Pubblica. Se l'indirizzo assegnato **non** è `https://gessetto-tr.vercel.app/`, aggiorna la costante `SITE_URL` all'inizio dello script in `index.html`: è l'indirizzo che il QR code mostra al telefono quando la lavagna gira da chiavetta.

## Collegare il telefono

*Extra → Collega telefono* mostra un QR code. Il telefono apre la pagina del sito e:

- **foto** → compaiono sulla lavagna, da posizionare e ridimensionare;
- **PDF** → ogni pagina diventa una pagina della lavagna (la conversione avviene sul telefono con pdf.js);
- **altri file** → si aprono dalla lista «Ricevuti».

Dalla lavagna si possono inviare al telefono le lavagne salvate, come **immagine PNG** o **PDF**.

Come funziona: i due dispositivi si «presentano» con brevi messaggi su [ntfy.sh](https://ntfy.sh) (serve internet), poi i file viaggiano **direttamente sulla rete locale** con WebRTC. Se la rete della scuola blocca il collegamento diretto (es. isolamento dei client sul wifi), dopo circa 15 secondi i file passano come allegati temporanei di ntfy.sh, su un canale con nome casuale.

## Requisiti tecnici rispettati

- Un unico file, nessuna libreria, font o richiesta di rete per la lavagna (solo il collegamento col telefono usa la rete).
- JavaScript ES5, flexbox con prefissi, niente CSS grid né `gap`; eventi pointer con ripiego touch/mouse.
- Scala in `em` (1em = 1% dell'altezza dello schermo, adattato a 16:9 e 4:3).
- Tratto fluido: `getCoalescedEvents`, curve di Bézier sui punti medi, un solo puntatore alla volta, gomma con `destination-out`.
- Salvataggio in IndexedDB (con ripiego su localStorage, sempre protetto da `try/catch`).

## Versione

1.0.0


## Aggiornamento 18/11

- Lo zoom (anche con due dita) funziona solo con il pulsante zoom attivo.
- Extra contiene anche: carica immagine o PDF dal computer, lavagne salvate, salva area.
- Per aprire i PDF senza internet copia `pdf.min.js` e `pdf.worker.min.js` (pdf.js 3.11.174) accanto a `index.html`: vengono usati al posto del CDN.
- Impostazioni: nitidezza del tratto (3 livelli) e nome della rete Wi-Fi mostrato nel collegamento telefono.

## Gesto "bacchetta del tempo"

Cinque dita ferme per 1 secondo (compare un anello giallo), poi si ruota la mano: antiorario = Annulla, orario = Ripeti. Più si ruota, più va veloce; tenendo la mano ruotata continua finche si stacca.

## Aggiornamento 27/11

- **Condividi con il tablet**: in *Extra → Collega telefono* c'è un secondo QR. Il tablet lo inquadra e vede la lavagna (immagine che si aggiorna da sola ogni pochi secondi, solo se qualcuno sta guardando). Servono solo internet su lavagna e tablet, non la stessa rete.
- **Installabile e offline**: aprendo l'indirizzo Vercel una volta, il browser può installarlo come app a schermo intero; poi funziona anche senza internet (manifest, `sw.js`, icone).
- **Scrittura**: nelle impostazioni, *bassa latenza* (prova, ricarica la pagina) e *misure di fluidità* (mostra Hz del tocco, tempi di gestione e frame). Se la scrittura risulta lenta per due tratti di fila, la nitidezza scende da sola.
- **Invia sempre via internet**: nella finestra *Collega telefono* un interruttore salta il tentativo in rete locale (15 s) e usa subito ntfy.sh. Più lento e con limite di 15 MB a file; dopo averlo cambiato, inquadra di nuovo il codice sul telefono.
- **Pagina del tablet** più essenziale: la lavagna occupa tutto lo schermo, con una piccola barra di sole icone in alto a destra (stato, ora, salva immagine, schermo intero/esci). Lo zoom (due dita, doppio tocco, rotellina) ingrandisce solo la lavagna, non la pagina.
- **Pausa / Sincronizza sul tablet**: l'alunno sceglie. In diretta il pulsante mostra *Pausa*; in pausa l'immagine resta ferma e compaiono *Sincronizza* (aggiorna una volta) e *Riprendi diretta*. In pausa la lavagna non invia nulla, così si risparmia traffico.
