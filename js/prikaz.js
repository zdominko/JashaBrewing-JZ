//fade in
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const elementi = document.querySelectorAll(`
    .galerija .slika, .izbor .naslov, .skupine > a, .akcije .naslov, .akcija, .ocena,
    .meni > h2, .jedi > article, .dodatki > div, .opomba-menija,
    .cenik .pasica, .piva > section, .cenik:not(.piva) h2, .cenik .vrsta,
    .fotografija, .besedilo > *, .kontakt section > *,
    .rezervacija aside > *, .rezervacija form > *, footer .okvir
  `);

  const opazovalec = new IntersectionObserver(vnosi => {
    for (const vnos of vnosi) {
      if (!vnos.isIntersecting) continue;

      const element = vnos.target;
      element.classList.replace('caka-na-prikaz', 'postopen-prikaz');
      opazovalec.unobserve(element);
    }
  });

  const visina = document.documentElement.clientHeight;
  for (const element of elementi) {
    if (element.getBoundingClientRect().top < visina) continue;
    element.classList.add('caka-na-prikaz');
    opazovalec.observe(element);
  }
}

// Ocena
const burgerji = document.querySelector('.burgerji');
if (burgerji) {
  const izbire = burgerji.querySelectorAll('input');
  const napis = document.querySelector('.moja-ocena');
  const vprasanje = napis.textContent;
  let ocena = 0;

  function obarvaj(stevilo) {
    izbire.forEach((izbira, i) => {
      izbira.parentElement.classList.toggle('obarvan', i < stevilo);
    });
  }

  izbire.forEach((izbira, i) => {
    const oznaka = izbira.parentElement;
    oznaka.style.setProperty('--zamik', (i * 30) + 'ms');
    oznaka.addEventListener('pointerenter', dogodek => {
      if (dogodek.pointerType !== 'touch') obarvaj(i + 1);
    });
    izbira.addEventListener('change', () => {
      ocena = Number(izbira.value);
      obarvaj(ocena);
      napis.textContent = 'Tvoja ocena je ' + ocena + ' od 5.';
    });
  });
  burgerji.addEventListener('pointerleave', () => obarvaj(ocena));
  window.addEventListener('pageshow', () => {
    ocena = 0;
    izbire.forEach(izbira => { izbira.checked = false; });
    obarvaj(0);
    napis.textContent = vprasanje;
  });
}

// Odprto/Zaprto
const urnik = document.querySelector('#urnik-lokala');
if (urnik) {
  const stanje = document.querySelector('.stanje-lokala');
  const dnevi = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const lokalniCas = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Ljubljana', weekday: 'short',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  const intervali = Array.from(urnik.rows, vrstica => {
    const zapis = vrstica.cells[1].textContent.trim();
    const ure = zapis.match(/^(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})$/);
    if (!ure) return null;
    const zacetek = Number(ure[1]) * 60 + Number(ure[2]);
    let konec = Number(ure[3]) * 60 + Number(ure[4]);
    if (konec < zacetek) konec += 1440;
    return { zacetek, konec };
  });

  function posodobiStanje() {
    const cas = Object.fromEntries(lokalniCas.formatToParts(new Date()).map(del => [del.type, del.value]));
    const dan = dnevi.indexOf(cas.weekday);
    const minute = Number(cas.hour) * 60 + Number(cas.minute);
    const danes = intervali[dan];
    const vceraj = intervali[(dan + 6) % 7];
    // Petek sobota se koncata naslednji dan
    const odprto = Boolean(
      (danes && minute >= danes.zacetek && minute < danes.konec) ||
      (vceraj && minute + 1440 < vceraj.konec)
    );
    const besedilo = odprto ? 'Trenutno odprto' : 'Trenutno zaprto';
    if (stanje.textContent !== besedilo) {
      stanje.textContent = besedilo;
      stanje.classList.toggle('odprto', odprto);
    }
    window.clearTimeout(casovnik);
    casovnik = window.setTimeout(posodobiStanje, 60000 - Date.now() % 60000);
  }

  let casovnik;
  posodobiStanje();
  document.addEventListener('visibilitychange', posodobiStanje);
  window.addEventListener('pageshow', posodobiStanje);
}
