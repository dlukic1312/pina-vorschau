'use strict';

const get = (id) => document.getElementById(id);
const assetDirectory = new URL('.', document.currentScript.src);
const siteRoot = new URL('../', assetDirectory);
const attachmentKey = siteRoot.pathname + 'pina-door-configuration';
const photoAttachmentKey = attachmentKey + '-photos';
const inquiryDraftKey = attachmentKey + '-draft';
const contactEmail = 'info@alupina.com';
const photoNames = {outside: 'pina-fasada.jpg', inside: 'pina-interijer.jpg'};
const testSubmission = new URLSearchParams(location.search).get('test-upita') === '1';
const forcedMobile = document.body.classList.contains('mobile-preview') ||
  new URLSearchParams(location.search).get('ansicht') === 'mobil';

function preserveMobile(url) {
  if (forcedMobile) url.searchParams.set('ansicht', 'mobil');
}

if (forcedMobile) {
  document.body.classList.add('mobile-preview');
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.getAttribute('href').startsWith('#')) continue;
    const target = new URL(link.href);
    if (target.origin === location.origin && target.protocol === location.protocol) {
      preserveMobile(target);
      link.href = target;
    }
  }
}

const menuToggle = document.querySelector('.menu-toggle');
const menu = get('site-menu');
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) setMenu(false);
});

const catalogFilter = get('catalog-filter');
if (catalogFilter) {
  const cards = [...document.querySelectorAll('.catalog-models .model-card')].map((card) => {
    const id = card.dataset.modelId;
    const model = pinaCatalogue.models[id];
    const known = /^ma(0[1-9]|[12]\d|3[0-6])$/.test(id || '');
    const glazed = model?.glazed ?? pinaCatalogue.glazedRenderedModels.includes(id);
    const design = pinaCatalogue.designs?.[id];
    if (design) {
      const description = document.createElement('small');
      description.className = 'model-design';
      description.textContent = design;
      card.querySelector('strong').after(description);
    }
    return {card, leaf: model?.leaf, glazing: known ? (glazed ? 'glazed' : 'solid') : undefined};
  });
  const filters = [...catalogFilter.querySelectorAll('[data-filter-group]')];
  const reset = catalogFilter.querySelector('[data-filter-reset]');
  const resultCount = get('catalog-result-count');
  const leafNote = get('catalog-leaf-note');
  const filterParams = {leaf: 'krilo', glazing: 'staklo'};
  const selection = {leaf: '', glazing: ''};
  function readCatalogFilters() {
    const params = new URLSearchParams(location.search);
    for (const [group, param] of Object.entries(filterParams)) {
      const value = params.get(param);
      selection[group] = filters.some(filter => filter.dataset.filterGroup === group && filter.value === value) ? value : '';
    }
    filterModels();
  }
  function saveCatalogFilters() {
    const url = new URL(location.href);
    for (const [group, param] of Object.entries(filterParams)) {
      if (selection[group]) url.searchParams.set(param, selection[group]);
      else url.searchParams.delete(param);
    }
    history.replaceState(history.state, '', url);
    filterModels();
  }
  function filterModels() {
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(selection[filter.dataset.filterGroup] === filter.value));
    }
    reset.setAttribute('aria-pressed', String(!selection.leaf && !selection.glazing));
    leafNote.hidden = !selection.leaf;
    let visible = 0;
    for (const {card, leaf, glazing} of cards) {
      card.hidden = Boolean((selection.leaf && leaf !== selection.leaf) ||
        (selection.glazing && glazing !== selection.glazing));
      if (!card.hidden) visible += 1;
    }
    resultCount.textContent = visible ? visible + ' modela' : 'Nema modela za odabrane filtre.';
  }
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      const group = filter.dataset.filterGroup;
      selection[group] = selection[group] === filter.value ? '' : filter.value;
      saveCatalogFilters();
    });
  }
  reset.addEventListener('click', () => {
    selection.leaf = '';
    selection.glazing = '';
    saveCatalogFilters();
  });
  addEventListener('popstate', readCatalogFilters);
  readCatalogFilters();
  catalogFilter.hidden = false;
}

const homeScrollStages = [...document.querySelectorAll('.home-scroll-stage')];
if (homeScrollStages.length) {
  const home = document.querySelector('.home');
  const footer = home.nextElementSibling;
  const hero = home.querySelector('.brand-hero');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const stages = homeScrollStages.map(element => ({
    element,
    heading: element.querySelector('h2'),
    gap: null,
    offset: 0,
    bandGap: 0,
    opacity: 1,
    readyToReset: false,
    closing: null,
  }));
  let previousScroll = Math.max(0, window.scrollY);
  let frame = 0;
  let geometry;
  let reservedOffset = 0;
  const initialOpacity = 0;

  function measureHomeScrollStages() {
    const scrollPosition = window.scrollY;
    geometry = {
      viewportHeight: window.innerHeight,
      documentBottom: footer.getBoundingClientRect().bottom + scrollPosition - reservedOffset,
      headerHeight: home.getBoundingClientRect().top + scrollPosition,
      bounds: stages.map(({element, heading, offset}) => {
        const top = element.getBoundingClientRect().top;
        const title = heading.getBoundingClientRect();
        return {
          top: top + scrollPosition - offset,
          headingInset: title.top - top,
          headingHeight: title.height,
        };
      }),
    };
  }

  function updateHomeScrollStages(now) {
    frame = 0;
    const {viewportHeight, documentBottom, headerHeight, bounds} = geometry;
    const scrollPosition = Math.max(0, window.scrollY);
    const scrollingDown = scrollPosition > previousScroll;
    const scrollingUp = scrollPosition < previousScroll;
    const moveBands = motion.matches;
    const closeDuration = moveBands ? 520 : 220;
    const viewportBottom = scrollPosition + viewportHeight;
    const atBottom = viewportBottom >= documentBottom + reservedOffset - 2;
    const maxGap = Math.round(Math.max(60, Math.min(96, viewportHeight * .11)));
    let offset = 0;
    let animating = false;

    stages.forEach((stage, index) => {
      const {top: documentTop, headingInset, headingHeight} = bounds[index];
      const top = documentTop - scrollPosition + offset;
      const previousOpacity = stage.opacity;
      if (stage.gap === null) {
        const startsHidden = scrollPosition <= 1 || top + headingInset >= viewportHeight;
        stage.gap = startsHidden ? maxGap : 0;
        if (stage.gap > 0) stage.opacity = initialOpacity;
      } else if (scrollingUp) {
        // Preserve the current layout until the next downward scroll.
        stage.closing = null;
        if (top >= viewportHeight) stage.readyToReset = true;
      } else if (scrollingDown || stage.closing) {
        if (stage.readyToReset) {
          stage.gap = maxGap;
          stage.opacity = initialOpacity;
          stage.readyToReset = false;
        }
        if (!stage.closing && stage.gap > 0) {
          const headingTop = top + (moveBands ? stage.gap : 0) + headingInset;
          const remainingBelowHeading = documentBottom - documentTop - headingInset;
          const trigger = Math.min(viewportHeight - 28,
            Math.max(viewportHeight * .85, viewportHeight - remainingBelowHeading + maxGap));
          if (atBottom || headingTop + headingHeight <= headerHeight) {
            stage.gap = 0;
          } else if (headingTop <= trigger) {
            stage.closing = { start: now, gap: stage.gap, opacity: stage.opacity };
          }
        }
        if (stage.closing) {
          const progress = Math.min(1, (now - stage.closing.start) / closeDuration);
          stage.gap = stage.closing.gap * (1 - progress) ** 3;
          stage.opacity = stage.closing.opacity + (1 - stage.closing.opacity) * progress;
          if (progress === 1) stage.closing = null;
          else animating = true;
        }
      }

      if (stage.gap === 0) stage.opacity = 1;
      if (stage.opacity !== previousOpacity) {
        if (stage.opacity === 1) stage.element.style.removeProperty('--home-content-opacity');
        else stage.element.style.setProperty('--home-content-opacity', stage.opacity.toFixed(3));
      }

      const bandGap = moveBands ? stage.gap : 0;
      if (bandGap !== stage.bandGap) {
        stage.bandGap = bandGap;
        const previousBand = stages[index - 1]?.element ?? hero;
        if (bandGap) {
          const halfGap = `${bandGap / 2}px`;
          previousBand.style.setProperty('--home-band-outset', halfGap);
          stage.element.style.setProperty('--home-band-inset', halfGap);
        } else {
          previousBand.style.removeProperty('--home-band-outset');
          stage.element.style.removeProperty('--home-band-inset');
        }
      }
      offset += bandGap;
      if (stage.offset === offset) return;
      stage.offset = offset;
      if (offset) stage.element.style.setProperty('--home-section-position', `translateY(${offset}px)`);
      else stage.element.style.removeProperty('--home-section-position');
    });

    // Shrinking near the footer forces the browser to pull the viewport upward.
    const canShrink = !animating && offset < reservedOffset &&
      documentBottom + offset >= viewportBottom + 48;
    if (!scrollingUp && (offset > reservedOffset || canShrink)) {
      reservedOffset = offset;
      home.style.setProperty('--home-total-gap', `${offset}px`);
    }
    previousScroll = scrollPosition;
    if (animating) scheduleHomeScrollStages();
  }

  function scheduleHomeScrollStages() {
    if (!frame) frame = requestAnimationFrame(updateHomeScrollStages);
  }

  function refreshHomeScrollStages() {
    measureHomeScrollStages();
    scheduleHomeScrollStages();
  }

  window.addEventListener('scroll', scheduleHomeScrollStages, {passive: true});
  window.addEventListener('resize', refreshHomeScrollStages);
  window.addEventListener('pageshow', refreshHomeScrollStages);
  motion.addEventListener('change', scheduleHomeScrollStages);
  if ('ResizeObserver' in window) {
    const stageResize = new ResizeObserver(refreshHomeScrollStages);
    [hero, ...homeScrollStages, footer].forEach(element => stageResize.observe(element));
  }
  measureHomeScrollStages();
  updateHomeScrollStages(performance.now());
}

const modelRail = get('home-model-rail');
if (modelRail) {
  const modelDots = document.querySelector('.home-model-dots');
  const cards = [...modelRail.children];
  const dots = [...modelDots.querySelectorAll('button')];
  const positionFor = (index) => Math.min(cards[index].offsetLeft - cards[0].offsetLeft,
    modelRail.scrollWidth - modelRail.clientWidth);
  function updateModelDots() {
    const active = cards.reduce((nearest, card, index) =>
      Math.abs(positionFor(index) - modelRail.scrollLeft) <
      Math.abs(positionFor(nearest) - modelRail.scrollLeft) ? index : nearest, 0);
    dots.forEach((dot, index) => {
      if (index === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => modelRail.scrollTo({
      left: positionFor(index),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    }));
  });
  modelRail.addEventListener('scroll', updateModelDots, {passive: true});
  new ResizeObserver(updateModelDots).observe(modelRail);
  modelDots.hidden = false;
}

const facadeColors = document.querySelector('.facade-colors');
if (facadeColors) {
  const buttons = [...facadeColors.querySelectorAll('button')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) {
        const selected = option === button;
        option.setAttribute('aria-pressed', String(selected));
        get(option.getAttribute('aria-controls')).classList.toggle('is-selected', selected);
      }
    });
  }
  facadeColors.hidden = false;
}

