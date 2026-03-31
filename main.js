mapboxgl.accessToken = "pk.eyJ1Ijoibm9wcGFyYXQyNTQ1IiwiYSI6ImNtbmN5ODJ2ZDE0dm4ycXNpanJkejV4ZGwifQ.dAA9AMvPPibVoGDdsQ8IuA";

// ELEMENTS
const basemapSelect = document.getElementById("basemap-select");
const coordDisplay = document.getElementById("coord-display");
const searchInput = document.getElementById("search-input");

const roadsCheckbox = document.getElementById("lyr_roads");
const accidentCheckbox = document.getElementById("lyr_accident");
const boundaryCheckbox = document.getElementById("lyr_boundary");
const hospitalCheckbox = document.getElementById("lyr_hospital");

// DEFAULT VIEW
const defaultView = {
    center: [100.5018, 13.7563],
    zoom: 4
};

// บังคับ dropdown เริ่มต้นให้ตรงกับแผนที่
if (basemapSelect) {
    basemapSelect.value = "light-v11";
}

// MAP
const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/light-v11",
    center: defaultView.center,
    zoom: defaultView.zoom,
    projection: "mercator"
});

// CONTROLS
map.addControl(new mapboxgl.NavigationControl(), "top-right");
map.addControl(new mapboxgl.ScaleControl(), "bottom-left");

// GLOBAL
let searchMarker = null;
let layerEventsBound = false;

// ADD SOURCES + LAYERS
function addLayers() {
    // Roads
    if (!map.getSource("roads-source")) {
        map.addSource("roads-source", {
            type: "vector",
            url: "mapbox://nopparat2545.mpc1wftcgm2y"
        });
    }

    if (!map.getLayer("roads-layer")) {
        map.addLayer({
            id: "roads-layer",
            type: "line",
            source: "roads-source",
            "source-layer": "bed284c40f8379634136",
            minzoom: 0,
            maxzoom: 22,
            paint: {
                "line-color": "#ff0000",
                "line-width": 2,
                "line-opacity": 0.9
            }
        });
    }

    // Accident
    if (!map.getSource("accident-source")) {
        map.addSource("accident-source", {
            type: "vector",
            url: "mapbox://nopparat2545.9xngxx18qje8"
        });
    }

    if (!map.getLayer("accident-layer")) {
        map.addLayer({
            id: "accident-layer",
            type: "circle",
            source: "accident-source",
            "source-layer": "a8055ba0215882b4f028",
            minzoom: 0,
            maxzoom: 22,
            paint: {
                "circle-radius": 5,
                "circle-color": "#ffff00",
                "circle-stroke-color": "#000000",
                "circle-stroke-width": 1,
                "circle-opacity": 0.9
            }
        });
    }

    // Boundary
    if (!map.getSource("boundary-source")) {
        map.addSource("boundary-source", {
            type: "vector",
            url: "mapbox://nopparat2545.5tmuu6ylm0rm"
        });
    }

    if (!map.getLayer("boundary-fill-layer")) {
        map.addLayer({
            id: "boundary-fill-layer",
            type: "fill",
            source: "boundary-source",
            "source-layer": "7b43025e7c3d1e6d04a9",
            minzoom: 0,
            maxzoom: 22,
            paint: {
                "fill-color": "#00ffff",
                "fill-opacity": 0.10
            }
        });
    }

    if (!map.getLayer("boundary-line-layer")) {
        map.addLayer({
            id: "boundary-line-layer",
            type: "line",
            source: "boundary-source",
            "source-layer": "7b43025e7c3d1e6d04a9",
            minzoom: 0,
            maxzoom: 22,
            paint: {
                "line-color": "#00bcd4",
                "line-width": 1.5,
                "line-opacity": 0.9
            }
        });
    }

    // Hospital
    if (!map.getSource("hospital-source")) {
        map.addSource("hospital-source", {
            type: "vector",
            url: "mapbox://nopparat2545.ov21nbrs4f6z"
        });
    }

    if (!map.getLayer("hospital-layer")) {
        map.addLayer({
            id: "hospital-layer",
            type: "circle",
            source: "hospital-source",
            "source-layer": "4ba4cd0a5268b879b8bc",
            minzoom: 0,
            maxzoom: 22,
            paint: {
                "circle-radius": 6,
                "circle-color": "#00ff00",
                "circle-stroke-color": "#ffffff",
                "circle-stroke-width": 1.5,
                "circle-opacity": 0.95
            }
        });
    }

    updateLayers();
    bindLayerEvents();
}

