/* =========================================================================
   « Place la ville » — villes les plus peuplées de France métropolitaine
   (Paris exclue : trop facile)
   avec coordonnées réelles (lat/lng). On projette en équirectangulaire sur
   une boîte englobant la France ; un tracé SVG décoratif sert de fond.
   Les distances sont calculées en km réels (haversine) → fiable et hors-ligne.
   ========================================================================= */

export const CITIES = [
  { name: "Marseille", lat: 43.2965, lng: 5.3698 },
  { name: "Lyon", lat: 45.764, lng: 4.8357 },
  { name: "Toulouse", lat: 43.6047, lng: 1.4442 },
  { name: "Nice", lat: 43.7102, lng: 7.262 },
  { name: "Nantes", lat: 47.2184, lng: -1.5536 },
  { name: "Montpellier", lat: 43.6108, lng: 3.8767 },
  { name: "Strasbourg", lat: 48.5734, lng: 7.7521 },
  { name: "Bordeaux", lat: 44.8378, lng: -0.5792 },
  { name: "Lille", lat: 50.6292, lng: 3.0573 },
  { name: "Rennes", lat: 48.1173, lng: -1.6778 },
  { name: "Reims", lat: 49.2583, lng: 4.0317 },
  { name: "Le Havre", lat: 49.4944, lng: 0.1079 },
  { name: "Saint-Étienne", lat: 45.4397, lng: 4.3872 },
  { name: "Toulon", lat: 43.1242, lng: 5.928 },
  { name: "Grenoble", lat: 45.1885, lng: 5.7245 },
  { name: "Dijon", lat: 47.322, lng: 5.0415 },
  { name: "Angers", lat: 47.4784, lng: -0.5632 },
  { name: "Nîmes", lat: 43.8367, lng: 4.3601 },
  { name: "Villeurbanne", lat: 45.7719, lng: 4.8902 },
  { name: "Clermont-Ferrand", lat: 45.7772, lng: 3.087 },
  { name: "Le Mans", lat: 48.0061, lng: 0.1996 },
  { name: "Aix-en-Provence", lat: 43.5297, lng: 5.4474 },
  { name: "Brest", lat: 48.3904, lng: -4.4861 },
  { name: "Tours", lat: 47.3941, lng: 0.6848 },
  { name: "Amiens", lat: 49.8941, lng: 2.2958 },
  { name: "Limoges", lat: 45.8336, lng: 1.2611 },
  { name: "Annecy", lat: 45.8992, lng: 6.1294 },
  { name: "Perpignan", lat: 42.6886, lng: 2.8948 },
  { name: "Besançon", lat: 47.238, lng: 6.0243 },
  { name: "Metz", lat: 49.1193, lng: 6.1757 },
  { name: "Orléans", lat: 47.9029, lng: 1.909 },
  { name: "Rouen", lat: 49.4432, lng: 1.0993 },
  { name: "Mulhouse", lat: 47.7508, lng: 7.3359 },
  { name: "Caen", lat: 49.1829, lng: -0.3707 },
  { name: "Nancy", lat: 48.6921, lng: 6.1844 },
  { name: "Saint-Denis", lat: 48.9362, lng: 2.3574 },
  { name: "Argenteuil", lat: 48.9472, lng: 2.2467 },
  { name: "Montreuil", lat: 48.8638, lng: 2.4485 },
  { name: "Roubaix", lat: 50.6942, lng: 3.1746 },
  { name: "Dunkerque", lat: 51.0344, lng: 2.3768 },
  { name: "Tourcoing", lat: 50.7236, lng: 3.1612 },
  { name: "Avignon", lat: 43.9493, lng: 4.8055 },
  { name: "Poitiers", lat: 46.5802, lng: 0.3404 },
  { name: "Nanterre", lat: 48.8924, lng: 2.2069 },
  { name: "Versailles", lat: 48.8014, lng: 2.1301 },
  { name: "Pau", lat: 43.2951, lng: -0.3708 },
  { name: "La Rochelle", lat: 46.1603, lng: -1.1511 },
  { name: "Calais", lat: 50.9513, lng: 1.8587 },
  { name: "Ajaccio", lat: 41.9192, lng: 8.7386 },
];

/* « Place la plage » (mini-jeu éphémère de l'été) : 50 stations balnéaires
   parmi les plus fréquentées de France (même carte et même projection). */
