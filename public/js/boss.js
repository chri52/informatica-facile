// STUDIO: la pagina delle dispense, che si apre sopra il sito.
// È globale: va caricato per primo e non dipende da nessun gioco.
// - Si apre dal pulsante "Dispense" della home (data-apri-studio) o dall'indirizzo /dispense.
// - Si chiude con il pulsante "Torna ai giochi" (data-chiudi-studio) o con Esc fuori dai campi di testo.
// - La partita resta viva sotto (stessa pagina, stessa connessione): nulla viene chiuso o perso.
// - Mentre è aperta, i suoni del sito sono sospesi.
window.Boss = (() => {
  const INDIRIZZO = '/dispense';
  const TITOLO = 'Dispense · Informatica Facile';

  let attivo = false;
  const ascoltatori = [];
  const emetti = () => ascoltatori.forEach((f) => { try { f(attivo); } catch (e) { console.error(e); } });

  // ---------- titolo della scheda ----------
  // Se un gioco scrive document.title mentre le dispense sono aperte, il suo titolo torna quando si chiudono.
  const descTitolo = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
  let titoloSito = descTitolo.get.call(document);
  Object.defineProperty(document, 'title', {
    configurable: true,
    get() { return attivo ? TITOLO : titoloSito; },
    set(v) { titoloSito = String(v); if (!attivo) descTitolo.set.call(document, titoloSito); },
  });

  // colore della barra del browser sul telefono: bianco sulle dispense, verde nel resto del sito
  const barra = document.querySelector('meta[name="theme-color"]');
  const coloreSito = barra && barra.content;

  // ---------- indirizzo ----------
  // Se mentre le dispense sono aperte il sito cambia indirizzo, lo teniamo da parte per il ritorno.
  const replaceVero = history.replaceState.bind(history);
  const pushVero = history.pushState.bind(history);
  let urlSito = null;
  const qui = () => location.pathname + location.search + location.hash;
  function risolvi(url) {
    const u = new URL(url, location.origin + (urlSito || '/'));
    return u.pathname + u.search + u.hash;
  }
  function salvaUrl() { try { sessionStorage.setItem('if:urlVero', urlSito || '/'); } catch {} }
  const leggiUrlSalvato = () => { try { return sessionStorage.getItem('if:urlVero') || '/'; } catch { return '/'; } };
  history.replaceState = (st, t, url) => {
    if (attivo && url != null) { urlSito = risolvi(url); salvaUrl(); return; }
    return replaceVero(st, t, url);
  };
  history.pushState = (st, t, url) => {
    if (attivo) { if (url != null) { urlSito = risolvi(url); salvaUrl(); } return; }
    return pushVero(st, t, url);
  };

  // ---------- suoni ----------
  // Ogni AudioContext creato nel sito viene registrato: così si possono zittire tutti insieme.
  const contesti = new Set();
  const sospesi = new Set();
  for (const nome of ['AudioContext', 'webkitAudioContext']) {
    const Originale = window[nome];
    if (!Originale) continue;
    window[nome] = class extends Originale {
      constructor(...a) { super(...a); contesti.add(this); if (attivo || muto) { this.suspend(); sospesi.add(this); } }
    };
  }
  // AUDIO SPENTO (pulsante 🔇 del sito, spento all'apertura): tutti i suoni sospesi e ogni video o audio parte muto
  let muto = false;
  const playVero = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { if (muto) this.muted = true; return playVero.apply(this, a); };
  function silenzio(si) {
    muto = !!si;
    if (muto) {
      contesti.forEach((c) => { if (c.state === 'running') { c.suspend(); sospesi.add(c); } });
      document.querySelectorAll('audio, video').forEach((m) => { m.muted = true; });
    } else if (!attivo) {
      sospesi.forEach((c) => c.resume().catch(() => {}));
      sospesi.clear();
      document.querySelectorAll('audio, video').forEach((m) => { m.muted = false; });
    }
  }
  const mediaPausa = new Set();
  function zittisci(si) {
    if (si) {
      contesti.forEach((c) => { if (c.state === 'running') { c.suspend(); sospesi.add(c); } });
      document.querySelectorAll('audio, video').forEach((m) => { if (!m.paused) { m.pause(); mediaPausa.add(m); } });
    } else {
      if (!muto) { sospesi.forEach((c) => c.resume().catch(() => {})); sospesi.clear(); }
      mediaPausa.forEach((m) => m.play().catch(() => {}));
      mediaPausa.clear();
    }
  }

  // ---------- elementi della pagina ----------
  let copertura, focusPrima, inerti = [];
  function prepara() {
    if (copertura) return;
    copertura = document.createElement('div');
    copertura.id = 'studio';
    copertura.hidden = true;
    copertura.innerHTML = window.BossPagina ? window.BossPagina.html() : '<h1>Dispense</h1>';
    document.body.append(copertura);
    if (window.BossPagina) window.BossPagina.avvia(copertura);
  }
  function rendiInerte(si) {
    if (si) {
      inerti = [...document.body.children].filter((el) => el !== copertura && !el.inert);
      inerti.forEach((el) => { el.inert = true; });
    } else {
      inerti.forEach((el) => { el.inert = false; });
      inerti = [];
    }
  }

  // ---------- apertura e chiusura ----------
  function attiva() {
    if (attivo) return;
    prepara();
    focusPrima = document.activeElement;
    if (focusPrima && focusPrima.blur) focusPrima.blur();
    attivo = true;
    urlSito = location.pathname.startsWith(INDIRIZZO) ? leggiUrlSalvato() : qui();
    salvaUrl();
    descTitolo.set.call(document, TITOLO);
    if (barra) barra.content = '#ffffff';
    replaceVero(history.state, '', INDIRIZZO);
    zittisci(true);
    rendiInerte(true);
    document.documentElement.classList.add('in-studio');
    copertura.hidden = false;
    if (window.BossPagina) window.BossPagina.mostrata(copertura);
    emetti();
  }

  function disattiva() {
    if (!attivo) return;
    attivo = false;
    copertura.hidden = true;
    document.documentElement.classList.remove('in-studio');
    rendiInerte(false);
    replaceVero(history.state, '', urlSito || '/');
    try { sessionStorage.removeItem('if:urlVero'); } catch {}
    urlSito = null;
    if (barra) barra.content = coloreSito;
    descTitolo.set.call(document, titoloSito);
    zittisci(false);
    if (focusPrima && document.contains(focusPrima) && focusPrima.focus) {
      try { focusPrima.focus({ preventScroll: true }); } catch {}
    }
    emetti();
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest) return;
    if (e.target.closest('[data-apri-studio]')) attiva();
    else if (e.target.closest('[data-chiudi-studio]')) disattiva();
  });
  window.addEventListener('keydown', (e) => {
    if (!attivo) return;
    // dispense aperte: i tasti non arrivano ai giochi sotto
    e.stopImmediatePropagation();
    const inCampo = e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]');
    if (e.key === 'Escape' && !inCampo) { e.preventDefault(); disattiva(); }
  }, true);

  // chi arriva dall'indirizzo /dispense (o ricarica mentre studia) trova le dispense aperte
  if (location.pathname.startsWith(INDIRIZZO)) attiva();

  return {
    attiva,
    disattiva,
    get attivo() { return attivo; },
    onCambio(f) { ascoltatori.push(f); },
    silenzio,
    get muto() { return muto; },
  };
})();