// FORMAT PROPERTIES
function formatProperties(properties) {
    if (!properties || Object.keys(properties).length === 0) {
        return "<div>ไม่มีข้อมูลคุณลักษณะ</div>";
    }

    let html = '<div style="font-size:13px; line-height:1.6;">';

    for (const key in properties) {
        html += `
            <div style="margin-bottom:4px;">
                <strong>${key}:</strong> ${properties[key]}
            </div>
        `;
    }

    html += "</div>";
    return html;
}

// BIND LAYER EVENTS
function bindLayerEvents() {
    if (layerEventsBound) return;

    const interactiveLayers = [
        { id: "roads-layer", title: "Road Feature" },
        { id: "accident-layer", title: "Accident Point" },
        { id: "boundary-fill-layer", title: "Boundary Area" },
        { id: "hospital-layer", title: "Hospital" }
    ];

    interactiveLayers.forEach((layer) => {
        map.on("click", layer.id, (e) => {
            if (!e.features || !e.features.length) return;

            const feature = e.features[0];
            const props = feature.properties || {};

            const popupHTML = `
                <div style="font-size:13px; line-height:1.5; min-width:220px;">
                    <div style="font-weight:bold; margin-bottom:8px; color:#d63384;">
                        ${layer.title}
                    </div>
                    ${formatProperties(props)}
                </div>
            `;

            new mapboxgl.Popup({
                closeButton: true,
                closeOnClick: true,
                maxWidth: "300px"
            })
                .setLngLat(e.lngLat)
                .setHTML(popupHTML)
                .addTo(map);
        });

        map.on("mouseenter", layer.id, () => {
            map.getCanvas().style.cursor = "pointer";
        });

        map.on("mouseleave", layer.id, () => {
            map.getCanvas().style.cursor = "";
        });
    });

    layerEventsBound = true;
}

// TOGGLE LAYERS
function updateLayers() {
    toggleLayer("roads-layer", roadsCheckbox);
    toggleLayer("accident-layer", accidentCheckbox);
    toggleLayer("boundary-fill-layer", boundaryCheckbox);
    toggleLayer("boundary-line-layer", boundaryCheckbox);
    toggleLayer("hospital-layer", hospitalCheckbox);
}

function toggleLayer(layerId, checkbox) {
    if (!checkbox || !map.getLayer(layerId)) return;
    map.setLayoutProperty(layerId, "visibility", checkbox.checked ? "visible" : "none");
}