export const BEACHES = [
  { name: "Biarritz", lat: 43.4832, lng: -1.5586 },
  { name: "Saint-Jean-de-Luz", lat: 43.3881, lng: -1.6631 },
  { name: "Hendaye", lat: 43.3584, lng: -1.7744 },
  { name: "Hossegor", lat: 43.6647, lng: -1.3975 },
  { name: "Mimizan-Plage", lat: 44.2133, lng: -1.295 },
  { name: "Biscarrosse-Plage", lat: 44.4447, lng: -1.25 },
  { name: "Arcachon", lat: 44.6586, lng: -1.1689 },
  { name: "Lacanau-Océan", lat: 44.9939, lng: -1.2006 },
  { name: "Soulac-sur-Mer", lat: 45.5131, lng: -1.1236 },
  { name: "Royan", lat: 45.6249, lng: -1.0281 },
  { name: "Saint-Pierre-d'Oléron", lat: 45.9431, lng: -1.3058 },
  { name: "Saint-Martin-de-Ré", lat: 46.2031, lng: -1.3675 },
  { name: "Les Sables-d'Olonne", lat: 46.4967, lng: -1.7831 },
  { name: "Saint-Gilles-Croix-de-Vie", lat: 46.6975, lng: -1.9456 },
  { name: "Saint-Jean-de-Monts", lat: 46.7906, lng: -2.0606 },
  { name: "Noirmoutier-en-l'Île", lat: 47.0033, lng: -2.2506 },
  { name: "Pornic", lat: 47.1153, lng: -2.1044 },
  { name: "La Baule", lat: 47.2867, lng: -2.3908 },
  { name: "Quiberon", lat: 47.4839, lng: -3.1189 },
  { name: "Carnac", lat: 47.5839, lng: -3.0778 },
  { name: "Bénodet", lat: 47.8753, lng: -4.1069 },
  { name: "Morgat", lat: 48.2253, lng: -4.4986 },
  { name: "Perros-Guirec", lat: 48.815, lng: -3.4419 },
  { name: "Saint-Malo", lat: 48.6493, lng: -2.0257 },
  { name: "Granville", lat: 48.8378, lng: -1.5975 },
  { name: "Cabourg", lat: 49.2856, lng: -0.1172 },
  { name: "Deauville", lat: 49.36, lng: 0.075 },
  { name: "Étretat", lat: 49.7071, lng: 0.2056 },
  { name: "Le Touquet-Paris-Plage", lat: 50.5211, lng: 1.5856 },
  { name: "Wimereux", lat: 50.7697, lng: 1.6111 },
  { name: "Malo-les-Bains", lat: 51.0475, lng: 2.4011 },
  { name: "Argelès-sur-Mer", lat: 42.5461, lng: 3.0236 },
  { name: "Canet-en-Roussillon", lat: 42.7056, lng: 3.0081 },
  { name: "Gruissan", lat: 43.1072, lng: 3.0867 },
  { name: "Le Cap d'Agde", lat: 43.2794, lng: 3.5156 },
  { name: "Sète", lat: 43.4028, lng: 3.6928 },
  { name: "Palavas-les-Flots", lat: 43.5278, lng: 3.9311 },
  { name: "La Grande-Motte", lat: 43.5614, lng: 4.0839 },
  { name: "Les Saintes-Maries-de-la-Mer", lat: 43.4517, lng: 4.4289 },
  { name: "Cassis", lat: 43.2147, lng: 5.5381 },
  { name: "Bandol", lat: 43.1364, lng: 5.7536 },
  { name: "Hyères", lat: 43.1204, lng: 6.1286 },
  { name: "Le Lavandou", lat: 43.1372, lng: 6.3681 },
  { name: "Saint-Tropez", lat: 43.2727, lng: 6.6406 },
  { name: "Saint-Raphaël", lat: 43.4253, lng: 6.7683 },
  { name: "Cannes", lat: 43.5528, lng: 7.0174 },
  { name: "Juan-les-Pins", lat: 43.5683, lng: 7.1128 },
  { name: "Menton", lat: 43.7747, lng: 7.4975 },
  { name: "Calvi", lat: 42.5675, lng: 8.7575 },
  { name: "Porto-Vecchio", lat: 41.5911, lng: 9.2794 },
];

/* Liste de lieux d'une partie de « Place la ville / la plage ». */
export function placesOf(kind) { return kind === "beach" ? BEACHES : CITIES; }

/* Boîte de projection (équirectangulaire) englobant la métropole + Corse. */
const BOX = { lngMin: -5.4, lngMax: 9.8, latMin: 41.2, latMax: 51.3 };