function downloadFile(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadText(content, filename) {
  downloadFile(content, filename, 'text/plain;charset=utf-8');
}

function configurationPdf(summary, views, logo) {
  function page(title, subtitle, number) {
    const canvas = document.createElement('canvas');
    canvas.width = 1240;
    canvas.height = 1754;
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (logo) {
      fit(context, logo, 72, 43, 178, 74);
    } else {
      context.fillStyle = '#004d80';
      context.font = 'bold 25px sans-serif';
      context.fillText('PINA ALUPLAN VRATA', 72, 96);
    }
    context.fillStyle = '#004d80';
    context.fillRect(72, 131, 1096, 3);
    context.fillStyle = '#172130';
    context.font = 'bold 54px sans-serif';
    context.fillText(title, 72, 196);
    context.font = '29px sans-serif';
    context.fillText(subtitle, 72, 242);
    context.fillStyle = '#d7e1e8';
    context.fillRect(72, 1621, 1096, 2);
    context.fillStyle = '#004d80';
    context.font = 'bold 24px sans-serif';
    const contact = 'PINA  ·  ' + contactEmail;
    context.fillText(contact, 72, 1660);
    const contactRight = 72 + context.measureText(contact).width;
    context.fillStyle = '#425563';
    context.font = '22px sans-serif';
    context.fillText('Dostupnost i izvedba podliježu potvrdi.', 72, 1699);
    context.textAlign = 'right';
    context.fillText(number + ' / 2', 1168, 1660);
    context.textAlign = 'left';
    const contactRect = [72 * 595 / canvas.width, 842 - 1667 * 842 / canvas.height,
      contactRight * 595 / canvas.width, 842 - 1637 * 842 / canvas.height];
    return {canvas, context, contactRect};
  }

  function fit(context, image, x, y, width, height) {
    const scale = Math.min(width / image.width, height / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    context.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h);
  }

  function wrap(context, text, x, y, width, lineHeight) {
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (line && context.measureText(next).width > width) {
        context.fillText(line, x, y);
        y += lineHeight;
        line = word;
      } else {
        line = next;
      }
    }
    context.fillText(line, x, y);
    return y + lineHeight;
  }

  const [model, ...fields] = summary.split('\n');
  const overview = page('Konfiguracija vrata', model, 1);
  const details = page('Detaljni prikaz vrata', model, 2);

  for (const [index, view] of views.entries()) {
    const x = views.length === 1 ? 354 : 72 + 564 * index;
    for (const [context, image, height] of [
      [overview.context, view.scene, 316],
      [details.context, view.door, 1060],
    ]) {
      context.fillStyle = '#172130';
      context.font = 'bold 30px sans-serif';
      context.fillText(view.label, x, 303);
      context.fillStyle = '#f1f4f6';
      context.fillRect(x, 324, 532, height);
      fit(context, image, x + 12, 336, 508, height - 24);
    }
    overview.context.fillStyle = '#425563';
    overview.context.font = '24px sans-serif';
    overview.context.fillText(view.caption, x, 680, 532);
    details.context.fillStyle = '#425563';
    details.context.font = '24px sans-serif';
    wrap(details.context, view.note, x, 1432, 532, 32);
  }

  const context = overview.context;
  context.fillStyle = '#172130';
  context.font = 'bold 36px sans-serif';
  context.fillText('Odabrane opcije', 72, 771);
  const rows = Math.ceil(fields.length / 2);
  for (let column = 0; column < 2; column += 1) {
    const x = 72 + 564 * column;
    let y = 835;
    for (const field of fields.slice(column * rows, (column + 1) * rows)) {
      const separator = field.indexOf(': ');
      if (separator >= 0) {
        context.fillStyle = '#425563';
        context.font = 'bold 21px sans-serif';
        context.fillText(field.slice(0, separator), x, y);
        y += 31;
      }
      context.fillStyle = '#172130';
      context.font = '27px sans-serif';
      y = wrap(context, separator >= 0 ? field.slice(separator + 2) : field, x, y, 520, 31) + 22;
    }
  }

  const drawing = 'q\n595 0 0 842 0 0 cm\n/PinaPage Do\nQ\n';
  const chunks = ['%PDF-1.4\n'];
  const offsets = [0];
  let length = chunks[0].length;
  function object(...parts) {
    const header = offsets.length + ' 0 obj\n';
    offsets.push(length);
    chunks.push(header, ...parts, '\nendobj\n');
    length += header.length + parts.reduce((sum, part) => sum + part.length, 0) + '\nendobj\n'.length;
  }
  object('<< /Type /Catalog /Pages 2 0 R >>');
  const pages = [overview, details];
  object('<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>');
  for (const [index, {canvas}] of pages.entries()) {
    const imageId = 4 + index * 3;
    const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]),
      (character) => character.charCodeAt(0));
    object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /PinaPage ' +
      imageId + ' 0 R >> >> /Contents ' + (imageId + 1) + ' 0 R /Annots [' + (9 + index) + ' 0 R] >>');
    object('<< /Type /XObject /Subtype /Image /Width ' + canvas.width + ' /Height ' + canvas.height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length +
      ' >>\nstream\n', jpeg, '\nendstream');
    object('<< /Length ' + drawing.length + ' >>\nstream\n' + drawing + 'endstream');
  }
  for (const {contactRect} of pages) {
    const rect = contactRect.map((coordinate) => coordinate.toFixed(2)).join(' ');
    object('<< /Type /Annot /Subtype /Link /Rect [' + rect + '] /Border [0 0 0]' +
      ' /A << /S /URI /URI (mailto:' + contactEmail + ') >> >>');
  }
  chunks.push('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n',
    ...offsets.slice(1).map((offset) => String(offset).padStart(10, '0') + ' 00000 n \n'),
    'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + length + '\n%%EOF\n');
  return new Blob(chunks, {type: 'application/pdf'});
}

function base64Text(text) {
  const bytes = new TextEncoder().encode(text);
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
}

function decodeAttachment(data, filename, type) {
  return new File([Uint8Array.from(atob(data), (character) => character.charCodeAt(0))],
    filename, {type});
}

function jpegAttachment(data, filename) {
  return decodeAttachment(data, filename, 'image/jpeg');
}

function encodeAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result.split(',')[1]));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

async function downloadEmail(subject, body, files) {
  const boundary = 'pina-' + crypto.randomUUID();
  const lines = [
    'To: ' + contactEmail,
    'Subject: =?UTF-8?B?' + base64Text(subject) + '?=',
    'X-Unsent: 1',
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="' + boundary + '"',
    '',
    '--' + boundary,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    ...base64Text(body).match(/.{1,76}/g),
  ];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const filename = file.name.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(-100);
    lines.push('', '--' + boundary, 'Content-Type: ' + file.type,
      'Content-Transfer-Encoding: base64', 'Content-Disposition: attachment; filename="' + filename + '"', '');
    for (let offset = 0; offset < bytes.length; offset += 57) {
      lines.push(btoa(String.fromCharCode(...bytes.subarray(offset, offset + 57))));
    }
  }
  lines.push('', '--' + boundary + '--', '');
  downloadFile(lines.join('\r\n'), 'pina-upit.eml', 'message/rfc822');
}

