/**
 * ===============================================================
 *  SCRIPT DE GÉOCODAGE RÉEL POUR BAMAKO (OpenStreetMap Overpass)
 *  Auteur : Copilot Architecte pour Sayon ✅
 * ===============================================================
 */

const fs = require("fs");
const fetch = require("node-fetch");

// ✅ Bounding-box officielle Bamako
const BBOX = {
  south: 12.50,
  west: -8.15,
  north: 12.75,
  east: -7.85,
};

// ✅ Fonction utilitaire d'arrondi GPS
const round6 = (n) => Number(n.toFixed(6));

/**
 * ✅ Requête Overpass pour un quartier donné
 */
async function geocodeOSM(name) {
  const query = `
[out:json][timeout:25];
(
  node["name"="${name}"]["place"]( ${BBOX.south}, ${BBOX.west}, ${BBOX.north}, ${BBOX.east} );
  way ["name"="${name}"]["place"]( ${BBOX.south}, ${BBOX.west}, ${BBOX.north}, ${BBOX.east} );
  relation ["name"="${name}"]["place"]( ${BBOX.south}, ${BBOX.west}, ${BBOX.north}, ${BBOX.east} );
);
out center;
  `;

  const url = "https://overpass-api.de/api/interpreter";

  try {
    const resp = await fetch(url, {
      method: "POST",
      body: query,
    });

    const data = await resp.json();

    if (!data.elements || data.elements.length === 0) {
      console.log(`❌ Introuvable dans OSM : ${name}`);
      return null;
    }

    const el = data.elements[0];
    const lat = el.center ? el.center.lat : el.lat;
    const lon = el.center ? el.center.lon : el.lon;

    if (!lat || !lon) return null;

    return {
      lat: round6(lat),
      lon: round6(lon),
    };

  } catch (err) {
    console.error("❌ Erreur Overpass API:", err);
    return null;
  }
}

/**
 * ✅ FONCTION PRINCIPALE
 */
async function run() {
  console.log("✅ Chargement bamako.json ...");

  const raw = fs.readFileSync("./bamako.json", "utf8");
  const region = JSON.parse(raw);

  console.log("✅ Traitement des communes et districts...");

  // ✅ Donner une position par défaut à Bamako (fallback global)
  const regionCenter = {
    lat: round6(region.lat ?? 12.649319),
    lon: round6(region.lon ?? -8.000337),
  };

  for (const town of region.towns) {
    console.log(`\n🏙  Commune/ville : ${town.name}`);

    // ✅ Si commune n'a pas de coords → geocode commune elle-même
    if (!town.lat || !town.lon) {
      console.log(`➡️  Recherche commune : ${town.name}`);

      let townCoords = await geocodeOSM(town.name);

      if (!townCoords) {
        console.log(`➡️  fallback commune → centre Bamako`);
        town.lat = regionCenter.lat;
        town.lon = regionCenter.lon;
      } else {
        town.lat = townCoords.lat;
        town.lon = townCoords.lon;
      }
    }

    // ✅ Process districts
    for (const district of town.districts) {
      if (district.lat && district.lon) {
        console.log(`✅ Déjà géocodé : ${district.name}`);
        continue;
      }

      console.log(`🔎 Recherche quartier : ${district.name}`);

      let coords = await geocodeOSM(district.name);

      if (!coords) {
        console.log(`➡️ fallback → centre commune`);
        district.lat = round6(town.lat);
        district.lon = round6(town.lon);
      } else {
        district.lat = coords.lat;
        district.lon = coords.lon;
      }
    }
  }

  // ✅ Sauvegarde
  fs.writeFileSync("./bamako_filled.json", JSON.stringify(region, null, 2));

  console.log("\n✅✅ FINI ! Fichier généré : bamako_filled.json ✅✅");
}

run();