/* lat/lng -> coordonnées normalisées 0..1 (y vers le bas). */
export function project({ lat, lng }) {
  return {
    x: (lng - BOX.lngMin) / (BOX.lngMax - BOX.lngMin),
    y: (BOX.latMax - lat) / (BOX.latMax - BOX.latMin),
  };
}
/* normalisé 0..1 -> lat/lng. */
export function unproject({ x, y }) {
  return {
    lng: BOX.lngMin + x * (BOX.lngMax - BOX.lngMin),
    lat: BOX.latMax - y * (BOX.latMax - BOX.latMin),
  };
}

/* Distance haversine en km. */
export function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/* Contour (simplifié) de la France métropolitaine + Corse, en coordonnées
   géographiques réelles (lng, lat). On le projette avec la MÊME projection que
   les villes → l'outline et les marqueurs sont parfaitement alignés. */
const FRANCE_BORDER = [
  [2.40, 51.05], [1.85, 50.95], [1.58, 50.72], [1.50, 50.20], [1.08, 49.93],
  [0.10, 49.50], [-0.37, 49.30], [-1.60, 49.65], [-1.60, 48.83], [-1.50, 48.62],
  [-2.76, 48.60], [-4.50, 48.39], [-4.79, 48.04], [-4.10, 47.90], [-3.37, 47.65],
  [-2.76, 47.55], [-2.20, 47.27], [-2.25, 46.95], [-1.78, 46.50], [-1.15, 46.16],
  [-1.03, 45.60], [-1.06, 45.10], [-1.16, 44.66], [-1.56, 43.48], [-1.79, 43.35],
  [-0.70, 42.95], [0.65, 42.70], [1.45, 42.55], [2.65, 42.35], [3.17, 42.45],
  [3.03, 42.78], [3.30, 43.20], [3.70, 43.40], [3.87, 43.50], [4.80, 43.35],
  [5.37, 43.27], [5.93, 43.10], [6.64, 43.16], [7.02, 43.50], [7.52, 43.78],
  [7.50, 44.15], [6.85, 44.55], [6.95, 44.90], [6.86, 45.50], [6.86, 45.83],
  [6.15, 46.20], [6.06, 46.42], [5.96, 46.80], [7.00, 47.35], [7.59, 47.59],
  [7.79, 48.58], [7.93, 49.04], [6.85, 49.20], [6.13, 49.46], [5.40, 49.55],
  [4.85, 49.79], [4.20, 50.00], [4.00, 50.35], [3.55, 50.38], [3.06, 50.63],
];
const CORSICA_BORDER = [
  [9.36, 43.00], [9.45, 42.81], [9.55, 42.30], [9.50, 41.92], [9.18, 41.39],
  [8.80, 41.56], [8.74, 41.92], [8.66, 42.27], [8.76, 42.57], [9.10, 42.70],
];

function toPath(border) {
  return border.map((c, i) => {
    const p = project({ lng: c[0], lat: c[1] });
    return `${i === 0 ? "M" : "L"}${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`;
  }).join(" ") + " Z";
}

export const FRANCE_PATH = toPath(FRANCE_BORDER);
export const CORSICA_PATH = toPath(CORSICA_BORDER);

/* Principaux fleuves et rivières (tracés simplifiés, en lng/lat réels,
   projetés comme les villes). `major` : fleuve (trait plus épais). */
