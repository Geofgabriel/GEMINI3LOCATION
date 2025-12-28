// Initialize map centered on a default location (e.g., global view)
const map = L.map('map').setView([0, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const markers = L.layerGroup().addTo(map);

function loadPoints() {
    fetch('/api/points')
        .then(response => response.json())
        .then(points => {
            markers.clearLayers();
            const group = L.featureGroup();

            // Custom Icons
            const starIcon = L.divIcon({
                className: 'custom-div-icon',
                html: '<div class="marker-star">★</div>',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });

            const dotIcon = L.divIcon({
                className: 'custom-div-icon',
                html: '<div class="marker-dot"></div>',
                iconSize: [12, 12],
                iconAnchor: [6, 6]
            });

            const squareIcon = L.divIcon({
                className: 'custom-div-icon',
                html: '<div class="marker-square"></div>',
                iconSize: [12, 12],
                iconAnchor: [6, 6]
            });

            points.forEach(point => {
                let layer;
                const coords = point.coordinates; // List of {x, y}

                if (point.geometry_type === 'Point' && coords.length > 0) {
                    // Oil Well: Star
                    layer = L.marker([coords[0].y, coords[0].x], { icon: starIcon });
                } else if (point.geometry_type === 'LineString' && coords.length > 1) {
                    // 2D: Line + Dots at vertices
                    const latlngs = coords.map(c => [c.y, c.x]);
                    layer = L.layerGroup();

                    // Add Line
                    const line = L.polyline(latlngs, { color: 'blue' });
                    layer.addLayer(line);

                    // Add Dots at vertices
                    latlngs.forEach(ll => {
                        const dot = L.marker(ll, { icon: dotIcon });
                        layer.addLayer(dot);
                    });
                } else if (point.geometry_type === 'Polygon' && coords.length > 2) {
                    // 3D: Polygon + Squares at vertices
                    const latlngs = coords.map(c => [c.y, c.x]);
                    layer = L.layerGroup();

                    // Add Polygon
                    const poly = L.polygon(latlngs, { color: 'red' });
                    layer.addLayer(poly);

                    // Add Squares at vertices
                    latlngs.forEach(ll => {
                        const square = L.marker(ll, { icon: squareIcon });
                        layer.addLayer(square);
                    });
                }

                if (layer) {
                    // Bind popup to the main geometric shape if possible, or iterate
                    if (layer instanceof L.LayerGroup) {
                        layer.eachLayer(l => {
                            l.bindPopup(`<b>${point.name}</b><br>Type: ${point.data_type}`);
                        });
                    } else {
                        layer.bindPopup(`<b>${point.name}</b><br>Type: ${point.data_type}`);
                    }

                    markers.addLayer(layer);
                    group.addLayer(layer);
                }
            });

            if (points.length > 0) {
                map.fitBounds(group.getBounds().pad(0.1));
            }
        });
}

// Helper function to parse coordinates
function parseCoordinate(input) {
    if (!input) return null;
    input = input.trim();

    // Check if already decimal
    if (!isNaN(input)) {
        return parseFloat(input);
    }

    // Parse format: 38.17'54.5348"S (Degrees.Minutes'Seconds"Direction)
    // Regex allows for dot or degree symbol between deg and min
    // Removed anchors ^ and $ to allow input like "Lat: 38..."
    const dmsRegex = /(\d+)[\.|\°|\s](\d+)['|′](\d+(?:\.\d+)?)["|″]([NSEW])/i;
    const match = input.match(dmsRegex);

    if (match) {
        const degrees = parseFloat(match[1]);
        const minutes = parseFloat(match[2]);
        const seconds = parseFloat(match[3]);
        const direction = match[4].toUpperCase();

        let decimal = degrees + (minutes / 60) + (seconds / 3600);

        if (direction === 'S' || direction === 'W') {
            decimal = -decimal;
        }

        return decimal;
    }

    // If regex fails
    alert(`Could not parse coordinate: ${input}. Expected format: 38.17'54.5348"S`);
    return null;
}

function updateFormFields() {
    const type = document.getElementById('data_type').value;
    const container = document.getElementById('coordinatesContainer');
    container.innerHTML = '';

    let numPoints = 1;
    if (type === 'Seismic 2D') numPoints = 2;
    if (type === 'Seismic 3D') numPoints = 4;

    for (let i = 0; i < numPoints; i++) {
        const div = document.createElement('div');
        div.className = 'coordinate-pair';
        div.style.marginBottom = '1rem';
        div.innerHTML = `
            <p style="font-weight: 500; margin-bottom: 0.5rem;">Point ${i + 1}</p>
            <div class="form-group">
                <label>Latitude (Y)</label>
                <input type="text" name="y_coord_${i}" required placeholder="38.17'54.5348&quot;S">
            </div>
            <div class="form-group">
                <label>Longitude (X)</label>
                <input type="text" name="x_coord_${i}" required placeholder="68.29'46.2767&quot;W">
            </div>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 1rem 0;">
        `;
        container.appendChild(div);
    }
}

document.getElementById('pointForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const type = formData.get('data_type');
    let numPoints = 1;
    if (type === 'Seismic 2D') numPoints = 2;
    if (type === 'Seismic 3D') numPoints = 4;

    const coordinates = [];

    for (let i = 0; i < numPoints; i++) {
        const yRaw = formData.get(`y_coord_${i}`);
        const xRaw = formData.get(`x_coord_${i}`);

        const yVal = parseCoordinate(yRaw);
        const xVal = parseCoordinate(xRaw);

        if (yVal === null || xVal === null) return;

        coordinates.push({ x: xVal, y: yVal });
    }

    const data = {
        name: formData.get('name'),
        coordinates: coordinates,
        data_type: type
    };

    fetch('/api/points', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(point => {
            // Clear form
            e.target.reset();
            updateFormFields(); // Reset fields to default (Well)

            // Reload map
            loadPoints();
        })
        .catch(error => console.error('Error:', error));
});

// Initialize form
updateFormFields();
// Load points on startup
loadPoints();
