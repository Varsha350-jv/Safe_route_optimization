
// ==========================================
// URBANFLOW - SMART CITY ROUTE OPTIMIZATION
// ==========================================


// 1. GRAPH DATA

let locations = [];
let roads = [];

let nextId = 1;

let selectedRouteNodes = [];
let selectedRouteRoads = [];

let map;
let markers = [];
let mapLines = [];


// 2. SAMPLE CITY DATA

function initializeData() {

    locations = [
        {id:1, name:"City Hospital", type:"Hospital", lat:12.9716, lng:77.5946},
        {id:2, name:"Central School", type:"School", lat:12.9810, lng:77.6000},
        {id:3, name:"Railway Station", type:"Railway Station", lat:12.9760, lng:77.6060},
        {id:4, name:"Bus Station", type:"Bus Station", lat:12.9650, lng:77.6020},
        {id:5, name:"City Mall", type:"Mall", lat:12.9680, lng:77.5850},
        {id:6, name:"North Junction", type:"Junction", lat:12.9900, lng:77.5940},
        {id:7, name:"South Junction", type:"Junction", lat:12.9560, lng:77.5960},
        {id:8, name:"East Junction", type:"Junction", lat:12.9750, lng:77.6200},
        {id:9, name:"West Junction", type:"Junction", lat:12.9750, lng:77.5750},
        {id:10, name:"Airport", type:"Airport", lat:13.0050, lng:77.6300}
    ];

    roads = [
        {id:1, from:1, to:6, distance:3, direction:"two"},
        {id:2, from:2, to:6, distance:4, direction:"two"},
        {id:3, from:3, to:8, distance:5, direction:"two"},
        {id:4, from:4, to:7, distance:3, direction:"two"},
        {id:5, from:5, to:8, distance:2, direction:"two"},
        {id:6, from:6, to:7, distance:4, direction:"two"},
        {id:7, from:6, to:9, distance:6, direction:"two"},
        {id:8, from:7, to:8, distance:3, direction:"two"},
        {id:9, from:8, to:10, distance:8, direction:"two"},
        {id:10, from:9, to:10, distance:7, direction:"two"},
        {id:11, from:1, to:9, distance:9, direction:"two"},
        {id:12, from:2, to:5, distance:8, direction:"two"}
    ];

    nextId = 11;

    refresh();
}


// 3. PAGE NAVIGATION

function showPage(page, button) {

    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(b => {
        b.classList.remove("active");
    });

    if(button) button.classList.add("active");

    const titles = {
        dashboard:"Dashboard",
        locations:"Location Management",
        roads:"Road Network",
        routes:"Route Optimization",
        analysis:"Graph Analysis"
    };

    document.getElementById("pageTitle").textContent = titles[page];

    if(page === "dashboard" && map) {
        setTimeout(() => map.invalidateSize(), 100);
    }

    if(page === "analysis") showAnalysis();
}


// 4. INITIALIZE MAP

