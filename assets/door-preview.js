const pinaDoorPreview = (() => {
  // Apertures in the normalized catalogue render. Preserve the edge and gasket.
  const panes = {
    ma05: {outside: [[468, 410, 166, 952]], inside: [[470, 410, 161, 952]]},
    ma06: {outside: [[589, 411, 164, 951]], inside: [[348, 409, 161, 951]]},
    ma07: {},
    ma08: {outside: [[394, 370, 56, 1032]], inside: [[649, 370, 56, 1032]]},
    ma09: {outside: [[521, 375, 57, 1026]], inside: [[521, 375, 57, 1026]]},
    ma10: {outside: [[497, 326, 104, 1065]], inside: [[475, 304, 102, 1065]]},
    ma11: {
      outside: [[356, 419, 204, 207], [356, 785, 204, 208], [356, 1152, 204, 206]],
      inside: [[539, 419, 204, 207], [539, 785, 204, 208], [539, 1152, 204, 206]],
    },
    ma13: {outside: [[378, 399, 343, 978]], inside: [[378, 399, 343, 978]]},
  };

  function glass(context, option, x, y, width, height) {
    const tint = context.createLinearGradient(x, y, x + width, y + height);
    const colors = {
      prozirno: ['#9caec19c', '#ecf7fb66', '#7795adad'],
      satensko: ['#eef4f7ed', '#c4d2dbe8', '#edf2f5ee'],
      pjeskareno: ['#b2c2cefa', '#d2dde4f7', '#a8bbc8f9'],
      motiv: ['#c5d3ddef', '#e7edf1f0', '#b8cbd7f2'],
    };
    colors[option].forEach((color, i) => tint.addColorStop(i / 2, color));
    context.fillStyle = tint;
    context.fillRect(x, y, width, height);
    if (option === 'motiv') {
      context.fillStyle = '#7194a27d';
      for (const fraction of [.24, .5, .76]) {
        context.fillRect(x, y + height * fraction, width, Math.min(7, height * .028));
      }
    }
  }

  // The inside and outside aperture have slightly different contours in the source renders.
  const ma07Glass = {
    outside: {left: [349, 469, 469, 349], right: [511, 621, 621, 511]},
    inside: {left: [587, 477, 477, 587], right: [750, 628, 628, 750]},
  };

  function drawLeafGlass(context, model, side, option) {
    if (!option || !panes[model]) return;
    if (model === 'ma07') {
      const {left, right} = ma07Glass[side];
      const top = 357;
      const bottom = 1415;
      const firstThird = top + (bottom - top) / 3;
      const secondThird = bottom - (bottom - top) / 3;
      context.save();
      const aperture = new Path2D();
      aperture.moveTo(left[0], top);
      aperture.lineTo(right[0], top);
      aperture.bezierCurveTo(right[1], firstThird, right[2], secondThird, right[3], bottom);
      aperture.lineTo(left[3], bottom);
      aperture.bezierCurveTo(left[2], secondThird, left[1], firstThird, left[0], top);
      aperture.closePath();
      context.clip(aperture);
      const paneX = Math.min(...left);
      glass(context, option, paneX, top, Math.max(...right) - paneX, bottom - top);
      context.restore();
      context.save();
      context.strokeStyle = '#6f7a814d';
      context.lineWidth = 3;
      context.stroke(aperture);
      context.restore();
      return;
    }
    for (const bounds of panes[model][side]) glass(context, option, ...bounds);
  }

  // The door-color and fitting renders place the original hinges at slightly different heights.
  const hingeZones = [
    {mount: 212, start: 178, end: 294},
    {mount: 812, start: 750, end: 898},
    {mount: 1412, start: 1348, end: 1500},
  ];
  const hingeStripX = 162;
  const hingeStripWidth = 75;
  const cleanHingeStrips = new WeakMap();

  function hingeStrips(source) {
    const cached = cleanHingeStrips.get(source);
    if (cached?.url === source.currentSrc) return cached.strips;
    const edgeDepth = 8;
    const bytesPerRow = hingeStripWidth * 4;
    const strips = hingeZones.map(({start, end}) => {
      const strip = document.createElement('canvas');
      strip.width = hingeStripWidth;
      strip.height = end - start;
      const context = strip.getContext('2d', {willReadFrequently: true});
      context.drawImage(source, hingeStripX, start - edgeDepth, strip.width, edgeDepth,
        0, 0, strip.width, edgeDepth);
      context.drawImage(source, hingeStripX, end, strip.width, edgeDepth,
        0, edgeDepth, strip.width, edgeDepth);
      const samples = context.getImageData(0, 0, strip.width, 2 * edgeDepth).data;
      const fill = context.createImageData(strip.width, strip.height);
      for (let row = 0; row < strip.height; row += 1) {
        const mix = row / (strip.height - 1);
        const upper = (edgeDepth - 1 - row % edgeDepth) * bytesPerRow;
        const lower = (edgeDepth + (strip.height - 1 - row) % edgeDepth) * bytesPerRow;
        for (let i = 0; i < bytesPerRow; i += 1) {
          fill.data[row * bytesPerRow + i] = samples[upper + i] * (1 - mix) + samples[lower + i] * mix;
        }
      }
      context.putImageData(fill, 0, 0);
      return strip;
    });
    cleanHingeStrips.set(source, {url: source.currentSrc, strips});
    return strips;
  }

  function drawHinges(context, source, option) {
    if (option === 'Prema modelu' || !option) return;
    const strips = hingeStrips(source);
    for (const [i, {mount: y, start}] of hingeZones.entries()) {
      // Continue the finish from above and below each original hinge.
      context.drawImage(strips[i], hingeStripX, start);
      if (option === 'Skriveni panti') continue;
      const roll = option === 'Roll panti';
      const x = roll ? 190 : 185;
      const width = roll ? 15 : 36;
      const height = roll ? 79 : 27;
      const top = y + (roll ? -4 : 7);
      const finish = context.createLinearGradient(x, 0, x + width, 0);
      finish.addColorStop(0, '#55595e');
      finish.addColorStop(.38, '#c4c6c3');
      finish.addColorStop(1, '#75797a');
      context.beginPath();
      context.roundRect(x, top, width, height, roll ? 6 : 2);
      context.fillStyle = finish;
      context.fill();
      context.fillStyle = '#42474a';
      context.fillRect(x, top + height * .53, width, 1.5);
      if (!roll) {
        context.fillStyle = finish;
        context.fillRect(x + 4, top + height, 13, 17);
      }
    }
  }

  const maskRows = {'modern-outside': 0, 'modern-inside': 1, 'classic-outside': 2, 'classic-inside': 3};
  const wallColors = {
    white: [242, 242, 236], sand: [218, 183, 142], sage: [157, 181, 154],
    blue: [135, 170, 192], charcoal: [76, 82, 91],
  };
  const walls = new Map();

  function loadImage(url) {
    const image = new Image();
    image.src = url;
    return image.decode().then(() => image);
  }

  function tintPlasterPixel(pixels, offset, target, strength, referenceLight) {
    // Keep the original shadows without mixing the plaster's hue into the selected color.
    const light = pixels[offset] * .26 + pixels[offset + 1] * .55 + pixels[offset + 2] * .19;
    const shade = (light - referenceLight) * .58;
    for (let channel = 0; channel < 3; channel += 1) {
      const original = pixels[offset + channel];
      const tint = Math.max(0, Math.min(255, target[channel] + shade));
      pixels[offset + channel] = original + (tint - original) * strength;
    }
  }

  function refineModernInteriorMask(context) {
    // Both interior photos share the same furniture positions in 1200 × 600 coordinates.
    context.save();
    context.scale(context.canvas.width / 1200, context.canvas.height / 600);
    context.fillStyle = '#fff';
    context.fillRect(0, 284, 250, 261.8);
    context.fillRect(250, 544, 950, 1.8);
    context.beginPath();
    context.rect(0, 284, 250, 262);
    context.clip();
    context.fillStyle = '#000';

    // Follow the vase, the two books and the table, including the shadowed leg.
    context.fill(new Path2D('M0 283H31 C37 284 37 288 33 292 C30 296 34 299 43 303 C64 313 59 348 49 367 Q45 381 38 390H0Z'));
    context.fill(new Path2D('M50 390V374 L60 373V359 L129 358 L142.5 355.5 L143 358 L140.5 360 V370 L151.6 370.6 L150.3 374 V385.5 L147 390Z'));
    context.fill(new Path2D('M0 388 L151 386.2 L227.5 385.8 Q229 386 228.5 390 L228.1 401 Q222 408 212 411 L200 412 V546 H152.4 V411.5 H0Z'));

    // The opening in the woven handle also shows painted wall.
    context.fill(new Path2D('M92.5 455 C96 444 101 435 111 434 C122 433 126 444 122 457 L119.3 465 L111.5 461 L114 455 C117 445 117.2 440 111.5 440.8 C104.2 442 101.5 451 99.3 456Z'));
    context.fill(new Path2D('M0 455 L24 454.8 Q40 451 53 451 L86 450.8 Q100 450 104.5 456 L113 459.5 L120 459 Q123 478 123 497 Q125 520 121.5 533 Q120 541 113.8 546H0Z'));
    context.restore();
  }

  async function scene(canvas, assetDirectory, source, name, color) {
    if (!walls.has(source)) {
      const loaded = loadImage(new URL(source, assetDirectory));
      walls.set(source, loaded);
      loaded.catch(() => walls.delete(source));
    }
    const original = await walls.get(source);
    const context = canvas.getContext('2d', {willReadFrequently: Boolean(color)});
    context.drawImage(original, 0, 0, canvas.width, canvas.height);
    if (!wallColors[color]) return;
    const maskPath = 'scenes/wall-masks.webp?v=classic-edges';
    if (!walls.has(maskPath)) {
      const loaded = loadImage(new URL(maskPath, assetDirectory));
      walls.set(maskPath, loaded);
      loaded.catch(() => walls.delete(maskPath));
    }
    const atlas = await walls.get(maskPath);
    const mask = document.createElement('canvas');
    mask.width = canvas.width;
    mask.height = canvas.height;
    const maskContext = mask.getContext('2d', {willReadFrequently: true});
    const maskHeight = atlas.naturalHeight / Object.keys(maskRows).length;
    maskContext.drawImage(atlas, 0, maskRows[name] * maskHeight, atlas.naturalWidth, maskHeight,
      0, 0, mask.width, mask.height);
    if (name === 'modern-inside') refineModernInteriorMask(maskContext);
    const coverage = maskContext.getImageData(0, 0, mask.width, mask.height).data;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const target = wallColors[color];
    for (let i = 0; i < pixels.data.length; i += 4) {
      const strength = coverage[i] / 255;
      if (strength) tintPlasterPixel(pixels.data, i, target, strength, 183);
    }
    context.putImageData(pixels, 0, 0);
  }

  // Coordinates use the original 400 × 200 photo proportions.
  // The frame and sill are relative to the extracted window, including any mirrored jamb.
  const sceneWindows = {
    'classic-outside': {
      source: [342, 11.5, 58, 112], repair: [329, 0, 71, 140], missing: 'right',
      frame: [3.7, 3.4, 55.6, 100.6], sill: [0, 104, 63, 7.4],
      leftCrop: 23,
    },
    'classic-inside': {
      source: [0, 11.5, 58, 111.5], repair: [0, 0, 70, 140], missing: 'left',
      frame: [2.8, 1.9, 57.4, 104.8],
    },
    'modern-outside': {
      source: [16, 0, 47, 150.5], repair: [11, 0, 64, 158],
      frame: [4.5, 3.6, 41.1, 145.4],
    },
    'modern-inside': {
      source: [339, 3.9, 48, 148.5], repair: [331, 0, 65, 160],
      frame: [.9, 2.4, 42.8, 144.1],
      // The exterior window reveal is visible to the right of the garden in both panes.
      exteriorReveal: [[373.3, 11.5, 4.2, 35.8], [373.3, 51, 4.2, 93.6]],
    },
  };

  function tintWindowReveal(canvas, sections, color) {
    const target = wallColors[color];
    if (!sections || !target) return;
    const context = canvas.getContext('2d');
    const scale = canvas.width / 400;
    for (const section of sections) {
      const [x, y, width, height] = section.map((value) => Math.round(value * scale));
      const pixels = context.getImageData(x, y, width, height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        tintPlasterPixel(pixels.data, i, target, 1, 229);
      }
      context.putImageData(pixels, x, y);
    }
  }

  const exteriorGlazing = {
    'classic-outside': {
      panes: [[351.1, 24.9, 38.6, 80.4]],
      defaultInterior: [209, 190, 167],
    },
    'modern-outside': {
      panes: [[22.8, 8.7, 36.5, 37.2], [22.8, 48.5, 36.5, 95.8]],
      defaultInterior: [200, 183, 164],
      mirrorLeftJamb: true,
    },
  };

  function shadeExteriorGlazing(context, {panes, defaultInterior}, sx, sy, scale, interiorColor) {
    const wall = wallColors[interiorColor] ?? defaultInterior;
    const [firstX, firstY, firstWidth] = panes[0];
    const [, lastY, , lastHeight] = panes[panes.length - 1];
    const left = (firstX - sx) * scale;
    const top = (firstY - sy) * scale;
    const right = left + firstWidth * scale;
    const bottom = (lastY + lastHeight - sy) * scale;

    // Let the plaster color show through with reduced light and a faint sky reflection.
    const sky = [195, 207, 220];
    const shade = context.createLinearGradient(left, top, right, bottom);
    for (const [stop, light, reflection] of [[0, .92, .08], [.44, .87, .04], [1, .82, .02]]) {
      const channels = wall.map((channel, index) =>
        Math.round(channel * light * (1 - reflection) + sky[index] * reflection));
      shade.addColorStop(stop, `rgb(${channels.join(', ')})`);
    }

    const sheen = context.createLinearGradient(left, top, right, top + .38 * (bottom - top));
    sheen.addColorStop(0, '#fff0');
    sheen.addColorStop(.26, '#fff0');
    sheen.addColorStop(.41, '#ffffff15');
    sheen.addColorStop(.62, '#fff0');
    sheen.addColorStop(1, '#fff0');

    for (const [paneX, paneY, paneWidth, paneHeight] of panes) {
      const x = (paneX - sx) * scale;
      const y = (paneY - sy) * scale;
      const width = paneWidth * scale;
      const height = paneHeight * scale;
      context.fillStyle = shade;
      context.fillRect(x, y, width, height);
      context.fillStyle = sheen;
      context.fillRect(x, y, width, height);
    }
  }

  function placeExampleWindow(scene, name, interiorColor) {
    const {source, repair, missing, frame, sill} = sceneWindows[name];
    const scale = scene.width / 400;
    const context = scene.getContext('2d');
    const [sx, sy, sw, sh] = source;
    const [rx, ry, rw, rh] = repair;
    const classic = name.startsWith('classic');
    const left = name === 'classic-inside' || name === 'modern-outside';
    const width = classic ? 47 : 36;
    const height = classic ? 86 : 115;
    const center = left ? 45 : 355;
    const top = 33;

    // Save the glazing before the original opening is covered with neighboring plaster.
    const window = document.createElement('canvas');
    const edge = missing ? 5 : 0;
    window.width = Math.round((sw + edge) * scale);
    window.height = Math.round(sh * scale);
    const glazing = window.getContext('2d');
    const imageOffset = missing === 'left' ? edge * scale : 0;
    glazing.drawImage(scene, sx * scale, sy * scale, sw * scale, sh * scale,
      imageOffset, 0, sw * scale, window.height);
    const exterior = exteriorGlazing[name];
    if (exterior?.mirrorLeftJamb) {
      // The plant overlaps the left jamb in the photo. Reuse the clean right jamb.
      const [paneX, , paneWidth] = exterior.panes[0];
      const rightJamb = paneX + paneWidth;
      const leftJambWidth = (paneX - sx) * scale;
      glazing.save();
      glazing.translate(leftJambWidth, 0);
      glazing.scale(-1, 1);
      glazing.drawImage(scene, rightJamb * scale, sy * scale,
        (sx + sw - rightJamb) * scale, sh * scale, 0, 0, leftJambWidth, window.height);
      const [, lowerPaneY, , lowerPaneHeight] = exterior.panes[1];
      const sillY = lowerPaneY + lowerPaneHeight;
      const sillHeight = (sy + sh - sillY) * scale;
      const corner = 4 * scale;
      glazing.drawImage(scene, rightJamb * scale - corner, sillY * scale, corner, sillHeight,
        -corner, (sillY - sy) * scale, corner, sillHeight);
      glazing.restore();
    }
    if (exterior) shadeExteriorGlazing(glazing, exterior, sx, sy, scale, interiorColor);
    if (missing) {
      // The classic frames reach the edge of the source photo. Mirror the intact jamb.
      glazing.save();
      glazing.translate(missing === 'left' ? edge * scale : window.width, 0);
      glazing.scale(-1, 1);
      const jamb = missing === 'left' ? sx + sw - edge : sx;
      glazing.drawImage(scene, jamb * scale, sy * scale, edge * scale, sh * scale,
        0, 0, edge * scale, window.height);
      glazing.restore();
    }

    // Keep the frame and sill. The new opening meets the recolored plaster directly.
    glazing.globalCompositeOperation = 'destination-in';
    glazing.fillStyle = '#000';
    glazing.beginPath();
    glazing.rect(...frame.map((value) => value * scale));
    if (sill) glazing.rect(...sill.map((value) => value * scale));
    glazing.fill();

    const plaster = document.createElement('canvas');
    plaster.width = Math.round(rw * scale);
    plaster.height = Math.round(rh * scale);
    const wall = plaster.getContext('2d');
    // Reflect the plaster right next to the join so its light and color meet the wall.
    const adjacentX = left ? rx + rw : rx - rw;
    wall.save();
    wall.translate(plaster.width, 0);
    wall.scale(-1, 1);
    wall.drawImage(scene, adjacentX * scale, ry * scale, rw * scale, rh * scale,
      0, 0, plaster.width, plaster.height);
    wall.restore();
    wall.globalCompositeOperation = 'destination-in';
    const edgeWidth = 6 * scale;
    const horizontal = wall.createLinearGradient(0, 0, plaster.width, 0);
    horizontal.addColorStop(0, rx === 0 ? '#fff' : '#fff0');
    horizontal.addColorStop(edgeWidth / plaster.width, '#fff');
    horizontal.addColorStop(1 - edgeWidth / plaster.width, '#fff');
    horizontal.addColorStop(1, rx + rw === 400 ? '#fff' : '#fff0');
    wall.fillStyle = horizontal;
    wall.fillRect(0, 0, plaster.width, plaster.height);
    const bottom = wall.createLinearGradient(0, 0, 0, plaster.height);
    bottom.addColorStop(1 - edgeWidth / plaster.height, '#fff');
    bottom.addColorStop(1, '#fff0');
    wall.fillStyle = bottom;
    wall.fillRect(0, 0, plaster.width, plaster.height);
    context.drawImage(plaster, rx * scale, ry * scale);

    context.save();
    context.shadowColor = '#18171640';
    context.shadowOffsetY = .8 * scale;
    context.shadowBlur = 1.4 * scale;
    context.drawImage(window, (center - width / 2) * scale, top * scale,
      width * scale, height * scale);
    context.restore();
  }

  async function exampleScene(canvas, assetDirectory, {path, name, color, interiorColor, exteriorColor}) {
    const original = document.createElement('canvas');
    original.width = 1200;
    original.height = 600;
    await scene(original, assetDirectory, path, name, color);
    const {exteriorReveal, leftCrop = 0} = sceneWindows[name];
    tintWindowReveal(original, exteriorReveal, exteriorColor);
    placeExampleWindow(original, name, interiorColor);

    // Compress the empty wall bands while keeping the windows and furniture at photo scale.
    const wallInset = .22;
    const wallEnd = .35;
    const wallScale = .2;
    const bandWidth = wallEnd - wallInset;
    const composedWidth = original.width * (1 - 2 * bandWidth * (1 - wallScale));
    const scale = canvas.height / original.height;
    const context = canvas.getContext('2d');
    let destinationX = (canvas.width - composedWidth * scale) / 2;
    const boundaries = [0, wallInset, wallEnd, 1 - wallEnd, 1 - wallInset, 1];
    // Slide the first band past the cropped trim, borrowing room from the adjoining empty wall.
    const leftShift = Math.max(0, leftCrop / 400 + Math.min(0, destinationX) / (original.width * scale));
    const sourceBoundaries = [leftShift, wallInset + leftShift, ...boundaries.slice(2)];
    for (let i = 0; i < boundaries.length - 1; i += 1) {
      const sourceX = sourceBoundaries[i] * original.width;
      const sourceWidth = (sourceBoundaries[i + 1] - sourceBoundaries[i]) * original.width;
      const width = (boundaries[i + 1] - boundaries[i]) * original.width * scale * (i % 2 ? wallScale : 1);
      const left = Math.round(destinationX);
      destinationX += width;
      context.drawImage(original, sourceX, 0, sourceWidth, original.height,
        left, 0, Math.round(destinationX) - left, canvas.height);
    }
  }

  return {drawHinges, drawLeafGlass, glass, scene, exampleScene};
})();
