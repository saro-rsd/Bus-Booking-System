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

// API helpers
// GET
async function apiGet(path) {
    const response = await fetch(API_BASE_URL + path);
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
}

// POST, PUT, DELETE
async function apiSend(method, path, body) {
    const response = await fetch(API_BASE_URL + path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) throw new Error("HTTP " + response.status);

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// Date / time formatters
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

// Schedules
async function loadSchedule() {
    const data = await apiGet(
        `/api/BusBooking/GetBusSchedules?vendorId=${vendor_id}`,
    );
    state.schedules = Array.isArray(data) ? data : data.data || [];
    renderSchedules();
    renderFleet();
}

function renderSchedules() {
    const tbody = document.getElementById("schedule-tbody");
    tbody.innerHTML = state.schedules
        .map(
            (s) => `
    <tr>
      <td>SCH-${s.scheduleId}</td>
      <td class="cell-main">${s.fromLocationName} → ${s.toLocationName}</td>
      <td>${formatTime(s.departureTime)}</td>
      <td>${formatTime(s.arrivalTime)}</td>
      <td>${formatDate(s.scheduleDate)}</td>
      <td>Rs. ${s.price.toLocaleString()}</td>
      <td>${s.busVehicleNo}</td>
      <td>
        <button class="tbl-btn" data-id="${s.scheduleId}">
          <i data-lucide="pencil" class="tool-icon"></i>
        </button>
        <button class="tbl-btn danger" data-id="${s.scheduleId}">
          <i data-lucide="trash-2" class="tool-icon"></i>
        </button>
      </td>
    </tr>`,
        )
        .join("");
    lucide.createIcons();
}

// Bus Fleet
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

// Bookings
function getBookingStatus(b) {
    return new Date(b.travelDate) < new Date() ? "Completed" : "Confirmed";
}

async function loadBookings() {
    const data = await apiGet(
        `/api/BusBooking/GetAllBusBookings?vendorId=${vendor_id}`,
    );
    state.bookings = Array.isArray(data) ? data : data.data || [];
    renderBookings();
}

function renderBookings() {
    const text = document.getElementById("booking-search").value.toLowerCase();
    const status = document.getElementById("booking-status").value;

    const list = state.bookings.filter((b) => {
        const matchText = `${b.bookingId} ${b.customerName}`
            .toLowerCase()
            .includes(text);
        const matchStatus =
            status === "all" || getBookingStatus(b).toLowerCase() === status;
        return matchText && matchStatus;
    });

    document.getElementById("booking-tbody").innerHTML = list
        .map((b) => {
            const st = getBookingStatus(b);
            const cls = st === "Confirmed" ? "status-active" : "status-upcoming";
            return `
      <tr>
        <td>#BK-${b.bookingId}</td>
        <td>${b.customerName}</td>
        <td>${b.fromLocation} → ${b.toLocation} (${formatDate(b.travelDate)})</td>
        <td>Seat ${b.seatNos.join(", ")}</td>
        <td><span class="badge-status ${cls}">${st}</span></td>
        <td>
          <button type="button" class="btn-cancel-sm" data-id="${b.bookingId}">
            Cancel Booking
          </button>
        </td>
      </tr>`;
        })
        .join("");
}

// Search / filter
document
    .getElementById("booking-search")
    .addEventListener("input", renderBookings);
document
    .getElementById("booking-status")
    .addEventListener("change", renderBookings);

// Cancel button
document
    .getElementById("booking-tbody")
    .addEventListener("click", async (e) => {
        const btn = e.target.closest(".btn-cancel-sm");
        if (!btn) return;

        const id = btn.dataset.id;
        if (!confirm(`Cancel booking #${id}?`)) return;

        await apiSend("DELETE", `/api/BusBooking/DeleteBusBooking?id=${id}`);
        await loadBookings();
    });

loadSchedule();
loadBookings();