function initializeMap() {

    map = L.map("map").setView([12.9750,77.6000], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    renderMap();
}


// 5. RENDER MAP

function renderMap() {

    if(!map) return;

    markers.forEach(marker => map.removeLayer(marker));
    mapLines.forEach(line => map.removeLayer(line));

    markers = [];
    mapLines = [];

    roads.forEach(road => {

        const from = locations.find(l => l.id === road.from);
        const to = locations.find(l => l.id === road.to);

        if(!from || !to) return;

        const isSelected = selectedRouteRoads.includes(road.id);

        const line = L.polyline(
            [[from.lat,from.lng],[to.lat,to.lng]],
            {
                color: isSelected ? "#22c55e" : "#64748b",
                weight: isSelected ? 6 : 3,
                dashArray: road.direction === "one" ? "7, 7" : null
            }
        ).addTo(map);

        line.bindPopup(
            `${from.name} → ${to.name}<br>
            Distance: ${road.distance} km<br>
            ${road.direction === "two" ? "Two-way" : "One-way"}`
        );

        mapLines.push(line);
    });

    locations.forEach(location => {

        const isSelected = selectedRouteNodes.includes(location.id);

        const marker = L.circleMarker(
            [location.lat,location.lng],
            {
                radius: isSelected ? 10 : 7,
                color: isSelected ? "#22c55e" : "#2563eb",
                fillColor: isSelected ? "#22c55e" : "#3b82f6",
                fillOpacity: 1
            }
        ).addTo(map);

        marker.bindPopup(
            `<b>${location.name}</b><br>
            Type: ${location.type}`
        );

        markers.push(marker);
    });
}


// 6. MAP / GRAPH VIEW

function switchView(view) {

    const mapElement = document.getElementById("map");
    const graphElement = document.getElementById("graphView");

    document.getElementById("mapBtn").classList.remove("active");
    document.getElementById("graphBtn").classList.remove("active");

    if(view === "map") {

        mapElement.classList.remove("hidden");
        graphElement.classList.add("hidden");

        document.getElementById("mapBtn").classList.add("active");

        setTimeout(() => map.invalidateSize(), 100);

    } else {

        mapElement.classList.add("hidden");
        graphElement.classList.remove("hidden");

        document.getElementById("graphBtn").classList.add("active");

        renderGraph();
    }
}


// 7. ADD LOCATION

function addLocation() {

    const name = document.getElementById("locationName").value.trim();
    const type = document.getElementById("locationType").value;

    const lat = Number(document.getElementById("latitude").value);
    const lng = Number(document.getElementById("longitude").value);

    if(!name || document.getElementById("latitude").value === "" ||
       document.getElementById("longitude").value === "") {
        alert("Enter the location name, latitude and longitude.");
        return;
    }

    if(!Number.isFinite(lat) || !Number.isFinite(lng) ||
       lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        alert("Enter valid latitude and longitude coordinates.");
        return;
    }

    const duplicate = locations.some(l =>
        l.name.toLowerCase() === name.toLowerCase()
    );

    if(duplicate) {
        alert("This location already exists.");
        return;
    }

    locations.push({
        id:nextId++,
        name,
        type,
        lat,
        lng
    });

    document.getElementById("locationName").value = "";
    document.getElementById("latitude").value = "";
    document.getElementById("longitude").value = "";

    refresh();
}


// 8. DELETE LOCATION

function deleteLocation(id) {

    if(!confirm("Delete this location and its connected roads?")) return;

    locations = locations.filter(l => l.id !== id);

    roads = roads.filter(r =>
        r.from !== id && r.to !== id
    );

    clearHighlights();
    refresh();
}


// 9. ADD ROAD

function addRoad() {

    const from = Number(document.getElementById("roadFrom").value);
    const to = Number(document.getElementById("roadTo").value);

    const distance = Number(document.getElementById("roadDistance").value);

    const direction = document.getElementById("roadDirection").value;

    if(!from || !to || from === to || !Number.isFinite(distance) || distance <= 0) {
        alert("Select two different locations and enter a positive distance.");
        return;
    }

    const duplicate = roads.some(r => {
        if(direction === "two") {
            return (r.from === from && r.to === to) ||
                   (r.from === to && r.to === from);
        }

        return r.from === from && r.to === to;
    });

    if(duplicate) {
        alert("This road connection already exists.");
        return;
    }

    roads.push({
        id:nextId++,
        from,
        to,
        distance,
        direction
    });

    document.getElementById("roadDistance").value = "";

    clearHighlights();
    refresh();
}


// 10. DELETE ROAD

function deleteRoad(id) {

    roads = roads.filter(r => r.id !== id);

    clearHighlights();
    refresh();
}


// 11. ADJACENCY LIST

function getAdjacency() {

    const graph = {};

    locations.forEach(location => {
        graph[location.id] = [];
    });

    roads.forEach(road => {

        graph[road.from].push({
            node:road.to,
            weight:road.distance,
            roadId:road.id
        });

        if(road.direction === "two") {

            graph[road.to].push({
                node:road.from,
                weight:road.distance,
                roadId:road.id
            });

        }
    });

    return graph;
}


// 12. DIJKSTRA SHORTEST PATH

function dijkstra(start,end) {

    const graph = getAdjacency();

    const distances = {};
    const previous = {};
    const previousRoad = {};

    const unvisited = new Set();

    locations.forEach(location => {

        distances[location.id] = Infinity;
        previous[location.id] = null;

        unvisited.add(location.id);
    });

    distances[start] = 0;

    while(unvisited.size > 0) {

        let current = null;
        let smallestDistance = Infinity;

        for(const node of unvisited) {

            if(distances[node] < smallestDistance) {

                smallestDistance = distances[node];
                current = node;

            }
        }

        if(current === null) break;

        if(current === end) break;

        unvisited.delete(current);

        for(const neighbor of graph[current]) {

            if(!unvisited.has(neighbor.node)) continue;

            const newDistance =
                distances[current] + neighbor.weight;

            if(newDistance < distances[neighbor.node]) {

                distances[neighbor.node] = newDistance;

                previous[neighbor.node] = current;

                previousRoad[neighbor.node] = neighbor.roadId;
            }
        }
    }

    if(distances[end] === Infinity) return null;

    const path = [];
    const pathRoads = [];

    let current = end;

    while(current !== null) {

        path.unshift(current);

        if(previousRoad[current] !== undefined) {
            pathRoads.unshift(previousRoad[current]);
        }

        current = previous[current];
    }

    return {
        distance:distances[end],
        path,
        roads:pathRoads
    };
}


// 13. FIND SHORTEST ROUTE

function findShortestRoute() {

    const start = Number(document.getElementById("routeStart").value);
    const end = Number(document.getElementById("routeEnd").value);

    if(!start || !end || start === end) {
        alert("Choose two different locations.");
        return;
    }

    const result = dijkstra(start,end);

    const output = document.getElementById("routeResult");

    if(!result) {

        clearHighlights();

        output.innerHTML = "No route exists between these locations.";

        return;
    }

    selectedRouteNodes = result.path;
    selectedRouteRoads = result.roads;

    const names = result.path.map(id => {
        return locations.find(l => l.id === id).name;
    });

    output.innerHTML = `
        <h3>Shortest Route Found</h3>
        <p><b>Route:</b> ${names.join(" → ")}</p>
        <p><b>Total Distance:</b> ${result.distance} km</p>
        <p><b>Locations Visited:</b> ${result.path.length}</p>
        <p><b>Algorithm:</b> Dijkstra's Shortest Path</p>
    `;

    renderMap();

    if(!document.getElementById("graphView").classList.contains("hidden")) {
        renderGraph();
    }
}


// 14. BREADTH FIRST SEARCH

function bfs(start) {

    const graph = getAdjacency();

    const visited = new Set();
    const queue = [start];

    const order = [];

    visited.add(start);

    while(queue.length > 0) {

        const current = queue.shift();

        order.push(current);

        for(const neighbor of graph[current]) {

            if(!visited.has(neighbor.node)) {

                visited.add(neighbor.node);

                queue.push(neighbor.node);
            }
        }
    }

    return order;
}


// 15. DEPTH FIRST SEARCH

function dfs(start) {

    const graph = getAdjacency();

    const visited = new Set();
    const order = [];

    function explore(node) {

        visited.add(node);

        order.push(node);

        for(const neighbor of graph[node]) {

            if(!visited.has(neighbor.node)) {

                explore(neighbor.node);
            }
        }
    }

    explore(start);

    return order;
}


// 16. RUN BFS / DFS

function traverse(method) {

    const start = Number(document.getElementById("traversalStart").value);

    if(!start) {
        alert("Select a starting location.");
        return;
    }

    const result = method === "BFS" ? bfs(start) : dfs(start);

    selectedRouteNodes = result;
    selectedRouteRoads = [];

    const names = result.map(id =>
        locations.find(l => l.id === id).name
    );

    document.getElementById("traversalResult").innerHTML = `
        <h3>${method} Traversal Result</h3>
        <p>${names.join(" → ")}</p>
        <p>Total visited vertices: ${result.length}</p>
    `;

    renderMap();

    if(!document.getElementById("graphView").classList.contains("hidden")) {
        renderGraph();
    }
}


// 17. GRAPH ANALYSIS

function showAnalysis() {

    const graph = getAdjacency();

    const inDegree = {};
    const outDegree = {};

    locations.forEach(location => {
        inDegree[location.id] = 0;
        outDegree[location.id] = 0;
    });

    roads.forEach(road => {

        outDegree[road.from]++;
        inDegree[road.to]++;

        if(road.direction === "two") {
            outDegree[road.to]++;
            inDegree[road.from]++;
        }
    });

    const isolated = locations.filter(l =>
        inDegree[l.id] === 0 && outDegree[l.id] === 0
    );

    const visited = new Set();
    const components = [];

    // Weakly connected components:
    // Road direction is ignored for this calculation.

    const undirected = {};

    locations.forEach(l => {
        undirected[l.id] = [];
    });

    roads.forEach(r => {
        undirected[r.from].push(r.to);
        undirected[r.to].push(r.from);
    });

    function visit(node, component) {

        visited.add(node);
        component.push(node);

        for(const next of undirected[node]) {

            if(!visited.has(next)) {
                visit(next,component);
            }
        }
    }

    locations.forEach(l => {

        if(!visited.has(l.id)) {

            const component = [];

            visit(l.id,component);

            components.push(component);
        }
    });

    const totalConnections = Object.values(graph)
        .reduce((sum, list) => sum + list.length, 0);

    const averageDegree = locations.length
        ? totalConnections / locations.length
        : 0;

    document.getElementById("analysisResult").innerHTML = `

        <div class="analysis-item">
            <span>Vertices</span>
            <h2>${locations.length}</h2>
        </div>

        <div class="analysis-item">
            <span>Road Edges</span>
            <h2>${roads.length}</h2>
        </div>

        <div class="analysis-item">
            <span>Isolated Vertices</span>
            <h2>${isolated.length}</h2>
        </div>

        <div class="analysis-item">
            <span>Connected Components</span>
            <h2>${components.length}</h2>
        </div>

        <div class="analysis-item">
            <span>Average Degree</span>
            <h2>${averageDegree.toFixed(2)}</h2>
        </div>

        <div class="analysis-item">
            <span>Connectivity</span>
            <h2>${components.length <= 1 && locations.length > 0 ? "Connected" : "Disconnected"}</h2>
        </div>

    `;

    document.getElementById("degreeTable").innerHTML =
        locations.map(l => `
            <tr>
                <td>${l.name}</td>
                <td>${inDegree[l.id]}</td>
                <td>${outDegree[l.id]}</td>
            </tr>
        `).join("");
}


// 18. GRAPH VISUALIZATION

function renderGraph() {

    const svg = document.getElementById("graphSvg");

    const width = 900;
    const height = 500;

    const centerX = width / 2;
    const centerY = height / 2;

    const radius = Math.min(width,height) * 0.36;

    const positions = {};

    locations.forEach((location,index) => {

        const angle = (2 * Math.PI * index / locations.length) - Math.PI/2;

        positions[location.id] = {
            x:centerX + radius * Math.cos(angle),
            y:centerY + radius * Math.sin(angle)
        };
    });

    let content = "";

    roads.forEach(road => {

        const a = positions[road.from];
        const b = positions[road.to];

        const isSelected = selectedRouteRoads.includes(road.id);

        content += `
            <line
                x1="${a.x}" y1="${a.y}"
                x2="${b.x}" y2="${b.y}"
                stroke="${isSelected ? '#22c55e' : '#64748b'}"
                stroke-width="${isSelected ? 5 : 2}"
            />

            <text
                x="${(a.x+b.x)/2}"
                y="${(a.y+b.y)/2 - 7}"
                fill="#cbd5e1"
                font-size="12"
                text-anchor="middle">
                ${road.distance} km
            </text>
        `;
    });

    locations.forEach(location => {

        const p = positions[location.id];

        const selected = selectedRouteNodes.includes(location.id);

        content += `
            <circle
                cx="${p.x}" cy="${p.y}" r="19"
                fill="${selected ? '#16a34a' : '#2563eb'}"
                stroke="#ffffff"
                stroke-width="2"
            />

            <text
                x="${p.x}"
                y="${p.y+4}"
                fill="white"
                text-anchor="middle"
                font-size="12">
                ${location.id}
            </text>

            <text
                x="${p.x}"
                y="${p.y+35}"
                fill="#e2e8f0"
                text-anchor="middle"
                font-size="11">
                ${escapeHTML(location.name)}
            </text>
        `;
    });

    svg.innerHTML = content;
}


// 19. REFRESH DROPDOWNS

function fillSelect(id) {

    const select = document.getElementById(id);

    if(!select) return;

    const oldValue = select.value;

    select.innerHTML = "";

    locations.forEach(location => {

        const option = document.createElement("option");

        option.value = location.id;
        option.textContent = location.name;

        select.appendChild(option);
    });

    if(locations.some(l => String(l.id) === oldValue)) {
        select.value = oldValue;
    }
}


// 20. UPDATE LOCATION TABLE

function updateLocationTable() {

    const table = document.getElementById("locationTable");

    table.innerHTML = locations.map(l => `

        <tr>
            <td>${l.id}</td>
            <td>${escapeHTML(l.name)}</td>
            <td>${escapeHTML(l.type)}</td>
            <td>
                <button class="delete-btn"
                    onclick="deleteLocation(${l.id})">
                    Delete
                </button>
            </td>
        </tr>

    `).join("");
}


// 21. UPDATE ROAD TABLE

function updateRoadTable() {

    const table = document.getElementById("roadTable");

    table.innerHTML = roads.map(r => {

        const from = locations.find(l => l.id === r.from);
        const to = locations.find(l => l.id === r.to);

        return `

            <tr>
                <td>${escapeHTML(from.name)}</td>
                <td>${escapeHTML(to.name)}</td>
                <td>${r.distance} km</td>
                <td>${r.direction === "two" ? "Two-way" : "One-way"}</td>
                <td>
                    <button class="delete-btn"
                        onclick="deleteRoad(${r.id})">
                        Delete
                    </button>
                </td>
            </tr>

        `;

    }).join("");
}


// 22. DASHBOARD STATISTICS

function updateStatistics() {

    document.getElementById("locationCount").textContent =
        locations.length;

    document.getElementById("roadCount").textContent =
        roads.length;

    const connections = roads.reduce((sum,road) =>
        sum + (road.direction === "two" ? 2 : 1), 0
    );

    document.getElementById("connectionCount").textContent =
        connections;

    const graph = getAdjacency();

    const visited = new Set();
    let componentCount = 0;

    function explore(node) {

        visited.add(node);

        for(const neighbor of graph[node]) {
            if(!visited.has(neighbor.node)) {
                explore(neighbor.node);
            }
        }
    }

    locations.forEach(l => {

        if(!visited.has(l.id)) {
            componentCount++;
            explore(l.id);
        }
    });

    document.getElementById("networkStatus").textContent =
        locations.length === 0 ? "--" :
        componentCount === 1 ? "Connected" : "Disconnected";
}


// 23. CLEAR ROUTE HIGHLIGHTS

function clearHighlights() {

    selectedRouteNodes = [];
    selectedRouteRoads = [];

    if(map) renderMap();
}


// 24. ESCAPE USER TEXT

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[char]);
}


// 25. REFRESH EVERYTHING

function refresh() {

    fillSelect("roadFrom");
    fillSelect("roadTo");

    fillSelect("routeStart");
    fillSelect("routeEnd");

    fillSelect("traversalStart");

    updateLocationTable();
    updateRoadTable();
    updateStatistics();

    if(map) renderMap();

    renderGraph();

    showAnalysis();
}


// 26. START APPLICATION

initializeData();

initializeMap();

