// Initialize map centered on a default location (e.g., global view)
const map = L.map('map').setView([0, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Color coded icons could be added here, sticking to default for now
const markers = L.layerGroup().addTo(map);

function loadPoints() {
    fetch('/api/points')
        .then(response => response.json())
        .then(points => {
            markers.clearLayers();
            const group = L.featureGroup();

            points.forEach(point => {
                const marker = L.marker([point.y_coord, point.x_coord])
                    .bindPopup(`<b>${point.name}</b><br>Type: ${point.data_type}`);
                markers.addLayer(marker);
                group.addLayer(marker);
            });

            if (points.length > 0) {
                map.fitBounds(group.getBounds().pad(0.1));
            }
        });
}

document.getElementById('pointForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const formData = new FormData(e.target);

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

    const yVal = parseCoordinate(formData.get('y_coord'));
    const xVal = parseCoordinate(formData.get('x_coord'));

    if (yVal === null || xVal === null) {
        return; // Stop submission if parsing failed
    }

    const data = {
        name: formData.get('name'),
        y_coord: yVal,
        x_coord: xVal,
        data_type: formData.get('data_type')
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

            // Add new marker
            const marker = L.marker([point.y_coord, point.x_coord])
                .bindPopup(`<b>${point.name}</b><br>Type: ${point.data_type}`);
            markers.addLayer(marker);

            // Fly to new point
            map.flyTo([point.y_coord, point.x_coord], 10);
        })
        .catch(error => console.error('Error:', error));
});

// Load points on startup
loadPoints();
