import json
import requests
import time

# ==========================
# ✅ CONFIGURATION GLOBALE
# ==========================

BBOX = {
    "south": 12.50,
    "west": -8.15,
    "north": 12.75,
    "east": -7.85
}

OVERPASS_URL = "https://overpass-api.de/api/interpreter"

def round6(n):
    return round(float(n), 6)


# ==========================
# ✅ Fonction Overpass
# ==========================

def geocode_osm(name):
    print(f"🔎 Recherche OSM pour: {name}")

    query = f"""
    [out:json][timeout:25];
    (
      node["name"="{name}"]({BBOX["south"]},{BBOX["west"]},{BBOX["north"]},{BBOX["east"]});
      way["name"="{name}"]({BBOX["south"]},{BBOX["west"]},{BBOX["north"]},{BBOX["east"]});
      relation["name"="{name}"]({BBOX["south"]},{BBOX["west"]},{BBOX["north"]},{BBOX["east"]});
    );
    out center;
    """

    try:
        response = requests.post(OVERPASS_URL, data=query)
        data = response.json()

        if "elements" not in data or len(data["elements"]) == 0:
            print(f"❌ Aucune correspondance OSM pour {name}")
            return None

        el = data["elements"][0]

        # Centre polygonal si possible
        lat = el.get("center", {}).get("lat", el.get("lat"))
        lon = el.get("center", {}).get("lon", el.get("lon"))

        if lat is None or lon is None:
            return None

        print(f"✅ Trouvé: {lat}, {lon}")
        return {
            "lat": round6(lat),
            "lon": round6(lon)
        }

    except Exception as e:
        print(f"❌ Erreur Overpass pour {name}: {e}")
        return None



# ==========================
# ✅ Script Principal
# ==========================

def main():
    print("✅ Chargement de bamako.json...")
    with open("bamako.json", "r", encoding="utf8") as f:
        region = json.load(f)

    region_center_lat = round6(region.get("lat", 12.649319))
    region_center_lon = round6(region.get("lon", -8.000337))

    for town in region["towns"]:
        print(f"\n🏙️ Traitement commune/ville : {town['name']}")

        # Si la commune n’a pas de coords → geocoder
        if not town.get("lat") or not town.get("lon"):
            coords = geocode_osm(town["name"])
            if coords:
                town["lat"] = coords["lat"]
                town["lon"] = coords["lon"]
            else:
                print(f"➡️ Fallback commune → centre Bamako")
                town["lat"], town["lon"] = region_center_lat, region_center_lon

        # Process districts
        for district in town["districts"]:
            if district.get("lat") and district.get("lon"):
                print(f"✅ Déjà géocodé : {district['name']}")
                continue

            coords = geocode_osm(district["name"])
            time.sleep(1)  # éviter de spammer Overpass

            if coords:
                district["lat"], district["lon"] = coords["lat"], coords["lon"]
            else:
                print(f"➡️ Fallback quartier → centre commune")
                district["lat"] = town["lat"]
                district["lon"] = town["lon"]

    # Sauvegarde
    with open("bamako_filled.json", "w", encoding="utf8") as f:
        json.dump(region, f, indent=2, ensure_ascii=False)

    print("\n✅✅ FINI ! bamako_filled.json généré avec succès ✅✅")


if __name__ == "__main__":
    main()