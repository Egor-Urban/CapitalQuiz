// ./src/utils/glass_map.ts

function edge_distance(x: number, y: number, width: number, height: number, radius: number) {
  const dx = Math.abs(x - width / 2) - width / 2 + radius;
  const dy = Math.abs(y - height / 2) - height / 2 + radius;

  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - radius;
}


export function glass_displacement(x: number, y: number, width: number, height: number, radius: number) {
  const bezel = Math.min(20, radius, height / 3);
  const distance = -edge_distance(x, y, width, height, radius);
  if (distance <= 0 || distance >= bezel || bezel === 0) {
    return [128, 128];
  }
  const position = Math.max(0.001, distance / bezel);
  const curve = Math.max(0.001, 1 - (1 - position) ** 4);
  const slope = (1 - position) ** 3 / curve ** 0.75;
  const incident = Math.atan(slope);
  const refracted = Math.asin(Math.sin(incident) / 1.5);
  const strength = Math.min(1, curve ** 0.25 * Math.tan(incident - refracted) * 2.4);
  const nx =
    edge_distance(x + 0.5, y, width, height, radius) - edge_distance(x - 0.5, y, width, height, radius);
  const ny =
    edge_distance(x, y + 0.5, width, height, radius) - edge_distance(x, y - 0.5, width, height, radius);
  const length = Math.hypot(nx, ny) || 1;

  return [Math.round(128 + (nx / length) * strength * 127), Math.round(128 + (ny / length) * strength * 127)];
}


export function make_glass_map(width: number, height: number, radius: number) {
  const scale = Math.min(1, 256 / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width * scale));
  canvas.height = Math.max(1, Math.ceil(height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    return null;
  }
  const pixels = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const color = glass_displacement((x + 0.5) / scale, (y + 0.5) / scale, width, height, radius);
      const index = (y * canvas.width + x) * 4;
      pixels.data[index] = color[0];
      pixels.data[index + 1] = color[1];
      pixels.data[index + 2] = 128;
      pixels.data[index + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);

  return canvas.toDataURL();
}
