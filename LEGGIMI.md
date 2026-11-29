# Diario: come metterlo online e installarlo sul telefono

## Hai già l'app installata? Aggiornamento alla versione 2 (circa 10 minuti)

Le novità: note spostabili, eliminabili e con categorie tue; schede palestra modificabili con foto e video; campi area/falesia/via in cui puoi scrivere; nuovi modi di contare nell'analisi; testo del vocale che si cancella dopo il salvataggio.

**A. Aggiorna lo script nel Google Sheet**
1. Apri il Google Sheet › **Estensioni › Apps Script**.
2. Seleziona tutto il codice (Ctrl+A), cancellalo e incolla il nuovo contenuto di `Code.gs`. Salva (dischetto).
3. Nel menu delle funzioni in alto scegli **autorizza** (non "setup", che cambierebbe la chiave) e premi **Esegui**. Google chiede un permesso nuovo per il Drive, serve per salvare foto e video: **Avanzate › Vai a … › Consenti**.
4. **Esegui il deployment › Gestisci deployment** › matita ✏️ › **Versione: Nuova versione** › **Esegui il deployment**. Il link e la chiave restano gli stessi.

**B. Aggiorna i file su GitHub**
1. Apri il repository su github.com › **Add file › Upload files** (o il link *uploading an existing file*).
2. Trascina tutti i file della cartella, tranne `Code.gs`, e premi **Commit changes**. I file con lo stesso nome vengono sostituiti.
3. Sul telefono chiudi l'app e riaprila. Se vedi ancora la versione vecchia, riaprila una seconda volta.

---

## Prima installazione

Tutto gratuito: niente Google Cloud, niente abbonamenti, niente carte di credito.

- **I dati** restano nel tuo Google Sheet personale.
- **Il collegamento** lo fa un piccolo script dentro il foglio stesso (Apps Script), protetto da una chiave segreta che conosci solo tu.
- **Il codice dell'app** sta su GitHub Pages, che è gratis e dove non passa nessun dato.
- **Il vocale** viene trascritto da Chrome e analizzato direttamente sul telefono.

Usa sempre il tuo **account Google personale**.

---

## 1. Prepara il foglio

1. Carica `Palestra Arrampicata Note - Base dati.xlsx` nel Drive personale.
2. Aprilo e scegli **File › Salva come Fogli Google**. Da qui in poi lavora su questa versione Google Sheet.

## 2. Installa lo script nel foglio (circa 5 minuti)

1. Nel Google Sheet apri **Estensioni › Apps Script**.
2. Cancella il codice che trovi e incolla tutto il contenuto del file `Code.gs`. Premi l'icona del dischetto per salvare.
3. In alto, nel menu a tendina delle funzioni, scegli **setup** e premi **Esegui**.
4. Google chiede l'autorizzazione: scegli il tuo account, poi **Avanzate › Vai a … (non sicuro)** e **Consenti**. Il messaggio "non sicuro" compare per tutti gli script personali non pubblicati: è normale, lo script è tuo e accede solo a questo foglio.
5. In basso si apre il **Log di esecuzione** con la frase "La tua chiave segreta…". **Copia la chiave** e conservala (per esempio in un password manager).

## 3. Pubblica lo script come app web

1. In alto a destra premi **Esegui il deployment › Nuovo deployment**.
2. Ingranaggio accanto a "Seleziona tipo" › **App web**.
3. Imposta:
   - **Esegui come:** Io
   - **Chi ha accesso:** Chiunque
4. Premi **Esegui il deployment** e copia l'**URL dell'app web** (finisce con `/exec`).

"Chiunque" serve perché la pagina dell'app possa parlare con lo script. Senza la tua chiave segreta lo script non restituisce nessun dato: chi trovasse il link vedrebbe solo un messaggio di errore.

## 4. Metti l'app online (GitHub Pages)

1. Crea un account gratuito su <https://github.com>.
2. Premi **New repository**, nome `diario`, visibilità **Public**. Dentro ci va solo il codice, senza dati e senza chiavi.
3. Nel repository premi **Add file › Upload files** e trascina tutti i file di questa cartella, tranne `Code.gs` (che sta già nel foglio). Premi **Commit changes**.
4. **Settings › Pages**: in "Build and deployment" scegli **Deploy from a branch**, branch `main`, cartella `/ (root)`, poi **Save**.
5. Dopo un paio di minuti l'app è su `https://TUONOME.github.io/diario/`.

## 5. Installala sul telefono (Android)

1. Apri `https://TUONOME.github.io/diario/` con **Chrome**.
2. Al primo avvio incolla l'**URL dello script** (passo 3) e la **chiave segreta** (passo 2). Premi **Prova collegamento**: deve comparire il nome del tuo foglio. Poi **Salva**.
3. Menu ⋮ di Chrome › **Installa app** (o **Aggiungi a schermata Home**).
4. Alla prima registrazione vocale Chrome chiede il permesso del microfono: consenti.

---

## Dove vanno i tuoi dati

| Cosa | Dove va |
|---|---|
| Tiri, esecuzioni, schede, note | Solo nel tuo Google Sheet |
| Audio del vocale | Riconoscimento vocale di Chrome (Google), trasformato in testo |
| Analisi del vocale | Fatta sul telefono, non esce dal dispositivo |
| Link dello script e chiave segreta | Solo nella memoria del tuo telefono |
| Codice dell'app | GitHub Pages (pubblico, senza dati) |

## Buono a sapersi

- **Modificare o eliminare**: tocca un tiro nello storico Arrampicata, oppure un'esecuzione in Palestra › Storico (o nella scheda dell'esercizio). Si apre il modulo con **Salva modifiche** ed **Elimina**. Per le note usa il pulsante **⋯** accanto a ogni nota; per le schede palestra il pulsante **Modifica** in alto nella scheda.
- **Foto e video delle schede**: finiscono nella cartella **Diario · media** del tuo Drive personale. Massimo 25 MB per file: per video più lunghi caricali su YouTube o Drive e incolla il link.
- **Categorie delle note**: quelle che crei (es. Poesie) vengono salvate nel foglio **Elenchi** del Google Sheet.
- **Tiri "Da verificare"**: nello storico hanno un'etichetta rossa. Aprili, controlla e premi **Segna come verificato** e poi **Salva modifiche**.
- **Il vocale capisce**: le tue falesie, aree, vie ed esercizi già salvati; gradi detti come "6b+" o "sei b più"; prima montato, con rinvii o seconda; "al secondo giro", "caduta", "chiusa"; kg, "4 serie da 10", recupero; "devo…" (Da fare), "ho sognato…" (Sogni), "vorrei andare a…" (Falesie). Controlla sempre la proposta prima di salvare: puoi correggerla con **Modifica**.
- **Analisi AI (facoltativa, a pagamento)**: nelle Impostazioni puoi aggiungere una chiave Anthropic per un'analisi più flessibile. Se la lasci vuota, tutto resta gratuito e sul telefono.
- **Aggiornare l'app**: carica su GitHub i file nuovi al posto dei vecchi e nel file `sw.js` cambia `diario-v1` in `diario-v2`.
- **Aggiornare lo script**: dopo aver incollato il codice nuovo in Apps Script, vai su **Esegui il deployment › Gestisci deployment › matita › Versione: Nuova versione › Esegui il deployment**. L'URL resta lo stesso.
- **Non rinominare** i fogli o spostare le colonne del Google Sheet: lo script li cerca per nome e posizione.
- **Chiave persa o finita nelle mani sbagliate**: esegui di nuovo **setup** nello script per crearne una nuova e inseriscila nell'app.