if (get('config-form')) {
  const marlexColors = ["80077","80077","FS 7016","Noir 2100 Sablé","Noir 2100 Sablé","FS 8019","FS 9005","FS 1015","FS 3004","FS 7016","90147","FS 9016","FS 9016"];
  const marlexModels = Object.fromEntries(marlexColors.map((color, index) => {
    const number = index + 1;
    return ['ma' + String(number).padStart(2, '0'), {
      number,
      color,
      insideColor: number === 6 ? 'FS 9016' : color,
      hasPanelGlass: pinaCatalogue.glazedRenderedModels.includes('ma' + String(number).padStart(2, '0')),
      hasRectangularInteriorHandle: ![2, 4].includes(number),
    }];
  }));
  const marlexEntries = Object.keys(marlexModels).map((id) => [id, id.toUpperCase()]);
  const referenceEntries = Object.keys(pinaCatalogue.models).map((id) => [id, id.toUpperCase()]);
  const modelsByLine = {
    pina: [...marlexEntries, ...referenceEntries],
  };
  const availableFinishes = [
    'FS 9016', 'FS 9010', 'FS 1015', '90147', 'FS 7039', 'FS 2900', '80077',
    'FS 7016', 'FS 3004', 'FS 8019', 'FS 2100', 'FS 9005',
  ];
  const finishSamples = Object.fromEntries(availableFinishes.map((code) =>
    [code, code.toLowerCase().replace(' ', '-')]
  ));
  const handleSamples = {
    'Okrugli rukohvat': 'okrugli', 'Pravokutni rukohvat': 'pravokutni',
    'Okrugli rukohvat LUX': 'okrugli-lux', 'Pravokutni rukohvat LUX': 'pravokutni-lux',
    'Kvaka 6039': '6039', 'Kvaka 6022': '6022', 'Kvaka 6055': '6055',
  };
  const sampleGroups = {
    glazing: {Prozirno: 'prozirno', Satensko: 'satensko', 'Pjeskareno prema dogovoru': 'pjeskareno', 'Satensko s motivom': 'motiv'},
    handle: handleSamples,
    'inside-handle': handleSamples,
    access: {'Ključ': 'kljuc', 'Čitač otiska prsta': 'otisak'},
    'lock-type': {Armo: 'armo', 'Armo Max': 'armo-max', 'Armo Comfort Electro': 'armo-electro'},
    hinges: {'Joker panti': 'joker', 'Roll panti': 'roll', 'Skriveni panti': 'skriveni'},
  };
  const form = get('config-form');
  const line = get('line');
  const model = get('model');
  const doorViews = {
    outside: get('outside-door'),
    inside: get('inside-door'),
  };
  const referenceDoor = get('reference-door');
  const referenceOutside = get('reference-outside');
  const referenceInside = get('reference-inside');
  let referenceInteriorView = false;
  const configSection = get('konfigurator');

  function fillOptions(select, entries, preferred) {
    select.replaceChildren(...entries.map(([value, label]) => new Option(label, value)));
    if (entries.some(([value]) => value === preferred)) select.value = preferred;
  }

  let configuredModel;
  let interiorView = false;
  const genericHandles = Array.from(get('handle').options, (option) => option.text);
  const genericGlazing = Array.from(get('glazing').options, (option) => option.text);
  const genericAccess = Array.from(get('access').options, (option) => option.text);

  const completeExteriorPalettes = new Set(['ma01', 'ma02', 'ma03', 'ma04', 'ma05', 'ma06', 'ma07', 'ma08', 'ma09', 'ma10', 'ma11', 'ma12', 'ma13']);
  const renderedInteriorFinishes = {
    ma01: ['FS 9016', 'FS 2100'],
    ma02: ['FS 9016', 'FS 2100'],
    ma03: ['FS 9016', 'FS 2100'],
    ma04: ['FS 9016', 'FS 2100'],
    ma05: ['FS 9016', 'FS 2100'],
    ma06: ['FS 9016', 'FS 2100'],
    ma07: ['FS 9016', 'FS 9005'],
    ma08: ['FS 9016', 'FS 2100'],
    ma09: ['FS 9016', 'FS 7016'],
    ma10: ['FS 9016', 'FS 2100'],
    ma11: ['FS 9016', 'FS 2100'],
    ma12: ['FS 9016', 'FS 2100'],
    ma13: ['FS 9016', 'FS 2100'],
  };

  function hasFinishImage(key, inside, finish) {
    if (inside) return renderedInteriorFinishes[key]?.includes(finish) ?? false;
    if (completeExteriorPalettes.has(key)) return availableFinishes.includes(finish);
    return Boolean(marlexModels[key] && finish === 'FS 7016');
  }

  function imageFor(key, inside = false, finish = '') {
    const reference = pinaCatalogue.models[key];
    if (reference) {
      return new URL('modeli/' + key + (inside && reference.inside ? '-unutra.jpg' : '.webp'), assetDirectory).href;
    }
    if (hasFinishImage(key, inside, finish)) {
      const side = inside ? 'unutra' : 'izvana';
      return new URL('marlex/varijante/' + key + '-' + side + '-' + finishSamples[finish] + '.webp', assetDirectory).href;
    }
    const path = marlexModels[key]
      ? 'marlex/' + key + (inside ? '-unutra.webp' : '-izvana.webp')
      : key + '.webp';
    return new URL(path, assetDirectory).href;
  }

  const doorSource = [159, 78, 791, 1571];
  const sidePanelWidth = 280;
  const transomHeight = 245;
  const photoRenderers = {};
  const variantNotes = {};

  const ma02HandleImages = {
    okrugli: 'okrugli-80077',
    'okrugli-lux': 'okrugli-lux-80077',
    pravokutni: 'pravokutni-80077',
    'pravokutni-lux': 'pravokutni-lux-80077',
  };
  const exteriorHandleImages = {
    ma02: {'Prema modelu': ma02HandleImages, '80077': ma02HandleImages},
    ma04: {'Prema modelu': {okrugli: 'okrugli', pravokutni: 'pravokutni'}},
  };

  const standardGlazingImages = new Set(['ma05', 'ma06', 'ma07', 'ma08', 'ma09', 'ma10', 'ma11']);

  const rectangularHandleOffsets = {
    ma05: [266, 515],
    ma06: [266, 330],
    ma07: [266, 330],
    ma08: [265, 325],
    ma09: [260, 320],
    ma10: [265, 515],
    ma11: [265, 380],
  };
  const luxHandleOffsets = {
    ma05: [209, 510], ma06: [209, 327], ma07: [209, 327], ma08: [211, 325],
    ma09: [252, 330], ma10: [255, 515], ma11: [255, 380],
  };
  const handleComposites = new Map();

  function withHandleLayer(key, gripCode, glassCode, baseUrl, offset) {
    const cacheKey = key + '-' + gripCode + '-' + glassCode;
    if (!handleComposites.has(cacheKey)) {
      handleComposites.set(cacheKey, null);
      const base = new Image();
      const handle = new Image();
      base.src = baseUrl;
      handle.src = new URL('marlex/varijante/' + key + '-' + gripCode + '-detalj.webp', assetDirectory).href;
      Promise.all([base.decode(), handle.decode()]).then(() => {
        const canvas = document.createElement('canvas');
        canvas.width = base.naturalWidth;
        canvas.height = base.naturalHeight;
        const context = canvas.getContext('2d');
        context.drawImage(base, 0, 0);
        // Pixel offset in the normalized EasySell exterior render.
        context.drawImage(handle, ...offset);
        canvas.toBlob((blob) => {
          if (!blob) return;
          handleComposites.set(cacheKey, URL.createObjectURL(blob));
          if (model.value === key) update();
        });
      }).catch(() => {
        // Keep the catalog preview when a layer cannot be loaded.
      });
    }
    return handleComposites.get(cacheKey);
  }

  function equipmentImage(key, inside, finish) {
    if (inside) {
      const marlex = marlexModels[key];
      const code = handleSamples[get('inside-handle').value];
      if (!marlex || finish !== 'Prema modelu' || !['6022', '6039', '6055'].includes(code) ||
          (code === '6055' && !marlex.hasRectangularInteriorHandle) ||
          (marlex.hasPanelGlass && get('glazing').value !== 'Prozirno')) return null;
      return {
        url: new URL('marlex/varijante/' + key + '-unutra-' + code + '.webp', assetDirectory).href,
        description: 'odabrana unutarnja kvaka',
        showsHandle: true,
        showsGlass: marlex.hasPanelGlass,
      };
    }
    const grip = get('handle').value;
    const gripCode = handleSamples[grip];
    const handleImage = exteriorHandleImages[key]?.[finish]?.[gripCode];
    if (handleImage) {
      return {
        url: new URL('marlex/varijante/' + key + '-izvana-' + handleImage + '.webp', assetDirectory).href,
        description: 'odabrana vanjska ručka',
        showsHandle: true,
      };
    }
    const glazing = get('glazing').value;
    const selectedGlassCode = sampleGroups.glazing[glazing];
    const luxOffset = ['okrugli-lux', 'pravokutni-lux'].includes(gripCode) ? luxHandleOffsets[key] : null;
    const handleOffset = gripCode === 'pravokutni' ? rectangularHandleOffsets[key] : luxOffset;
    if (rectangularHandleOffsets[key] && finish === 'Prema modelu' && selectedGlassCode &&
        (gripCode === 'okrugli' || handleOffset)) {
      const baseUrl = new URL('marlex/varijante/' + key + '-izvana-' + selectedGlassCode + '.webp', assetDirectory).href;
      const url = handleOffset ? withHandleLayer(key, gripCode, selectedGlassCode, baseUrl, handleOffset) : baseUrl;
      if (url) return {url, description: 'odabrano staklo i vanjska ručka', showsHandle: true, showsGlass: true};
    }
    if (standardGlazingImages.has(key) && finish === 'Prema modelu' && grip === 'Prema modelu' && selectedGlassCode) {
      return {
        url: new URL('marlex/varijante/' + key + '-izvana-' + selectedGlassCode + '.webp', assetDirectory).href,
        description: 'odabrano staklo',
        showsGlass: true,
      };
    }
    if (key !== 'ma13' || !['Prema modelu', 'FS 9016', 'FS 7016'].includes(finish)) return null;
    const glassCode = glazing === 'Prema modelu' ? 'pjeskareno' : selectedGlassCode;
    const showsHandle = ['6022', '6039', '6055'].includes(gripCode);
    const handleCode = showsHandle ? gripCode : '6022';
    if ((glazing === 'Prema modelu' && grip === 'Prema modelu') ||
        !glassCode || !['6022', '6039', '6055'].includes(handleCode)) return null;
    const finishSuffix = finish === 'FS 7016' ? '-fs-7016' : '';
    const filename = !finishSuffix && glassCode === 'pjeskareno' && handleCode === '6022'
      ? 'ma13-izvana-fs-9016.webp'
      : 'ma13-izvana-' + glassCode + '-' + handleCode + finishSuffix + '.webp';
    return {
      url: new URL('marlex/varijante/' + filename, assetDirectory).href,
      description: showsHandle ? 'staklo i vanjska kvaka' : 'odabrano staklo',
      showsHandle,
      showsGlass: true,
    };
  }

  const previewBackgrounds = {outside: '', inside: ''};
  const sceneCanvases = {};
  const sceneRequests = {};
  const desktopScene = matchMedia('(min-width: 761px)');

  function sceneSource(side) {
    const stage = get(side + '-panel').querySelector('.door-stage');
    const styles = getComputedStyle(stage);
    return {
      path: styles.getPropertyValue('--scene-photo').match(/url\(["']?([^"')]+)["']?\)/)?.[1],
      floorDepth: Number(styles.getPropertyValue('--scene-floor-depth')) || .099,
      widthShare: Number(styles.getPropertyValue('--scene-assembly-width')),
      topShare: Number(styles.getPropertyValue('--scene-top-share')),
      heightShare: Number(styles.getPropertyValue('--scene-height-share')),
      name: get('door-comparison').dataset.scene + '-' + side,
      color: previewBackgrounds[side],
      interiorColor: previewBackgrounds.inside,
      exteriorColor: previewBackgrounds.outside,
    };
  }

  async function updateScene(side) {
    const request = sceneRequests[side] = (sceneRequests[side] || 0) + 1;
    const current = sceneCanvases[side];
    const options = sceneSource(side);
    if (!options.path) return;
    const layer = document.createElement('canvas');
    layer.className = 'scene-color-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.width = 1000;
    layer.height = Math.round(layer.width * options.heightShare);
    try {
      await pinaDoorPreview.exampleScene(layer, assetDirectory, options);
    } catch {
      return; // Keep the existing background if an asset cannot be loaded.
    }
    if (request !== sceneRequests[side]) return;
    if (current) current.replaceWith(layer);
    else get(side + '-panel').querySelector('.door-stage').prepend(layer);
    sceneCanvases[side] = layer;
  }

  desktopScene.addEventListener('change', () => Object.keys(doorViews).forEach(updateScene));
  Object.keys(doorViews).forEach(updateScene);

  const backgroundPicker = get('background-picker');
  let wallSide = 'outside';

  function showWallSide(side) {
    wallSide = side;
    for (const button of backgroundPicker.querySelectorAll('[data-wall-side]')) {
      button.setAttribute('aria-pressed', String(button.dataset.wallSide === side));
    }
    for (const swatch of backgroundPicker.querySelectorAll('[data-background]')) {
      swatch.setAttribute('aria-pressed', String(swatch.dataset.background === previewBackgrounds[side]));
    }
  }

  get('background-pick').addEventListener('click', () => {
    showWallSide(interiorView ? 'inside' : 'outside');
    backgroundPicker.showModal();
  });
  backgroundPicker.addEventListener('click', (event) => {
    const sideButton = event.target.closest('button[data-wall-side]');
    if (sideButton) {
      showWallSide(sideButton.dataset.wallSide);
      return;
    }
    const scene = event.target.closest('button[data-scene-choice]');
    if (scene) {
      get('door-comparison').dataset.scene = scene.dataset.sceneChoice;
      for (const button of backgroundPicker.querySelectorAll('[data-scene-choice]')) {
        button.setAttribute('aria-pressed', String(button === scene));
      }
      Object.keys(doorViews).forEach(updateScene);
      backgroundPicker.close();
      return;
    }
    const swatch = event.target.closest('button[data-background]');
    if (!swatch) return;
    previewBackgrounds[wallSide] = swatch.dataset.background;
    interiorView = wallSide === 'inside';
    Object.keys(doorViews).forEach(updateScene);
    update();
    backgroundPicker.close();
  });

  const direction = get('direction');
  const directionButton = get('direction-pick');
  const directionPicker = get('direction-picker');
  directionButton.addEventListener('click', () => {
    for (const option of directionPicker.querySelectorAll('[data-direction]')) {
      option.setAttribute('aria-pressed', String(option.dataset.direction === direction.value));
    }
    directionPicker.showModal();
  });
  directionPicker.addEventListener('click', (event) => {
    const option = event.target.closest('button[data-direction]');
    if (!option) return;
    direction.value = option.dataset.direction;
    direction.dispatchEvent(new Event('input', {bubbles: true}));
    directionPicker.close();
  });

  const doorColorPicker = get('door-color-picker');
  const doorColorTrigger = get('door-color-pick');
  const colorOptions = get('door-color-options');
  const colorReset = get('door-color-reset');
  const colorSides = [...doorColorPicker.querySelectorAll('[data-color-side]')];
  const modelFinish = 'Prema modelu';
  const activeColorSelect = () => get(interiorView ? 'inside-finish' : 'finish');

  function updateColorSelection(select) {
    for (const card of colorOptions.children) {
      card.setAttribute('aria-pressed', String(card.value === select.value));
    }
    colorReset.hidden = select.value === modelFinish;
  }

  function setDoorColor(select, value) {
    select.value = value;
    select.dispatchEvent(new Event('input', {bubbles: true}));
    updateColorSelection(select);
  }

  function showDoorColorOptions() {
    const select = activeColorSelect();
    for (const side of colorSides) {
      side.setAttribute('aria-pressed', String((side.dataset.colorSide === 'inside') === interiorView));
    }
    const options = [...select.options].filter((option) => option.value !== modelFinish);
    colorOptions.replaceChildren(...options.map((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = option.value;
      const sample = finishSamples[option.value];
      if (sample) button.append(sampleImage(sample, 'eager'));
      else button.className = 'color-text-option';
      button.append(option.text);
      button.addEventListener('click', () => setDoorColor(select, option.value));
      return button;
    }));
    updateColorSelection(select);
  }
  colorReset.addEventListener('click', () => {
    setDoorColor(activeColorSelect(), modelFinish);
    colorSides.find((side) => side.getAttribute('aria-pressed') === 'true')?.focus();
  });
  function showColorSide(inside) {
    interiorView = inside;
    update();
    showDoorColorOptions();
  }

  for (const side of colorSides) {
    side.addEventListener('click', () => showColorSide(side.dataset.colorSide === 'inside'));
  }
  doorColorTrigger.addEventListener('click', () => {
    showDoorColorOptions();
    doorColorPicker.showModal();
  });

  const doorCrops = new WeakMap();
  function doorCrop(image) {
    const cached = doorCrops.get(image);
    if (cached?.url === image.currentSrc) return cached.source;
    const source = [...doorSource];
    // Some hardware renders end above the catalogue threshold. Exclude their white studio floor.
    const sample = document.createElement('canvas');
    sample.width = 64;
    sample.height = 140;
    const sampleContext = sample.getContext('2d', {willReadFrequently: true});
    sampleContext.drawImage(image, 240, source[1] + source[3] - sample.height, 620, sample.height,
      0, 0, sample.width, sample.height);
    const pixels = sampleContext.getImageData(0, 0, sample.width, sample.height).data;
    const lightness = (row) => {
      let total = 0;
      const start = row * sample.width * 4;
      for (let i = start; i < start + sample.width * 4; i += 4) {
        total += pixels[i] + pixels[i + 1] + pixels[i + 2];
      }
      return total / (sample.width * 3);
    };
    if (lightness(sample.height - 15) > 250) {
      for (let row = sample.height - 16; row > 8; row -= 1) {
        if (lightness(row) < 198 && lightness(row - 2) < 198) {
          source[3] -= sample.height - row - 1;
          break;
        }
      }
    }
    doorCrops.set(image, {url: image.currentSrc, source});
    return source;
  }

  const previewHandles = {outside: '', inside: ''};
  // Cutouts from the existing MA02, MA01 and MA13 supplier renders, in normalized image coordinates.
  const pullCutouts = {
    okrugli: 0, pravokutni: 72, 'okrugli-lux': 144, 'pravokutni-lux': 216,
  };
  const leverCutouts = {
    '6022': {inside: [0, 532], outside: [134, 671]},
    '6039': {inside: [134, 532], outside: [0, 810]},
    '6055': {inside: [0, 671], outside: [129, 810]},
  };
  // Mounting lengths of the pulls for each leaf. The cutouts share the same width.
  const exteriorPullBounds = {
    ma01: [586, 1104], ma02: [595, 1130], ma03: [355, 1430],
    ma04: [586, 1104], ma05: [546, 1235], ma06: [355, 1430],
    ma07: [355, 1430], ma08: [355, 1430], ma09: [355, 1430],
    ma10: [546, 1235], ma11: [410, 1380], ma12: [480, 1305], ma13: [586, 1104],
  };
  const hardwareCutouts = new Image();
  hardwareCutouts.src = new URL('marlex/rukohvati.webp', assetDirectory).href;
  const hardwareReady = hardwareCutouts.decode().then(() => {
    update();
    return true;
  }, () => {
    update();
    return false;
  });

  const scanner = new Image();
  scanner.src = new URL('marlex/citac.webp', assetDirectory).href;
  const scannerReady = scanner.decode().then(() => { update(); }, () => {});

  function previewHardwareReady() {
    return hardwareCutouts.complete && hardwareCutouts.naturalWidth > 0;
  }

  function drawPreviewHandle(context, image, crop, doorWidth, doorHeight, side, handle) {
    const [left, top, width, height] = crop;
    context.save();
    context.scale(doorWidth / width, doorHeight / height);
    context.translate(-left, -top);

    const coverExisting = (sourceX, sourceY, sourceWidth, x, y, w, h) => {
      context.drawImage(image, sourceX, sourceY, sourceWidth, h, x, y, w, h);
    };
    const lever = leverCutouts[handle]?.[side];
    if (handle === '9617' || handle === '9617 LUX') {
      // The catalogue includes a narrow bright strip alongside the integrated recess.
      // Continue the door finish up to the recess so the strip does not read as a second pull.
      const recessX = image.currentSrc.includes('/varijante/') ? 325 : 327;
      coverExisting(recessX - 20, 528, 10, recessX - 10, 528, 10, 714);
      if (handle === '9617 LUX') {
        const light = context.createLinearGradient(recessX, 0, recessX + 16, 0);
        light.addColorStop(0, '#fff3d300');
        light.addColorStop(.42, '#fff0bd');
        light.addColorStop(.62, '#fff9e6');
        light.addColorStop(1, '#fff3d300');
        context.fillStyle = light;
        context.fillRect(recessX, 549, 16, 669);
      }
    } else if (previewHardwareReady()) {
      if (side === 'inside') {
        // Keep the frame and surrounding glass, replacing only the existing lever and escutcheon.
        coverExisting(765, 714, 142, 765, 850, 142, 144);
        context.drawImage(hardwareCutouts, ...lever, 134, 139, 766, 847, 134, 139);
      } else {
        const key = model.value;
        if (key === 'ma01') {
          coverExisting(402, 320, 28, 311, 320, 90, 1143);
        } else if (key === 'ma04' || key === 'ma13') {
          coverExisting(333, 874, 15, 217, 874, 113, 64);
        } else {
          // Sample the same rows to continue horizontal grooves across the replaced grip.
          coverExisting(248, 308, 18, 270, 308, 58, 1167);
        }

        if (lever) {
          context.drawImage(hardwareCutouts, ...lever, 129, 73, 215, 870, 129, 73);
        } else {
          const [start, end] = exteriorPullBounds[key];
          const x = key === 'ma01' ? 294 : 258;
          context.drawImage(hardwareCutouts, pullCutouts[handle], 0, 72, 532,
            x, start - 13, 72, end - start + 28);
        }
      }
    }
    context.restore();
  }

  const previewGlass = {outside: '', inside: ''};

  function renderAssembly(side, image, canvas = get(side + '-assembly')) {
    const sidePosition = get('side').selectedIndex;
    const hasTop = get('top').selectedIndex === 1;
    const hasLayout = Boolean(sidePosition || hasTop);
    const ready = image.complete && image.naturalWidth > 0;
    if (canvas.id) {
      canvas.hidden = !ready;
      image.hidden = ready;
    }
    if (!ready) return;

    const [, , sourceWidth, sourceHeight] = doorSource;
    const left = sidePosition === 3 || sidePosition === (side === 'outside' ? 1 : 2);
    const right = sidePosition === 3 || sidePosition === (side === 'outside' ? 2 : 1);
    const sideCount = Number(left) + Number(right);
    const previewScale = (id, referenceMillimeters) => {
      const input = Number(get(id).value);
      return input > 0 ? Math.max(.45, Math.min(2.5, input / referenceMillimeters)) : 1;
    };
    const widthScale = previewScale('width', 1100);
    const heightScale = previewScale('height', 2200);
    const doorWidth = Math.round(sourceWidth * widthScale);
    const doorHeight = Math.round(sourceHeight * heightScale);
    const sideWidth = Math.round(sidePanelWidth * widthScale);
    const topHeight = hasTop ? Math.round(transomHeight * heightScale) : 0;
    const x = left ? sideWidth : 0;
    canvas.width = doorWidth + sideCount * sideWidth;
    canvas.height = doorHeight + topHeight;
    if (canvas.id) {
      const aspect = doorWidth / doorHeight;
      const stage = canvas.parentElement;
      stage.style.setProperty('--leaf-aspect', aspect);
      stage.style.setProperty('--widest-assembly-aspect', (doorWidth + 2 * sideWidth) / doorHeight);
      canvas.style.setProperty('--assembly-width-ratio', canvas.width / doorWidth);
      canvas.style.setProperty('--assembly-height-ratio', canvas.height / doorHeight);
    }
    canvas.setAttribute('aria-label', image.alt + ' · ' + direction.value +
      (hasLayout ? ' · Shematski prikaz bočnih dijelova i nadsvjetla' : ''));

    const context = canvas.getContext('2d');
    const frame = 28;
    const panel = (panelX, panelY, width, height) => {
      const glass = context.createLinearGradient(panelX, panelY, panelX + width, panelY + height);
      glass.addColorStop(0, '#e1e9ec');
      glass.addColorStop(.55, '#aebfc6');
      glass.addColorStop(1, '#e1e7e8');
      context.fillStyle = '#535c63';
      context.fillRect(panelX, panelY, width, height);
      context.fillStyle = glass;
      const pane = [panelX + frame, panelY + frame, width - frame * 2, height - frame * 2];
      context.fillRect(...pane);
      const option = sampleGroups.glazing[get('glazing').value];
      if (option) pinaDoorPreview.glass(context, option, ...pane);
    };

    if (hasTop) panel(0, 0, canvas.width, topHeight);
    if (left) panel(0, topHeight, sideWidth, doorHeight);
    if (right) panel(x + doorWidth, topHeight, sideWidth, doorHeight);
    if (image.complete && image.naturalWidth) {
      // Catalogue renders show DIN left. Mirror the leaf, keeping the side panels in place.
      context.save();
      context.translate(x + (direction.value === 'DIN desno' ? doorWidth : 0), topHeight);
      if (direction.value === 'DIN desno') context.scale(-1, 1);
      const crop = doorCrop(image);
      context.drawImage(image, ...crop, 0, 0, doorWidth, doorHeight);
      const handle = previewHandles[side];
      if (handle) drawPreviewHandle(context, image, crop, doorWidth, doorHeight, side, handle);
      context.scale(doorWidth / crop[2], doorHeight / crop[3]);
      context.translate(-crop[0], -crop[1]);
      pinaDoorPreview.drawLeafGlass(context, model.value, side, previewGlass[side]);
      if (side === 'inside') {
        pinaDoorPreview.drawHinges(context, image, get('hinges').value);
      } else if (get('access').value === 'Čitač otiska prsta' && scanner.naturalWidth) {
        context.drawImage(scanner, 240, 785, 25, 52);
      }
      context.restore();
    }
    return {x, y: topHeight, width: doorWidth, height: doorHeight};
  }

  function sampleImage(sample, loading = 'lazy') {
    const image = new Image();
    image.src = new URL('marlex/opcije/' + sample + '.webp', assetDirectory).href;
    image.alt = '';
    image.loading = loading;
    image.decoding = 'async';
    return image;
  }

  function renderSampleOptions() {
    for (const [id, samples] of Object.entries(sampleGroups)) {
      const select = get(id);
      const group = get(id + '-samples');
      if (!select || !group) continue;
      const cards = [];
      for (const option of select.options) {
        const sample = samples[option.value];
        if (!sample) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.value = option.value;
        button.append(sampleImage(sample), option.text);
        button.addEventListener('click', () => {
          select.value = option.value;
          select.dispatchEvent(new Event('input', {bubbles: true}));
        });
        cards.push(button);
      }
      group.replaceChildren(...cards);
      group.hidden = cards.length === 0;
      const info = get(id + '-info');
      if (info) {
        const available = new Set(Array.from(select.options, (option) => option.value));
        for (const entry of info.querySelectorAll('[data-equipment-option]')) {
          entry.hidden = !available.has(entry.dataset.equipmentOption);
        }
        info.hidden = group.hidden;
      }
    }
  }

  function setModelOptions(preserveChoices) {
    const chooseOptions = (id, choices) => {
      const select = get(id);
      const preferred = preserveChoices && select.options.length > 1 ? select.value : undefined;
      fillOptions(select, choices.map((choice) => [choice, choice]), preferred);
    };
    const marlex = marlexModels[model.value];
    const isMarlex = Boolean(marlex);
    get('marlex-details').hidden = !isMarlex;
    get('inside-handle-label').hidden = !isMarlex;
    get('lock-type-label').hidden = !isMarlex;
    chooseOptions('finish', [...availableFinishes, 'Prema modelu', 'Druga boja prema dogovoru']);
    const insideFinish = get('inside-finish');
    if (insideFinish) {
      const available = renderedInteriorFinishes[model.value] || [];
      chooseOptions('inside-finish', [...available, 'Prema modelu']);
    }
    const exterior = marlex?.number === 1
      ? ['9617', '9617 LUX', 'Okrugli rukohvat', 'Pravokutni rukohvat']
      : [4, 13].includes(marlex?.number)
        ? ['Kvaka 6022', 'Kvaka 6039', 'Kvaka 6055', 'Okrugli rukohvat', 'Pravokutni rukohvat']
        : ['Okrugli rukohvat', 'Pravokutni rukohvat', 'Okrugli rukohvat LUX', 'Pravokutni rukohvat LUX'];
    chooseOptions('handle', isMarlex ? [...exterior, 'Prema modelu'] : genericHandles);
    const interiorHandles = ['Kvaka 6039', 'Kvaka 6022'];
    if (marlex?.hasRectangularInteriorHandle) interiorHandles.push('Kvaka 6055');
    chooseOptions('inside-handle', [...interiorHandles, 'Prema modelu']);
    chooseOptions('hinges', [...Object.keys(sampleGroups.hinges), 'Prema modelu']);
    const locks = ['Armo', 'Armo Max', 'Armo Comfort'];
    if ([2, 3, 4, 10].includes(marlex?.number)) locks.push('Armo Comfort Electro');
    chooseOptions('lock-type', [...locks, 'Prema modelu']);
    chooseOptions('access', isMarlex ? ['Ključ', 'Čitač otiska prsta'] : genericAccess);
    chooseOptions('glazing', isMarlex
      ? [...(marlex.hasPanelGlass ? ['Prozirno', 'Satensko', 'Pjeskareno prema dogovoru', 'Satensko s motivom'] : []), 'Prema modelu']
      : genericGlazing);
    if (marlex) {
      const shownColors = marlex.insideColor === marlex.color
        ? marlex.color
        : marlex.color + ' / ' + marlex.insideColor + ' (krilo iznutra)';
      get('marlex-specs').textContent =
        'Profil: CarbonCore LEVEL. Referentne vanjske mjere: 1100 × 2200 mm. ' +
        'Krilo: 962 × 2131 mm. Otvaranje prema unutra (DIN lijevo ili desno). ' +
        'Boja prikazane izvedbe: ' + shownColors + '.';
      get('marlex-hardware-note').textContent = 'WeatherSeal, standardna ili nadograđena izolacija. ' +
        'Sigurnosni paket RC2 ovisi o kompletnoj izvedbi.';
    }
    renderSampleOptions();
  }

  function setReferenceOptions(reference) {
    const choices = {
      'reference-profile': reference.profiles,
      'reference-finish': ['Prema modelu', ...pinaCatalogue.finishes, 'Druga boja prema dogovoru'],
      'reference-inside-finish': ['Kao izvana', 'Prema modelu', ...pinaCatalogue.finishes, 'Druga boja prema dogovoru'],
      'reference-handle': reference.recessedGrip ? ['Prema modelu'] : ['Prema modelu', 'Nehrđajući čelik', 'Crna izvedba'],
    };
    for (const [id, values] of Object.entries(choices)) {
      const select = get(id);
      fillOptions(select, values.map((value) => [value, value]), select.value);
    }
    const glass = get('reference-glazing');
    glass.disabled = !reference.glazed;
    get('reference-glazing-label').hidden = glass.disabled;
    if (glass.disabled) glass.selectedIndex = 0;
  }

  function updateReferenceSummary(label, reference) {
    const hasRc2Option = get('reference-profile').value === 'PINA 95';
    const rc2 = get('reference-rc2');
    get('reference-rc2-label').hidden = !hasRc2Option;
    rc2.disabled = !hasRc2Option;
    if (!hasRc2Option) rc2.checked = false;
    const fields = [
      ['Sustav', 'reference-profile'],
      ['Smjer otvaranja', 'direction'],
      ['Vanjska boja', 'reference-finish'],
      ['Unutarnja boja', 'reference-inside-finish'],
      ['Bočni dio', 'reference-side'],
      ['Nadsvjetlo', 'reference-top'],
      ['Rukohvat', 'reference-handle'],
      ['Otključavanje', 'reference-access'],
    ].map(([name, id]) => name + ': ' + get(id).value);
    const glass = get('reference-glazing').value;
    get('summary').textContent = [
      'PINA · ' + label,
      'Širina: ' + (get('width').value ? get('width').value + ' mm' : 'prema izmjeri'),
      'Visina: ' + (get('height').value ? get('height').value + ' mm' : 'prema izmjeri'),
      ...fields,
      'Staklo: ' + (reference.glazed && glass !== 'Prema modelu' ? glass : reference.glazing),
      ...(get('reference-led').checked ? ['LED rasvjeta: provjeriti mogućnosti'] : []),
      ...(rc2.checked ? ['RC2: provjeriti za kompletnu izvedbu'] : []),
    ].join('\n');
  }

  function selectLine(preferredModel = model.value) {
    const available = modelsByLine[line.value];
    fillOptions(model, available, preferredModel);
    get('models').replaceChildren(...available.map(([key, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.model = key;
      const image = new Image();
      image.src = imageFor(key);
      image.alt = '';
      image.loading = 'lazy';
      button.append(image, label);
      button.addEventListener('click', () => {
        model.value = key;
        update();
      });
      return button;
    }));
    update();
  }

  function showReferenceView(inside) {
    const reference = pinaCatalogue.models[model.value];
    referenceInteriorView = Boolean(inside && reference.inside);
    const label = model.selectedOptions[0].textContent;
    get('reference-model-name').textContent = label;
    get('reference-views').hidden = !reference.inside;
    referenceOutside.setAttribute('aria-pressed', String(!referenceInteriorView));
    referenceInside.setAttribute('aria-pressed', String(referenceInteriorView));
    referenceDoor.alt = (referenceInteriorView ? 'Unutarnji referentni' : 'Vanjski kataloški') + ' prikaz modela ' + label;
    get('reference-caption').textContent = (referenceInteriorView ? 'Referentni prikaz iznutra.' : 'Kataloški prikaz izvana.') +
      ' Odabrane opcije navedene su u sažetku.';
    const url = imageFor(model.value, referenceInteriorView);
    if (referenceDoor.src !== url) referenceDoor.src = url;
  }
  referenceOutside.addEventListener('click', () => showReferenceView(false));
  referenceInside.addEventListener('click', () => showReferenceView(true));

  function update() {
    directionButton.dataset.direction = direction.value;
    const directionLabel = 'Smjer otvaranja · ' + direction.value;
    directionButton.setAttribute('aria-label', directionLabel);
    directionButton.title = directionLabel;
    const label = model.selectedOptions[0].textContent;
    const reference = pinaCatalogue.models[model.value];
    configSection.toggleAttribute('data-reference-model', Boolean(reference));
    get('model-reference').hidden = !reference;
    get('door-comparison').hidden = Boolean(reference);
    if (configuredModel !== model.value) {
      const preserveChoices = configuredModel !== undefined;
      configuredModel = model.value;
      referenceInteriorView = false;
      if (reference) setReferenceOptions(reference);
      else setModelOptions(preserveChoices);
    }
    for (const tile of get('models').children) {
      tile.setAttribute('aria-pressed', String(tile.dataset.model === model.value));
    }
    if (reference) {
      showReferenceView(referenceInteriorView);
      updateReferenceSummary(label, reference);
      get('status').textContent = '';
      return;
    }
    const marlex = marlexModels[model.value];
    for (const [side, image] of Object.entries(doorViews)) {
      const inside = side === 'inside';
      const finish = get(inside ? 'inside-finish' : 'finish')?.value || 'Prema modelu';
      const rendered = hasFinishImage(model.value, inside, finish);
      const equipment = equipmentImage(model.value, inside, finish);
      const notes = [];
      if (finish !== 'Prema modelu') {
        notes.push(rendered ? 'Prikazana boja krila: ' + finish + '.'
          : 'Za odabranu boju prikazana je kataloška izvedba vrata.');
      }
      const glass = sampleGroups.glazing[get('glazing').value];
      previewGlass[side] = equipment?.showsGlass ? '' : glass;
      const showsScanner = !inside && get('access').value === 'Čitač otiska prsta';
      const showsHinges = inside && get('hinges').value !== 'Prema modelu';
      const gripField = inside ? 'inside-handle' : 'handle';
      const grip = get(gripField).value;
      const hasGrip = Boolean(grip && grip !== 'Prema modelu');
      const status = get(gripField + '-preview-status');
      const integratedHandle = !inside && model.value === 'ma01' && ['9617', 'Prema modelu'].includes(grip);
      const needsOverlay = hasGrip && !equipment?.showsHandle && !integratedHandle;
      const overlayReady = needsOverlay && (grip === '9617 LUX' || previewHardwareReady());
      previewHandles[side] = integratedHandle ? '9617' : (overlayReady ? handleSamples[grip] || grip : '');
      const schematicHandle = grip === '9617 LUX';
      const message = !hasGrip ? '' : grip + ' · ' + (schematicHandle
        ? 'Shematski prikaz na vratima.'
        : (!needsOverlay || overlayReady ? 'Prikaz na vratima.' : 'Prikazana je kataloška ručka.'));
      if (status && status.textContent !== message) status.textContent = message;
      if (schematicHandle) notes.push(grip + ' · shematski prikaz na vratima.');
      else if (equipment) notes.push('Na vratima: ' + equipment.description + '.');
      else if (needsOverlay && !overlayReady) notes.push('Prikazana je kataloška ručka.');
      if (previewGlass[side]) notes.push('Odabrano staklo prikazano je shematski.');
      if (showsScanner) notes.push('Položaj čitača otiska prsta je informativan.');
      if (showsHinges) notes.push('Odabrane šarke prikazane su shematski.');
      if (get('width').value || get('height').value) {
        notes.push('Proporcije prema ukupnim mjerama prikazane su informativno.');
      }
      if (get('side').selectedIndex || get('top').selectedIndex) {
        notes.push('Bočni dijelovi i nadsvjetlo prikazani su shematski.');
      }
      variantNotes[side] = notes.join(' ');

      const url = equipment?.url || imageFor(model.value, inside, finish);
      image.alt = (inside ? 'Unutarnji' : 'Vanjski') + ' prikaz modela ' + label +
        (rendered ? ', boja krila ' + finish : '') +
        (schematicHandle ? ', ' + grip + ', shematski prikaz' : equipment ? ', ' + equipment.description : '');
      if (image.src !== url) image.src = url;
      else {
        renderAssembly(side, image);
        photoRenderers[side]?.();
      }
    }
    get('scanner-preview-note').hidden = get('access').value !== 'Čitač otiska prsta';
    get('caption').textContent = label;
    get('door-comparison').dataset.activeSide = interiorView ? 'inside' : 'outside';
    get('door-outside').setAttribute('aria-pressed', String(!interiorView));
    get('door-inside').setAttribute('aria-pressed', String(interiorView));
    for (const id of Object.keys(sampleGroups)) {
      for (const button of get(id + '-samples')?.children || []) {
        button.setAttribute('aria-pressed', String(button.value === get(id).value));
      }
    }
    for (const layout of get('layouts').children) {
      const selected = Number(layout.dataset.side) === get('side').selectedIndex &&
        Number(layout.dataset.top) === get('top').selectedIndex;
      layout.setAttribute('aria-pressed', String(selected));
    }
    const lookSummary = get('look-summary');
    if (lookSummary) {
      lookSummary.replaceChildren(...[
        ['Vanjska boja krila', 'finish'],
        ...(renderedInteriorFinishes[model.value] && get('inside-finish') ? [['Unutarnja boja krila', 'inside-finish']] : []),
        ['Staklo', 'glazing'],
        ['Bočni dio', 'side'], ['Nadsvjetlo', 'top'],
      ].flatMap(([name, id]) => {
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        term.textContent = name;
        const selected = get(id).value;
        if (id === 'finish' || id === 'inside-finish') {
          const defaultColor = id === 'finish' ? marlex?.color : marlex?.insideColor;
          const displayedColor = selected === modelFinish ? defaultColor || 'Nije odabrano' : selected;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'look-color-link';
          button.setAttribute('aria-haspopup', 'dialog');
          button.setAttribute('aria-label', name + ': ' + displayedColor);
          button.textContent = displayedColor;
          button.addEventListener('click', () => {
            showColorSide(id === 'inside-finish');
            get('door-comparison').closest('.preview').scrollIntoView({block: 'start', behavior: 'instant'});
            doorColorTrigger.focus({preventScroll: true});
            doorColorPicker.showModal();
          });
          value.append(button);
        } else if (id === 'glazing' && selected === 'Prema modelu') {
          value.textContent = marlex?.hasPanelGlass === false ? 'Bez stakla' : 'Nije odabrano';
        } else {
          value.textContent = selected;
        }
        return [term, value];
      }));
    }
    const lines = [
      line.selectedOptions[0].textContent + ' · ' + label,
      'Širina: ' + (get('width').value ? get('width').value + ' mm' : 'prema izmjeri'),
      'Visina: ' + (get('height').value ? get('height').value + ' mm' : 'prema izmjeri'),
    ];
    lines.push('Sustav: CarbonCore LEVEL');
    lines.push('Smjer otvaranja: ' + get('direction').value, 'Vanjska boja krila: ' + get('finish').value, 'Staklo: ' + get('glazing').value, 'Bočni dio: ' + get('side').value,
      'Nadsvjetlo: ' + get('top').value, 'Rukohvat: ' + get('handle').value,
      'Otključavanje: ' + get('access').value);
    if (renderedInteriorFinishes[model.value] && get('inside-finish')) {
      lines.push('Unutarnja boja krila: ' + get('inside-finish').value);
    }
    if (marlex) lines.push('Unutarnja kvaka: ' + get('inside-handle').value, 'Sustav zaključavanja: ' + get('lock-type').value, 'Panti: ' + get('hinges').value);
    if (get('rc2').checked) lines.push('RC2: provjeriti za kompletnu izvedbu');
    get('summary').textContent = lines.join('\n');
    get('status').textContent = '';
  }

  get('door-outside').addEventListener('click', () => { interiorView = false; update(); });
  get('door-inside').addEventListener('click', () => { interiorView = true; update(); });
  form.addEventListener('input', (event) => {
    if (['finish', 'handle', 'access'].includes(event.target.id)) interiorView = false;
    if (['inside-finish', 'inside-handle', 'hinges'].includes(event.target.id)) interiorView = true;
    if (event.target === line) selectLine();
    else update();
  });
  async function pdfViews() {
    const reference = pinaCatalogue.models[model.value];
    if (reference) {
      const snapshot = {summary: get('summary').textContent, modelKey: model.value};
      const views = await Promise.all((reference.inside ? [false, true] : [false]).map(async (inside) => {
        const image = new Image();
        image.src = imageFor(snapshot.modelKey, inside);
        await image.decode();
        const door = document.createElement('canvas');
        door.width = image.naturalWidth;
        door.height = image.naturalHeight;
        door.getContext('2d').drawImage(image, 0, 0);
        const caption = inside ? 'Referentni prikaz' : 'Kataloški prikaz';
        const note = 'Prikaz je primjer izvedbe. Odabrane opcije navedene su u sažetku.';
        return {label: inside ? 'Iznutra' : 'Izvana', note, door, caption, scene: door};
      }));
      return {...snapshot, views};
    }
    await Promise.all([hardwareReady, scannerReady]);
    await Promise.all(Object.values(doorViews).map((image) => image.decode()));
    const snapshot = {summary: get('summary').textContent, modelKey: model.value};
    const comparison = get('door-comparison');
    const sceneName = comparison.dataset.scene === 'classic' ? 'Topli klasik' : 'Moderna kuća';

    const capture = (image, x, y, width, height) => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 1600 / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      canvas.getContext('2d').drawImage(image, x, y, width, height, 0, 0, canvas.width, canvas.height);
      return canvas;
    };

    const views = await Promise.all(Object.entries(doorViews).map(async ([side, image]) => {
      const assembly = document.createElement('canvas');
      const bounds = renderAssembly(side, image, assembly);
      if (!bounds) throw new Error('Door image unavailable');
      const door = capture(assembly, bounds.x, bounds.y, bounds.width, bounds.height);
      const note = variantNotes[side];
      const label = side === 'inside' ? 'Iznutra' : 'Izvana';
      if (selectedPhotoSources[side] && get('include-' + side).checked) {
        photoRenderers[side]();
        const photo = get(side + '-canvas');
        return {label, note, door, caption: 'Vaša fotografija', scene: capture(photo, 0, 0, photo.width, photo.height)};
      }

      const options = sceneSource(side);
      const {floorDepth, widthShare, topShare, heightShare} = options;
      if (!options.path) throw new Error('Scene image unavailable');
      const scene = document.createElement('canvas');
      scene.width = 1000;
      scene.height = Math.round(scene.width * heightShare);
      await pinaDoorPreview.exampleScene(scene, assetDirectory, options);
      const context = scene.getContext('2d');
      const floor = Math.round(scene.height / (1 + floorDepth));
      const maxWidth = bounds.width + 2 * Math.round(sidePanelWidth * bounds.width / doorSource[2]);
      const maxHeight = bounds.height + Math.round(transomHeight * bounds.height / doorSource[3]);
      const scale = Math.min(scene.width * widthShare / maxWidth, (floor - scene.height * topShare) / maxHeight);
      context.drawImage(assembly, (scene.width - assembly.width * scale) / 2,
        floor - assembly.height * scale, assembly.width * scale, assembly.height * scale);
      return {label, note, door, caption: sceneName, scene};
    }));
    return {...snapshot, views};
  }

  async function prepareConfigurationPdf() {
    const logo = new Image();
    logo.src = new URL('logo.svg', assetDirectory).href;
    const [{summary, modelKey, views}, printableLogo] = await Promise.all([
      pdfViews(),
      logo.decode().then(() => logo, () => null),
    ]);
    const pdf = new File([configurationPdf(summary, views, printableLogo)], 'pina-' + modelKey + '.pdf',
      {type: 'application/pdf'});
    return {summary, pdf};
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (activeStep !== steps.length - 1) {
      goToStep(activeStep + 1);
      return;
    }
    const button = get('step-download');
    if (button.disabled) return;
    button.disabled = true;
    const status = get('status');
    status.textContent = 'Priprema PDF-a…';
    try {
      const {pdf} = await prepareConfigurationPdf();
      downloadFile(pdf, pdf.name, pdf.type);
      status.textContent = 'PDF s konfiguracijom je pripremljen.';
    } catch {
      status.textContent = 'PDF se ne može pripremiti. Pokušajte ponovno.';
    } finally {
      button.disabled = false;
    }
  });
  const sideOptions = ['Bez bočnog dijela', 'Lijevo', 'Desno', 'Obostrano'];
  for (const top of [0, 1]) {
    for (const [side, label] of sideOptions.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.side = side;
      button.dataset.top = top;
      const diagram = document.createElement('span');
      diagram.className = 'door-diagram';
      diagram.setAttribute('aria-hidden', 'true');
      diagram.append(document.createElement('i'));
      button.append(diagram, top ? label + ' + nadsvjetlo' : label);
      button.addEventListener('click', () => {
        get('side').selectedIndex = side;
        get('top').selectedIndex = top;
        update();
      });
      get('layouts').append(button);
    }
  }
  const requestedModel = new URLSearchParams(location.search).get('model');
  for (const [collection, models] of Object.entries(modelsByLine)) {
    if (models.some(([key]) => key === requestedModel)) line.value = collection;
  }
  selectLine(requestedModel);
  const hasRequestedModel = model.value === requestedModel;

  const selectedPhotoSources = {};
  const photoOptions = get('photo-attachment-options');
  function updatePhotoOptions() {
    photoOptions.hidden = !Object.keys(selectedPhotoSources).length;
  }

  function preparePhoto(image) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.78).split(',')[1];
  }

  for (const [side, doorImage] of Object.entries(doorViews)) {
    const input = get(side + '-file');
    const photoOption = get('include-' + side);
    const picker = get(side + '-pick');
    const name = get(side + '-file-name');
    const controls = get(side + '-controls');
    const status = get(side + '-status');
    const canvas = get(side + '-canvas');
    const xSlider = get(side + '-x');
    const ySlider = get(side + '-y');
    const sizeSlider = get(side + '-size');
    const context = canvas.getContext('2d');
    let photo;
    let photoRequest = 0;
    let drag;

    function doorBounds() {
      // The Marlex images share a catalogue margin around the door frame.
      const assembly = get(side + '-assembly');
      const combined = !assembly.hidden;
      const image = combined ? assembly : doorImage;
      const source = combined ? [0, 0, assembly.width, assembly.height] : doorSource;
      const aspect = source[2] / source[3];
      const height = Math.min(canvas.height, canvas.width / aspect) * Number(sizeSlider.value) / 100;
      const width = height * aspect;
      const x = (canvas.width - width) * Number(xSlider.value) / 100;
      const y = (canvas.height - height) * Number(ySlider.value) / 100;
      return {image, source, x, y, width, height};
    }

    function render() {
      if (!photo) return;
      context.drawImage(photo, 0, 0, canvas.width, canvas.height);
      if (!doorImage.complete || !doorImage.naturalWidth) return;
      const {image, source, x, y, width, height} = doorBounds();
      context.drawImage(image, ...source, x, y, width, height);
    }

    picker.addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      const request = ++photoRequest;
      input.value = '';
      status.textContent = '';
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) {
        status.textContent = 'Odaberite JPG, PNG ili WebP sliku do 15 MB.';
        return;
      }
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (request !== photoRequest) return;
        if (image.naturalWidth * image.naturalHeight > 40_000_000) {
          status.textContent = 'Odaberite sliku do 40 megapiksela.';
          return;
        }
        const scale = Math.min(1, 1500 / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        photo = image;
        name.textContent = file.name;
        selectedPhotoSources[side] = image;
        photoOption.closest('label').hidden = false;
        photoOption.checked = false;
        updatePhotoOptions();
        controls.hidden = false;
        render();
      } catch {
        if (request === photoRequest) status.textContent = 'Fotografija se ne može otvoriti.';
      } finally {
        URL.revokeObjectURL(url);
      }
    });

    photoRenderers[side] = render;
    doorImage.addEventListener('load', () => {
      renderAssembly(side, doorImage);
      render();
    });
    for (const slider of [xSlider, ySlider, sizeSlider]) {
      slider.addEventListener('input', render);
    }

    function canvasPoint(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height,
      };
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (!photo || !event.isPrimary || event.button !== 0 || !doorImage.complete || !doorImage.naturalWidth) return;
      const cursor = canvasPoint(event);
      const {x, y, width, height} = doorBounds();
      if (cursor.x < x || cursor.x > x + width || cursor.y < y || cursor.y > y + height) return;
      drag = {id: event.pointerId, x: cursor.x - x, y: cursor.y - y};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId !== drag?.id) return;
      const cursor = canvasPoint(event);
      const {width, height} = doorBounds();
      xSlider.value = 100 * (cursor.x - drag.x) / Math.max(1, canvas.width - width);
      ySlider.value = 100 * (cursor.y - drag.y) / Math.max(1, canvas.height - height);
      render();
    });
    canvas.addEventListener('lostpointercapture', () => { drag = undefined; });

    get(side + '-clear').addEventListener('click', () => {
      ++photoRequest;
      delete selectedPhotoSources[side];
      photoOption.checked = false;
      photoOption.closest('label').hidden = true;
      updatePhotoOptions();
      photo = undefined;
      drag = undefined;
      context.clearRect(0, 0, canvas.width, canvas.height);
      controls.hidden = true;
      status.textContent = 'Fotografija je uklonjena.';
      name.textContent = '';
      picker.focus();
    });
  }

  const steps = [...form.querySelectorAll('[data-step]')];
  const back = get('step-back');
  const next = get('step-next');
  const stepLabel = get('step-label');
  const stepBar = next.parentElement;
  const stepButtons = [...form.querySelectorAll('[data-go-step]')];
  const preview = get('door-comparison').closest('.preview');
  const header = document.querySelector('.site-header');
  let activeStep = -1;
  let scrollFrame = 0;

  function showStep(index) {
    if (activeStep === index) return;
    activeStep = index;
    const finalStep = index === steps.length - 1;
    back.hidden = index === 0;
    next.hidden = finalStep;
    get('attach-config').hidden = !finalStep;
    stepLabel.hidden = finalStep;
    stepLabel.textContent = 'Korak ' + (index + 1) + ' od ' + steps.length;
    for (const [position, button] of stepButtons.entries()) {
      if (position === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }
  }

  function visibleFormTop() {
    const headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
    const previewBox = preview.getBoundingClientRect();
    const formBox = form.getBoundingClientRect();
    const previewStyle = getComputedStyle(preview);
    if (previewStyle.position === 'sticky' &&
        previewBox.left < formBox.right && previewBox.right > formBox.left) {
      return Math.max(headerBottom, Number.parseFloat(previewStyle.top) + previewBox.height);
    }
    return headerBottom;
  }

  const photoEditorToggles = [...preview.querySelectorAll('.photo-editor-toggle')];
  function showPhotoEditor(activeToggle) {
    for (const toggle of photoEditorToggles) {
      const open = toggle === activeToggle;
      toggle.setAttribute('aria-expanded', String(open));
      get(toggle.getAttribute('aria-controls')).hidden = !open;
    }
    if (!activeToggle) return;
    const editor = get(activeToggle.getAttribute('aria-controls'));
    const top = editor.getBoundingClientRect().top - visibleFormTop() - 12;
    if (top < 0 || top > 32) window.scrollBy({top, behavior: 'instant'});
    editor.querySelector('button').focus({preventScroll: true});
  }
  for (const toggle of photoEditorToggles) {
    toggle.addEventListener('click', () => {
      showPhotoEditor(toggle.getAttribute('aria-expanded') === 'true' ? null : toggle);
    });
  }

  function trackStep() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const top = visibleFormTop();
      const bar = stepBar.getBoundingClientRect();
      const bottom = bar.height ? bar.top : window.innerHeight;
      const usableHeight = Math.max(0, bottom - top);
      const marker = top + Math.min(96, usableHeight / 3);
      let index = 0;
      for (let position = 1; position < steps.length; position++) {
        if (steps[position].getBoundingClientRect().top > marker) break;
        index = position;
      }
      showStep(index);
    });
  }

  function scrollToStep(index) {
    const step = steps[index];
    const distance = step.getBoundingClientRect().top - visibleFormTop() - 12;
    window.scrollBy({top: distance, behavior: 'instant'});
    step.querySelector('legend').focus({preventScroll: true});
    showStep(index);
    trackStep();
  }

  function goToStep(target) {
    if (target < 0 || target >= steps.length) return;
    for (let index = 0; index < target; index++) {
      const invalid = steps[index].querySelector(':invalid');
      if (invalid) {
        scrollToStep(index);
        invalid.reportValidity();
        return;
      }
    }
    scrollToStep(target);
  }

  function activateSelectedStep(event) {
    const index = steps.indexOf(event.target.closest('[data-step]'));
    if (index >= 0) showStep(index);
  }

  back.addEventListener('click', () => goToStep(activeStep - 1));
  next.addEventListener('click', () => goToStep(activeStep + 1));
  for (const [index, button] of stepButtons.entries()) {
    button.addEventListener('click', () => goToStep(index));
  }
  form.addEventListener('focusin', activateSelectedStep);
  form.addEventListener('click', activateSelectedStep, true);
  window.addEventListener('scroll', trackStep, {passive: true});
  window.addEventListener('resize', trackStep);
  window.addEventListener('pageshow', trackStep);
  const stepObserver = new ResizeObserver(trackStep);
  stepObserver.observe(form);
  stepObserver.observe(preview);

  get('config-test-notice').hidden = !testSubmission;
  document.body.classList.add('config-in-view');
  showStep(0);
  const linkedPhotoEditor = !pinaCatalogue.models[model.value] && photoEditorToggles.find((toggle) =>
    location.hash === '#' + toggle.getAttribute('aria-controls'));
  if (linkedPhotoEditor) {
    interiorView = location.hash === '#interijer';
    update();
    requestAnimationFrame(() => showPhotoEditor(linkedPhotoEditor));
  } else if (hasRequestedModel) {
    requestAnimationFrame(() => {
      if (window.scrollY === 0) scrollToStep(1);
    });
  }
  trackStep();

  const inquiryButtons = [...form.querySelectorAll('.inquiry-button')];
  function setInquiryBusy(busy) {
    for (const button of inquiryButtons) {
      button.disabled = busy;
      button.textContent = busy ? 'Priprema upita…' : 'Pošaljite upit';
    }
  }

  async function prepareInquiry(event) {
    if (event.currentTarget.disabled || !form.reportValidity()) return;
    setInquiryBusy(true);
    const status = get('status');
    status.textContent = 'Priprema konfiguracije i priloga…';
    try {
      const included = pinaCatalogue.models[model.value] ? [] :
        Object.keys(selectedPhotoSources).filter((side) => get('include-' + side).checked);
      const photos = Object.fromEntries(included.map((side) => [side, preparePhoto(selectedPhotoSources[side])]));
      const {summary, pdf} = await prepareConfigurationPdf();
      const token = crypto.randomUUID();
      try {
        sessionStorage.setItem(inquiryDraftKey, JSON.stringify({
          token, summary, photos, pdf: {name: pdf.name, data: await encodeAttachment(pdf)},
        }));
      } catch {
        if (testSubmission) throw new Error('Draft storage unavailable');
        const attachments = Object.entries(photos).map(([side, data]) => jpegAttachment(data, photoNames[side]));
        await downloadEmail('PINA – upit za konfigurirana vrata', 'Konfiguracija:\n' + summary, [pdf, ...attachments]);
        status.textContent = 'Preuzeta je e-pošta s PDF-om. Dodajte svoje podatke prije slanja.';
        return;
      }

      const target = new URL('kontakt/', siteRoot);
      if (testSubmission) target.searchParams.set('test-upita', '1');
      preserveMobile(target);
      target.hash = new URLSearchParams({upit: token}).toString();
      location.assign(target);
    } catch {
      status.textContent = 'Upit s PDF-om nije pripremljen. Pokušajte ponovno.';
    } finally {
      setInquiryBusy(false);
    }
  }

  for (const button of inquiryButtons) button.addEventListener('click', prepareInquiry);
}

