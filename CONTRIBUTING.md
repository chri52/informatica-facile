# Come contribuire a Informatica Facile

Grazie! Va bene qualsiasi aiuto utile a chi gioca: domande nuove, un disegno, un bug sistemato, un gioco.
Non serve essere esperti.

## In breve

1. Scegli un compito tra le [issue aperte](https://github.com/chri52/informatica-facile/issues) e scrivi sotto «lo faccio io». Se qualcuno l'ha già preso, scegline un altro. Hai un'idea tua? Apri una issue e descrivila.
2. Premi **Fork** per avere la tua copia.
3. Crea un ramo con un nome chiaro, per esempio `quiz-scienze`.
4. Fai la modifica e provala sul tuo computer.
5. Apri la **pull request** verso `chri52/informatica-facile`, ramo `main`.

## Provare il sito sul tuo computer

Serve [Node.js](https://nodejs.org) 18 o più recente. Nella cartella del progetto:

```
npm install
npm start
```

Poi apri http://localhost:3000.
Per provare in due apri una seconda finestra in incognito.

## I test

Ogni gioco delle cartelle `giochi2/` e `giochi3/` ha il suo test, che di solito dura pochi secondi:

```
node test/giochi2/quiz.js
```

Se hai toccato altro lancia `npm test` (circa 13 minuti).
Se hai aggiunto o tolto file, prima esegui `node verifica.js --aggiorna` e carica anche `elenco-file.txt`.

## Regole

- **Una pull request, una modifica.** Non toccare parti che non c'entrano.
- **Deve servire a chi gioca.** Cambiare solo spazi, commenti o nomi non basta.
- **L'hai provata tu**, aprendo il sito e giocando a quella parte.
- **Puoi usare l'intelligenza artificiale**, ma scrivilo nella pull request. Devi aver scelto tu cosa fare, averlo provato e saperlo spiegare.
- **Controlla i fatti.** Le domande dei quiz vanno verificate su una fonte affidabile, soprattutto se le ha scritte un'IA.
- **Solo materiale tuo o con licenza libera.** Niente foto, musica, video, testi o personaggi presi da internet.
- **Mai password o chiavi** nel codice.
- Testi, commenti e messaggi in italiano, nello stile dei file che trovi.

## Dopo l'invio

La pull request viene controllata e può arrivare una richiesta di correzione: è normale. Modifica lo stesso ramo e si aggiorna da sola.
Mandando una pull request accetti che il tuo contributo sia pubblicato con la [licenza MIT](LICENSE) del progetto. Resti tu l'autore.
