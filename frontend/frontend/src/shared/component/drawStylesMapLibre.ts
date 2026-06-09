const DRAW_STYLES_MAPLIBRE: any[] = [
    // ACTIVE POLYGON FILL
    {
        id: 'gl-draw-polygon-fill',
        type: 'fill',
        filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
        paint: {
            'fill-color': '#00bcd4',
            'fill-opacity': 0.1
        }
    },

    // ACTIVE POLYGON OUTLINE
    {
        id: 'gl-draw-polygon-stroke-active',
        type: 'line',
        filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
        paint: {
            'line-color': '#00bcd4',
            'line-width': 3
        }
    },

    // ACTIVE LINESTRING
    {
        id: 'gl-draw-line',
        type: 'line',
        filter: ['all', ['==', '$type', 'LineString'], ['!=', 'mode', 'static']],
        paint: {
            'line-color': '#4caf50',
            'line-width': 3
        }
    },

    // POINTS (VERTEX)
    {
        id: 'gl-draw-points-of-lines',
        type: 'circle',
        filter: ['all', ['==', '$type', 'Point'], ['!=', 'meta', 'midpoint']],
        paint: {
            'circle-radius': 5,
            'circle-color': '#ff9800',
            'circle-stroke-color': '#333',
            'circle-stroke-width': 1
        }
    },

    // MIDPOINT HANDLES
    {
        id: 'gl-draw-midpoint',
        type: 'circle',
        filter: ['all', ['==', '$type', 'Point'], ['==', 'meta', 'midpoint']],
        paint: {
            'circle-radius': 4,
            'circle-color': '#ffffff',
            'circle-stroke-color': '#00bcd4',
            'circle-stroke-width': 2
        }
    },

    // STATIC GEOMETRY (POLYGON)
    {
        id: 'gl-draw-polygon-stroke-static',
        type: 'line',
        filter: ['all', ['==', '$type', 'Polygon'], ['==', 'mode', 'static']],
        paint: {
            'line-color': '#9e9e9e',
            'line-width': 2
        }
    },

    // STATIC GEOMETRY (LINE)
    {
        id: 'gl-draw-line-static',
        type: 'line',
        filter: ['all', ['==', '$type', 'LineString'], ['==', 'mode', 'static']],
        paint: {
            'line-color': '#9e9e9e',
            'line-width': 2
        }
    }
];

export default DRAW_STYLES_MAPLIBRE;