if (get('contact-form')) {
  const contactForm = get('contact-form');
  const attachment = get('attached-config');
  const contactConfig = get('contact-config');
  const contactStatus = get('contact-status');

  const photoReview = get('contact-photos');
  const submitButton = get('contact-send');
  const downloadButton = get('contact-download');
  const fragment = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  const catalogInquiry = query.get('upit') === 'po-zelji'
    ? 'Poštovani, molim ponudu za vrata po želji.\n\nOkvirne dimenzije i željena izvedba: '
    : '';
  const testReceipt = get('test-receipt');
  const testTitle = get('test-receipt-title');
  const receiptFiles = get('test-receipt-files');
  const receiptUrls = [];
  const pdfInput = get('contact-pdfs');
  const verification = get('contact-verification');
  const endpoint = contactForm.dataset.endpoint;
  const siteKey = contactForm.dataset.turnstileSiteKey;
  const direct = !testSubmission && Boolean(endpoint && siteKey);
  let sending = false;
  let widget;
  let submissionId;
  if (direct) {
    verification.hidden = false;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.addEventListener('load', () => {
      widget = window.turnstile.render(verification, {sitekey: siteKey, action: 'pina_inquiry'});
    });
    script.addEventListener('error', () => {
      contactStatus.textContent = 'Sigurnosna provjera nije učitana. Pokušajte ponovno ili nam pišite e-poštom.';
    });
    document.head.append(script);
  }
  get('contact-test-notice').hidden = !testSubmission;

  function clearTestReceipt() {
    testReceipt.hidden = true;
    receiptFiles.replaceChildren();
    for (const url of receiptUrls.splice(0)) URL.revokeObjectURL(url);
  }

  function showTestReceipt(body, attachments, pdfFiles) {
    clearTestReceipt();
    get('test-receipt-details').textContent = body;
    get('test-receipt-empty').hidden = Object.keys(attachments).length > 0 || pdfFiles.length > 0;
    for (const [side, data] of Object.entries(attachments)) {
      const file = jpegAttachment(data, photoNames[side]);
      const url = URL.createObjectURL(file);
      receiptUrls.push(url);
      const item = document.createElement('li');
      const img = new Image();
      img.src = url;
      img.alt = side === 'outside' ? 'Fotografija fasade' : 'Fotografija interijera';
      item.append(img, photoNames[side]);
      receiptFiles.append(item);
    }
    for (const file of pdfFiles) {
      const item = document.createElement('li');
      item.textContent = file.name;
      receiptFiles.append(item);
    }
    testReceipt.hidden = false;
    testTitle.focus();
  }
  let photos = {};
  let configurationPdfFile;
  let doorPicture = false;
  let savedConfig = fragment.get('konfiguracija');
  const draftToken = fragment.get('upit');
  const photoToken = fragment.get('fotografije');
  function readDraftPhotos(storedPhotos) {
    return Object.fromEntries(Object.keys(photoNames).flatMap((side) => {
      const image = storedPhotos?.[side];
      return typeof image === 'string' && image.length <= 1_500_000 && /^[A-Za-z0-9+/=]+$/.test(image)
        ? [[side, image]] : [];
    }));
  }
  try {
    if (draftToken) {
      const draft = JSON.parse(sessionStorage.getItem(inquiryDraftKey));
      if (draft?.token === draftToken) {
        savedConfig = typeof draft.summary === 'string' ? draft.summary : '';
        photos = readDraftPhotos(draft.photos);
        doorPicture = draft.picture === true;
        const pdf = draft.pdf;
        if (/^pina-ma\d{2}\.pdf$/.test(pdf?.name) &&
            typeof pdf.data === 'string' && pdf.data.startsWith('JVBERi0')) {
          configurationPdfFile = decodeAttachment(pdf.data, pdf.name, 'application/pdf');
        }
      }
    } else {
      if (!catalogInquiry) savedConfig ||= sessionStorage.getItem(attachmentKey);
      if (photoToken) {
        const draft = JSON.parse(sessionStorage.getItem(photoAttachmentKey));
        if (draft?.token === photoToken) photos = readDraftPhotos(draft.photos);
      }
    }
  } catch {
    // The form can still accept manually selected attachments.
  }
  if (draftToken && !configurationPdfFile && !doorPicture) {
    contactStatus.textContent = 'PDF konfiguracije nije dostupan. Možete ga dodati ručno.';
  } else if (photoToken && !Object.keys(photos).length) {
    contactStatus.textContent = 'Fotografije nisu dostupne u ovoj kartici.';
  }

  function selectedContactPdfs() {
    return [...(configurationPdfFile ? [configurationPdfFile] : []), ...pdfInput.files];
  }

  function chosenPhotos() {
    return Object.fromEntries(Object.entries(photos).filter(([side]) => get('send-' + side).checked));
  }

  function updateContactActions() {
    if (testSubmission) {
      submitButton.textContent = 'Pošalji probni upit';
      downloadButton.hidden = true;
      get('email-app-hint').hidden = true;
      get('email-file-hint').hidden = true;
      return;
    }
    const hasFiles = Boolean(Object.keys(chosenPhotos()).length || selectedContactPdfs().length);
    submitButton.textContent = direct ? 'Pošalji upit'
      : hasFiles ? 'Preuzmi e-poštu s prilozima ↓' : 'Otvori e-poštu ↗';
    downloadButton.hidden = direct || hasFiles;
    get('email-app-hint').hidden = direct || hasFiles;
    get('email-file-hint').hidden = direct || !hasFiles;
  }

  if (doorPicture) {
    // The 3D configurator sends one rendered picture instead of house photographs.
    photoNames.outside = 'pina-vrata.jpg';
    get('send-outside').closest('label').lastChild.textContent = ' Slika odabranih vrata';
    get('save-outside').textContent = 'Preuzmi sliku vrata ↓';
    photoReview.querySelector('legend').textContent = 'Slika uz upit';
  }
  for (const side of Object.keys(photos)) {
    const input = get('send-' + side);
    input.closest('label').hidden = false;
    // Attachments turn the email draft into a file, so the picture is optional until direct sending is active.
    input.checked = !doorPicture || direct;
    input.addEventListener('change', updateContactActions);
    const downloadPhoto = get('save-' + side);
    downloadPhoto.hidden = false;
    downloadPhoto.addEventListener('click', () => {
      const bytes = Uint8Array.from(atob(photos[side]), (character) => character.charCodeAt(0));
      downloadFile(bytes, photoNames[side], 'image/jpeg');
    });
  }
  photoReview.hidden = !Object.keys(photos).length;

  if (savedConfig && savedConfig.length <= 2000) {
    contactConfig.textContent = savedConfig;
    attachment.hidden = false;
    if ((draftToken || fragment.get('konfiguracija')) && !get('contact-message').value) {
      get('contact-message').value = 'Poštovani, molim ponudu za konfigurirana vrata.';
    }
  }
  const contactMessage = get('contact-message');
  if (catalogInquiry && !draftToken && !photoToken && !savedConfig && !contactMessage.value) {
    contactMessage.value = catalogInquiry;
  }

  get('remove-config').addEventListener('click', () => {
    try {
      if (photoToken) sessionStorage.removeItem(photoAttachmentKey);
      if (draftToken && JSON.parse(sessionStorage.getItem(inquiryDraftKey))?.token === draftToken) {
        sessionStorage.removeItem(inquiryDraftKey);
      }
      sessionStorage.removeItem(attachmentKey);
    } catch {
      // The configuration remains removable from the current page.
    }
    submissionId = undefined;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    attachment.hidden = true;
    contactConfig.textContent = '';
    photos = {};
    configurationPdfFile = undefined;
    if (testSubmission) clearTestReceipt();
    photoReview.hidden = true;
    updatePdfSelection();
    get('contact-message').focus();
  });
  function updatePdfSelection() {
    const filenames = selectedContactPdfs().map((file) => file.name);
    get('pdf-selection').textContent = filenames.length
      ? filenames.join(', ')
      : 'Nije odabrana nijedna datoteka.';
    updateContactActions();
  }

  updatePdfSelection();
  get('pdf-pick').addEventListener('click', () => pdfInput.click());
  pdfInput.addEventListener('change', updatePdfSelection);
  contactForm.addEventListener('input', () => {
    submissionId = undefined;
    contactStatus.textContent = '';
    if (testSubmission && !testReceipt.hidden) clearTestReceipt();
  });
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    const name = get('contact-name').value.trim();
    const email = get('contact-email').value.trim();
    const message = get('contact-message').value.trim();
    if (!name || !message) {
      contactStatus.textContent = 'Unesite ime i poruku.';
      return;
    }
    const configuration = attachment.hidden ? '' : contactConfig.textContent;
    const lines = ['PINA Aluplan Vrata', '', 'Ime: ' + name, 'E-pošta: ' + email, '', message];
    if (configuration) lines.push('', 'Konfiguracija:', configuration);
    const body = lines.join('\n');
    const attachments = chosenPhotos();
    const pdfFiles = selectedContactPdfs();
    const maxFileBytes = 2 * 1024 * 1024;
    if (pdfFiles.length > 3 || pdfFiles.some((file) => !file.size || file.size > maxFileBytes)) {
      contactStatus.textContent = 'Odaberite do tri PDF-a, do 2 MB po datoteci.';
      return;
    }
    const photos = Object.entries(attachments).map(([side, data]) => jpegAttachment(data, photoNames[side]));
    const totalBytes = [...photos, ...pdfFiles].reduce((total, file) => total + file.size, 0);
    if (totalBytes > 4 * 1024 * 1024) {
      contactStatus.textContent = 'Svi prilozi zajedno mogu zauzimati najviše 4 MB.';
      return;
    }
    sending = true;
    const fields = [...contactForm.elements].filter((field) => !field.disabled);
    fields.forEach((field) => { field.disabled = true; });
    try {
      const files = [...photos];
      for (const file of pdfFiles) {
        if (!/\.pdf$/i.test(file.name) || await file.slice(0, 5).text() !== '%PDF-') {
          contactStatus.textContent = 'Odaberite valjanu PDF datoteku.';
          return;
        }
        files.push(new File([file], file.name, {type: 'application/pdf'}));
      }
      if (testSubmission) {
        if (!configuration) {
          contactStatus.textContent = 'Vratite se u konfigurator i odaberite vrata za probni upit.';
          return;
        }
        showTestReceipt(body, attachments, pdfFiles);
        contactStatus.textContent = '';
        return;
      }
      if (direct) {
        const token = widget == null ? '' : window.turnstile.getResponse(widget);
        if (!token) {
          contactStatus.textContent = 'Dovršite sigurnosnu provjeru pa pokušajte ponovno.';
          return;
        }
        const data = new FormData();
        submissionId ||= crypto.randomUUID();
        for (const [key, value] of Object.entries({
          name, email, message, konfiguracija: configuration, submission_id: submissionId,
          'cf-turnstile-response': token,
        })) data.set(key, value);
        for (const file of files) data.append('attachments', file);
        contactStatus.textContent = 'Slanje upita…';
        try {
          const response = await fetch(endpoint, {method: 'POST', body: data, signal: AbortSignal.timeout(25000)});
          if (!response.ok || (await response.json()).ok !== true) {
            contactStatus.textContent = response.status === 429
              ? 'Previše pokušaja. Pričekajte minutu pa pokušajte ponovno.'
              : 'Slanje nije potvrđeno. Podaci su sačuvani u obrascu. Pokušajte ponovno.';
            return;
          }
          contactForm.reset();
          updatePdfSelection();
          if (configuration) {
            const removeConfig = get('remove-config');
            removeConfig.disabled = false;
            removeConfig.click();
          }
          submissionId = undefined;
          contactStatus.textContent = 'Hvala! Vaš je upit poslan.';
        } finally {
          window.turnstile.reset(widget);
        }
        return;
      }
      if (event.submitter === downloadButton) {
        downloadText(body + '\n', 'pina-upit.txt');
        contactStatus.textContent = 'Upit je pripremljen za preuzimanje.';
        return;
      }
      const subject = configuration ? 'PINA – upit za konfigurirana vrata' : 'PINA – upit';
      if (files.length) {
        await downloadEmail(subject, body, files);
        contactStatus.textContent = 'Datoteka s prilozima je pripremljena. Otvorite je u programu za e-poštu i pošaljite upit.';
        return;
      }
      const emailDraft = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      if (emailDraft.length > 7000) {
        contactStatus.textContent = 'Poruka je duga. Preuzmite upit i priložite ga e-pošti.';
        return;
      }
      contactStatus.textContent = 'Ako se e-pošta ne otvori, možete preuzeti upit.';
      window.location.href = emailDraft;
    } catch {
      contactStatus.textContent = direct
        ? 'Slanje nije potvrđeno. Podaci su sačuvani u obrascu. Pokušajte ponovno.'
        : 'Datoteka upita nije pripremljena. Pokušajte ponovno.';
    } finally {
      fields.forEach((field) => { field.disabled = false; });
      sending = false;
    }
  });
}