// SEARCH
function searchLocation() {
    if (!searchInput) return;

    const input = searchInput.value.trim();

    if (!input) {
        alert("กรุณาใส่พิกัด หรือชื่อสถานที่");
        return;
    }

    if (input.includes(",")) {
        const parts = input.split(",");

        if (parts.length !== 2) {
            alert("ข้อมูลไม่ถูกต้อง");
            return;
        }

        const lat = parseFloat(parts[0].trim());
        const lon = parseFloat(parts[1].trim());

        if (isNaN(lat) || isNaN(lon)) {
            alert("กรุณาใส่ข้อมูลพิกัดที่ถูกต้อง");
            return;
        }

        if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
            alert("ค่าพิกัดอยู่นอกช่วงที่ถูกต้อง");
            return;
        }

        moveToLocation(lat, lon, "พิกัดที่ค้นหา");
        return;
    }

    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(input)}&countrycodes=th&limit=1`)
        .then((res) => res.json())
        .then((data) => {
            if (!data || data.length === 0) {
                alert("ไม่พบสถานที่");
                return;
            }

            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            const placeName = data[0].display_name || input;

            moveToLocation(lat, lon, placeName);
        })
        .catch((error) => {
            console.error("Search error:", error);
            alert("เกิดข้อผิดพลาดในการค้นหา");
        });
}

// MOVE MAP
function moveToLocation(lat, lon, label = "ตำแหน่งค้นหา") {
    map.flyTo({
        center: [lon, lat],
        zoom: 12,
        essential: true
    });

    if (coordDisplay) {
        coordDisplay.textContent = `Latitude: ${lat.toFixed(5)} , Longitude: ${lon.toFixed(5)}`;
    }

    if (searchMarker) {
        searchMarker.remove();
    }

    searchMarker = new mapboxgl.Marker({ color: "#ff4d94" })
        .setLngLat([lon, lat])
        .setPopup(
            new mapboxgl.Popup({ offset: 25 }).setHTML(`
                <div style="font-size:13px;">
                    <strong>${label}</strong><br>
                    Latitude: ${lat.toFixed(5)}<br>
                    Longitude: ${lon.toFixed(5)}
                </div>
            `)
        )
        .addTo(map);
}

// MAP TOOLS
function zoomInMap() {
    map.zoomTo(map.getZoom() + 1);
}

function zoomOutMap() {
    map.zoomTo(map.getZoom() - 1);
}

function resetMapView() {
    map.flyTo({
        center: defaultView.center,
        zoom: defaultView.zoom,
        essential: true
    });

    if (searchMarker) {
        searchMarker.remove();
        searchMarker = null;
    }

    if (searchInput) {
        searchInput.value = "";
    }

    if (coordDisplay) {
        coordDisplay.textContent = "Latitude: - , Longitude: -";
    }

    if (roadsCheckbox) roadsCheckbox.checked = true;
    if (accidentCheckbox) accidentCheckbox.checked = true;
    if (boundaryCheckbox) boundaryCheckbox.checked = true;
    if (hospitalCheckbox) hospitalCheckbox.checked = true;

    if (basemapSelect) {
        basemapSelect.value = "light-v11";
    }

    const currentStyle = map.getStyle();
    const isLight = currentStyle && currentStyle.sprite && currentStyle.sprite.includes("light-v11");

    if (!isLight) {
        map.setStyle("mapbox://styles/mapbox/light-v11");
        map.once("style.load", () => {
            addLayers();
        });
    } else {
        updateLayers();
    }
}

// FEEDBACK
function submitFeedback() {
    const name = document.getElementById("student_name").value.trim();
    const email = document.getElementById("email").value.trim();
    const issue = document.getElementById("issue_type").value;
    const text = document.getElementById("feedback_text").value.trim();

    if (!name || !email || !text) {
        alert("กรุณากรอกข้อมูลให้ครบถ้วน");
        return false;
    }

    alert(
        "ส่งข้อเสนอแนะเรียบร้อย\n\n" +
        "ชื่อ: " + name + "\n" +
        "อีเมล: " + email + "\n" +
        "ประเภทปัญหา: " + issue + "\n" +
        "ข้อความ: " + text
    );

    return false;
}

// EVENTS
map.on("mousemove", (e) => {
    if (!coordDisplay) return;
    coordDisplay.textContent = `Latitude: ${e.lngLat.lat.toFixed(5)} , Longitude: ${e.lngLat.lng.toFixed(5)}`;
});

if (basemapSelect) {
    basemapSelect.addEventListener("change", function () {
        map.setStyle("mapbox://styles/mapbox/" + this.value);
        map.once("style.load", () => {
            addLayers();
        });
    });
}

if (searchInput) {
    searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            searchLocation();
        }
    });
}

if (roadsCheckbox) roadsCheckbox.addEventListener("change", updateLayers);
if (accidentCheckbox) accidentCheckbox.addEventListener("change", updateLayers);
if (boundaryCheckbox) boundaryCheckbox.addEventListener("change", updateLayers);
if (hospitalCheckbox) hospitalCheckbox.addEventListener("change", updateLayers);

// INITIAL LOAD
map.on("load", () => {
    addLayers();
});

// ERROR
map.on("error", (e) => {
    console.error("Mapbox error:", e.error);
});