const RIVERS = [
  { name: "Seine", major: true, pts: [[4.72, 47.49], [4.57, 47.86], [4.37, 48.11], [4.07, 48.30], [3.73, 48.52], [3.50, 48.49], [2.95, 48.38], [2.66, 48.54], [2.48, 48.61], [2.35, 48.85], [2.24, 48.93], [2.10, 48.99], [1.71, 48.99], [1.48, 49.09], [1.41, 49.24], [1.09, 49.44], [0.73, 49.53], [0.20, 49.45]] },
  { name: "Loire", major: true, pts: [[4.22, 44.84], [4.05, 45.10], [4.11, 45.30], [4.24, 45.50], [4.23, 45.74], [4.07, 46.04], [3.98, 46.48], [3.46, 46.83], [3.16, 46.99], [2.93, 47.41], [2.63, 47.69], [2.20, 47.85], [1.91, 47.90], [1.33, 47.59], [0.98, 47.41], [0.69, 47.39], [0.20, 47.25], [-0.08, 47.26], [-0.55, 47.40], [-1.18, 47.37], [-1.55, 47.21], [-2.20, 47.27]] },
  { name: "Garonne", major: true, pts: [[0.80, 42.80], [0.72, 43.11], [1.33, 43.46], [1.44, 43.60], [1.20, 43.90], [1.10, 44.05], [0.62, 44.20], [0.17, 44.50], [-0.25, 44.55], [-0.57, 44.84], [-0.53, 45.04], [-0.75, 45.20], [-1.03, 45.60]] },
  { name: "Rhône", major: true, pts: [[6.14, 46.20], [5.83, 46.11], [5.83, 45.96], [5.68, 45.70], [5.20, 45.78], [4.83, 45.75], [4.87, 45.52], [4.89, 44.93], [4.72, 44.56], [4.81, 43.95], [4.63, 43.68], [4.84, 43.33]] },
  { name: "Rhin", major: true, pts: [[7.59, 47.56], [7.55, 48.00], [7.70, 48.30], [7.80, 48.58], [8.23, 48.97]] },
  { name: "Dordogne", pts: [[2.81, 45.53], [2.50, 45.40], [1.94, 45.09], [1.48, 44.89], [0.90, 44.85], [0.48, 44.85], [-0.24, 44.92], [-0.53, 45.04]] },
  { name: "Saône", pts: [[6.18, 48.10], [5.90, 47.80], [5.59, 47.44], [5.39, 47.19], [4.86, 46.78], [4.91, 46.56], [4.83, 46.31], [4.82, 45.74]] },
  { name: "Moselle", pts: [[6.90, 47.90], [6.45, 48.17], [6.20, 48.50], [5.90, 48.68], [6.10, 48.75], [6.17, 49.12], [6.17, 49.36], [6.37, 49.47]] },
  { name: "Meuse", pts: [[5.60, 47.98], [5.70, 48.36], [5.59, 48.76], [5.38, 49.16], [4.94, 49.70], [4.72, 49.77], [4.83, 50.14]] },
  { name: "Marne", pts: [[5.33, 47.86], [5.14, 48.11], [4.95, 48.64], [4.36, 48.96], [3.95, 49.04], [3.40, 48.95], [2.88, 48.96], [2.41, 48.81]] },
  { name: "Oise", pts: [[4.08, 49.92], [3.62, 49.90], [3.22, 49.61], [2.83, 49.42], [2.48, 49.26], [2.10, 48.99]] },
  { name: "Somme", pts: [[3.29, 49.85], [2.93, 49.93], [2.30, 49.89], [1.83, 50.11], [1.60, 50.20]] },
  { name: "Allier", pts: [[3.85, 44.58], [3.49, 45.10], [3.38, 45.29], [3.25, 45.54], [3.30, 45.80], [3.42, 46.13], [3.33, 46.56], [3.10, 46.96]] },
  { name: "Vienne", pts: [[1.95, 45.67], [1.26, 45.83], [0.67, 46.01], [0.55, 46.82], [0.24, 47.17], [0.07, 47.21]] },
  { name: "Charente", pts: [[0.30, 46.15], [0.15, 45.65], [-0.33, 45.69], [-0.63, 45.75], [-0.96, 45.94], [-1.10, 45.97]] },
  { name: "Lot", pts: [[3.50, 44.52], [2.77, 44.52], [2.00, 44.50], [1.44, 44.45], [0.71, 44.41], [0.34, 44.30]] },
  { name: "Tarn", pts: [[3.75, 44.35], [3.08, 44.10], [2.15, 43.93], [1.35, 44.02], [1.10, 44.10]] },
  { name: "Durance", pts: [[6.64, 44.90], [6.49, 44.56], [5.94, 44.20], [5.80, 43.83], [5.04, 43.84], [4.81, 43.94]] },
  { name: "Isère", pts: [[6.77, 45.62], [6.39, 45.68], [5.72, 45.19], [5.05, 45.04], [4.86, 44.98]] },
  { name: "Adour", pts: [[0.15, 42.95], [0.07, 43.23], [-0.26, 43.70], [-1.05, 43.71], [-1.47, 43.49], [-1.52, 43.53]] },
  { name: "Vilaine", pts: [[-1.20, 48.12], [-1.68, 48.11], [-2.09, 47.65], [-2.50, 47.50]] },
];

/* Tracé lissé (courbes quadratiques passant par les milieux). */
function toSmoothPath(pts) {
  const p = pts.map(([lng, lat]) => { const q = project({ lng, lat }); return [q.x * 100, q.y * 100]; });
  const f = (v) => v.toFixed(2);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
    d += ` Q${f(p[i][0])},${f(p[i][1])} ${f(mx)},${f(my)}`;
  }
  const l = p[p.length - 1];
  return d + ` L${f(l[0])},${f(l[1])}`;
}

export const RIVER_PATHS = RIVERS.map((r) => ({ name: r.name, major: !!r.major, d: toSmoothPath(r.pts) }));
