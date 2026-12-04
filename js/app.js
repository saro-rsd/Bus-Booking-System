const API_BASE_URL = "https://api.freeprojectapi.com";

const state = {
    schedules: [],
    bookings: [],
    drivers: [
        {
            id: "DRV-1",
            name: "John D. Silva",
            license: "SL-2103A",
            phone: "+94771234567",
            bus: "NC-1234",
            status: "On Shift",
        },
        {
            id: "DRV-2",
            name: "Anya Perera",
            license: "SL-9876B",
            phone: "+719876543",
            bus: "Not Assigned",
            status: "Off Duty",
        },
        {
            id: "DRV-3",
            name: "Kils Dias",
            license: "SL-2342C",
            phone: "+94723498141",
            bus: "NC-9876",
            status: "On Shift",
        },
    ],
};

const vendor_id = 1627;
const date = document.getElementById("current-date");
date.value = new Date().toLocaleDateString("en-GB");

const randomStatus = () => {
    const status = ["Confirmed", "Pending", "Canceled"];
    return status[Math.floor(Math.random() * 3)];
};

// Sidebar tab switching
const navButtons = document.querySelectorAll(
    "#sidebar-nav button[data-target]",
);
const sections = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("page-name-tag");
const breadcrumb = document.getElementById("navigate-page");

navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        navButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const targetId = btn.getAttribute("data-target");
        sections.forEach((sec) => {
            sec.classList.toggle("d-none", sec.id !== targetId);
        });

        pageTitle.textContent = btn.getAttribute("data-title");
        breadcrumb.textContent = btn.getAttribute("data-crumb");
    });
});

//Get API and set path -> GET method
async function apiGet(path) {
    const response = await fetch(API_BASE_URL + path);
    if (!response.ok) throw new Error("HTTP" + response.status);
    return response.json();
}

//Set API ,set path and body -> POST , PUT , DELETE
async function apiSend(method, path, body) {
    const response = await fetch(API_BASE_URL + path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) throw new Error("HTTP" + response.status);
    return response.json();
}

//Load Schedule
async function loadSchedule() {
    const data = await apiGet(
        `/api/BusBooking/GetBusSchedules?vendorId=${vendor_id}`,
    );
    state.schedules = Array.isArray(data) ? data : data.data || [];
    renderSchedules();
}

//Render Schedule
function renderSchedules() {
    const tbody = document.getElementById("schedule-tbody");
    tbody.innerHTML = state.schedules
        .map(
            (s) => `
        <tr>
            <td>SCH - ${s.scheduleId}</td>
            <td>${s.fromLocationName} -> ${s.toLocationName}</td>
            <td>${formatTime(s.departureTime)}</td>
            <td>${formatTime(s.arrivalTime)}</td>
            <td>${formatDate(s.scheduleDate)}</td>
            <td>Rs. ${s.price.toLocaleString()}.00</td>
            <td>${s.busVehicleNo}</td>
            <td>
                <button class="tbl-btn">
                <i data-lucide="pencil" class="tool-icon"></i></button><button
                class="tbl-btn danger">
                <i data-lucide="trash-2" class="tool-icon"></i>
                </button>
            </td>
        </tr>    
    `,
        )
        .join("");
    lucide.createIcons();
}

//Format date and time
function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function formatTime(iso) {
    return new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

//Bus Booking Seats
async function loadBooking() {
    const data = await apiGet(
        `/api/BusBooking/GetAllBusBookings?vendorId=${vendor_id}`,
    );
    state.bookings = Array.isArray(data) ? data : data.data || [];
    renderBooking();
    renderFleet();
}

const statusLine = () => {
    const res = randomStatus();
    const cls = {
        Confirmed: "status-active",
        Pending: "status-upcoming",
        Canceled: "status-maintenance",
    };
    return `<span class="badge-status ${cls[res]}">${res}</span>`;
};

function renderBooking() {
    const tbody = document.getElementById("booking-tbody");
    tbody.innerHTML = state.bookings
        .map(
            (s) => `
        <tr>
            <td>${s.bookingId}</td>
            <td>${s.customerName}</td>
            <td>${s.fromLocation} -> ${s.toLocation}</td>
            <td>${s.seatNos}</td>
            <td>
                ${statusLine()}
            </td>
            <td>
                <button type="button" class="btn-cancel-sm">
                    Cancel Booking
                </button>
            </td>
        </tr>
    `,
        )
        .join("");
}

//Bus Fleet

function getBuses() {
    const map = new Map();
    state.schedules.forEach((s) => {
        if (!map.has(s.busVehicleNo)) {
            map.set(s.busVehicleNo, {
                name: s.busName,
                reg: s.busVehicleNo,
                seats: s.totalSeats,
            });
        }
    });
    return [...map.values()];
}

function renderFleet() {
    const tbody = document.getElementById("fleet-tbody");
    tbody.innerHTML = getBuses()
        .map(
            (b, i) => `
    <tr>
      <td>B-${i + 1}</td>
      <td><div class="cell-main">${b.name}</div></td>
      <td>${b.reg}</td>
      <td>${b.seats}</td>
      <td><span class="badge-status status-active">Active</span></td>
      <td>
        <button class="tbl-btn" title="Edit">
          <i data-lucide="pencil" class="tool-icon"></i>
        </button>
        <button class="tbl-btn danger" title="Delete">
          <i data-lucide="trash-2" class="tool-icon"></i>
        </button>
      </td>
    </tr>`,
        )
        .join("");
    lucide.createIcons();
}

loadSchedule();
loadBooking();
