// Decorative cartography. Region positions and legal moves still come from the board.
const TAU = Math.PI * 2;
const basins = [
  { x: 14, y: 153, rx: 220, ry: 179, count: 10, slope: .29, ink: "#746f4933" },
  { x: 896, y: 96, rx: 228, ry: 151, count: 11, slope: -.16, ink: "#84543c35" },
  { x: 941, y: 487, rx: 174, ry: 263, count: 10, slope: -.26, ink: "#6c65483d" },
  { x: 238, y: 753, rx: 326, ry: 167, count: 12, slope: .07, ink: "#576f513b" },
];

function drawContours(c, basin, seed) {
  const { x, y, rx, ry, count, slope, ink } = basin;
  c.save();
  c.translate(x, y);
  c.rotate(slope);
  c.strokeStyle = ink;
  for (let i = 0; i < count; i += 1) {
    const radius = .32 + i * .087;
    c.beginPath();
    for (let j = 0; j <= 100; j += 1) {
      const angle = j * TAU / 100;
      const bend = 1 + Math.sin(angle * 3 + seed) * .12 + Math.cos(angle * 5 + seed * 2) * .06;
      const px = Math.cos(angle) * rx * radius * bend + Math.sin(angle * 2) * 9;
      const py = Math.sin(angle) * ry * radius * bend;
      if (j === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.lineWidth = i % 4 === 0 ? 1.45 : .75;
    c.stroke();
  }
  c.restore();
}

function peak(c, x, y, height, color) {
  c.save();
  c.translate(x, y);
  c.scale(height, height);
  c.beginPath();
  c.moveTo(-.69, .24); c.lineTo(-.22, -.47); c.lineTo(-.09, -.68);
  c.lineTo(.11, -.93); c.lineTo(.29, -.53); c.lineTo(.66, .18);
  c.lineWidth = .024; c.strokeStyle = color; c.stroke();
  c.beginPath();
  c.moveTo(.11, -.93); c.lineTo(.05, -.41); c.lineTo(.18, -.25); c.lineTo(.07, .1);
  c.lineTo(.38, .05); c.lineTo(.66, .18); c.lineTo(.29, -.53); c.closePath();
  c.globalAlpha = .13; c.fillStyle = color; c.fill();
  c.globalAlpha = .55;
  c.beginPath();
  for (let j = 0; j < 4; j += 1) {
    c.moveTo(.13 + j * .09, -.32 + j * .11);
    c.lineTo(.15 + j * .1, -.12 + j * .07);
  }
  c.stroke();
  c.restore();
}

function grove(c, x, y, size) {
  c.save(); c.translate(x, y); c.scale(size, size);
  c.strokeStyle = "#57664c9c"; c.lineWidth = .07;
  c.beginPath();
  c.moveTo(0, .24); c.lineTo(0, -.02);
  c.moveTo(-.34, .04); c.lineTo(0, -.43); c.lineTo(.34, .04); c.closePath();
  c.stroke();
  c.restore();
}

function compass(c, x, y, size) {
  c.save(); c.translate(x, y); c.scale(size, size);
  c.strokeStyle = "#5d452a"; c.lineWidth = .028;
  c.fillStyle = "#f1dbada8";
  c.beginPath(); c.arc(0, 0, .86, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, 0, .55, 0, TAU); c.stroke();
  c.fillStyle = "#5d452a";
  for (let i = 0; i < 8; i += 1) {
    c.rotate(Math.PI / 4);
    c.beginPath();
    c.moveTo(0, i % 2 ? -.73 : -1);
    c.lineTo(.12, -.2); c.lineTo(0, -.11); c.closePath();
    c.fill();
  }
  c.restore();
}

export function paintAtlas(canvas, width, height, illustration) {
  if (!width || !height) return;
  const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const c = canvas.getContext("2d");
  if (!c) return;
  if (illustration?.complete && illustration.naturalWidth) {
    const scale = Math.max(canvas.width / illustration.naturalWidth, canvas.height / illustration.naturalHeight);
    const artWidth = illustration.naturalWidth * scale;
    const artHeight = illustration.naturalHeight * scale;
    c.drawImage(illustration, (canvas.width - artWidth) / 2, (canvas.height - artHeight) / 2, artWidth, artHeight);
  } else {
    paintParchment(c, canvas.width, canvas.height);
  }

  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const size = Math.max(14, Math.min(width / 25, 31));
  compass(c, size + 13, size + 11, size);
}

function paintParchment(c, width, height) {
  c.setTransform(width / 960, 0, 0, height / 780, 0, 0);
  c.lineCap = c.lineJoin = "round";
  const paper = c.createLinearGradient(85, 740, 830, 40);
  paper.addColorStop(0, "#d6c69e"); paper.addColorStop(.4, "#f3e5bc"); paper.addColorStop(1, "#cdac85");
  c.fillStyle = paper; c.fillRect(0, 0, 960, 780);

  for (const [x, y, radius, color] of [[150, 700, 370, "#77835e4d"], [925, 40, 450, "#a9623a56"], [320, 300, 510, "#fff5d7a3"]]) {
    const light = c.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = light; c.fillRect(0, 0, 960, 780);
  }
  basins.forEach((basin, index) => drawContours(c, basin, index * 2.4));

  for (const [x, y, rise, color] of [
    [80, 359, 63, "#70664d91"], [127, 354, 94, "#71624f96"], [197, 370, 67, "#71624f88"],
    [726, 331, 55, "#6e66508e"], [784, 354, 66, "#6e665099"], [849, 339, 93, "#77705288"],
    [771, 115, 78, "#825d4a9e"], [838, 102, 104, "#825d4aa0"], [901, 117, 62, "#825d4a94"]
  ]) peak(c, x, y, rise, color);

  let seed = 6481;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 49; i += 1) {
    const x = 32 + next() * 310;
    const y = 619 + next() * 87 + (x / 40);
    grove(c, x, y, 8 + next() * 8);
  }
  for (let i = 0; i < 2200; i += 1) {
    c.fillStyle = i % 3 ? "#6f573514" : "#fff0cc5c";
    c.fillRect(next() * 960, next() * 780, i % 3 ? 1.6 : 2.6, 1.4);
  }
}
