from typing import List, Optional, Dict, Any
from datetime import datetime

# IMPORTANT: on importe seulement ce dont on a besoin pour éviter les cycles.
from ..json_db import JSONDatabase
from ..models import (
    RegionDB, RegionCreateDB, RegionUpdateDB,
    TownDB, TownCreateDB, TownUpdateDB,
    DistrictDB, DistrictCreateDB, DistrictUpdateDB,
)
from ...models.schemas import Region, Town, District, LocationNode  # modèles API (lecture seule)
from ...repositories_base import JSONRepository  # <- Ton fichier qui contient SEULEMENT la classe JSONRepository


# Databases (un fichier .json par collection)
regions_db = JSONDatabase("regions", RegionDB)
towns_db = JSONDatabase("towns", TownDB)
districts_db = JSONDatabase("districts", DistrictDB)

# Repositories génériques
class RegionRepository(JSONRepository[RegionDB, RegionCreateDB, RegionUpdateDB]): ...
class TownRepository(JSONRepository[TownDB, TownCreateDB, TownUpdateDB]): ...
class DistrictRepository(JSONRepository[DistrictDB, DistrictCreateDB, DistrictUpdateDB]): ...

region_repo = RegionRepository(regions_db, RegionDB)
town_repo = TownRepository(towns_db, TownDB)
district_repo = DistrictRepository(districts_db, DistrictDB)


# ---------- Services d'agrégation pour les routes ----------

def build_hierarchy(q: Optional[str] = None) -> Dict[str, List[Region]]:
    """
    Construit la hiérarchie Region -> Town -> District.
    Filtrage plein texte optionnel sur n'importe quel niveau (name).
    """
    # 1) On lit tout (plat)
    regions = region_repo.read_all(limit=10_000)
    towns = town_repo.read_all(limit=50_000)
    districts = district_repo.read_all(limit=200_000)

    # 2) Index
    towns_by_region: Dict[str, List[Town]] = {}
    dists_by_town: Dict[str, List[District]] = {}

    # 3) Remplir les quartiers par commune
    for d in districts:
        if q and q.lower() not in d.name.lower():
            # On filtrera après sur les parents, donc ici on n'exclut pas, on garde tout
            pass
        d_api = District(id=d.id, name=d.name)
        dists_by_town.setdefault(d.town_id, []).append(d_api)

    # 4) Remplir les communes par région
    for t in towns:
        t_api = Town(id=t.id, name=t.name, districts=dists_by_town.get(t.id, []))
        towns_by_region.setdefault(t.region_id, []).append(t_api)

    # 5) Construire les régions
    api_regions: List[Region] = []
    for r in regions:
        r_api = Region(id=r.id, name=r.name, towns=towns_by_region.get(r.id, []))
        api_regions.append(r_api)

    if not q:
        return {"regions": api_regions}

    # 6) Filtrage plein texte (name) sur tous niveaux
    s = q.lower()
    filtered: List[Region] = []
    for r in api_regions:
        if s in r.name.lower():
            filtered.append(r)
            continue
        f_towns: List[Town] = []
        for t in r.towns:
            if s in t.name.lower():
                f_towns.append(t)
                continue
            f_dists = [d for d in t.districts if s in d.name.lower()]
            if f_dists:
                f_towns.append(Town(id=t.id, name=t.name, districts=f_dists))
        if f_towns:
            filtered.append(Region(id=r.id, name=r.name, towns=f_towns))
    return {"regions": filtered}


def get_location_node(node_id: str) -> Optional[LocationNode]:
    """
    Retourne un LocationNode (type + parent_id si applicable) à partir d'un id quelconque.
    """
    # Region ?
    r = region_repo.read(node_id)
    if r:
        return LocationNode(id=r.id, name=r.name, type="region")

    # Town ?
    t = town_repo.read(node_id)
    if t:
        return LocationNode(id=t.id, name=t.name, type="town", parent_id=t.region_id)

    # District ?
    d = district_repo.read(node_id)
    if d:
        return LocationNode(id=d.id, name=d.name, type="district", parent_id=d.town_id)

    return None