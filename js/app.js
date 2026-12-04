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

// Format Date and Time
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

const setText = (id, value) => {
  document.getElementById(id).textContent = value;
};

// Schedules
async function loadSchedule() {
  const data = await apiGet(
    `/api/BusBooking/GetBusSchedules?vendorId=${vendor_id}`,
  );
  state.schedules = Array.isArray(data) ? data : data.data || [];
  renderSchedules();
  renderFleet();
  renderDashboard();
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
  const buses = getBuses();

  setText("fleet-total", buses.length);
  setText("fleet-active", buses.length);
  setText("fleet-maint", 0);

  document.getElementById("fleet-tbody").innerHTML = buses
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
  renderDashboard();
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

// Drivers
function renderDrivers() {
  document.getElementById("drivers-tbody").innerHTML = state.drivers
    .map((d) => {
      const cls = d.status === "On Shift" ? "status-active" : "status-upcoming";
      return `
    <tr>
      <td class="cell-main">${d.name}</td>
      <td>
        <div class="cell-main">${d.license}</div>
        <div class="cell-sub">${d.phone}</div>
      </td>
      <td>${d.bus}</td>
      <td><span class="badge-status ${cls}">${d.status}</span></td>
      <td>
        <button class="tbl-btn" data-id="${d.id}">
          <i data-lucide="pencil" class="tool-icon"></i>
        </button>
        <button class="tbl-btn danger" data-id="${d.id}">
          <i data-lucide="trash-2" class="tool-icon"></i>
        </button>
      </td>
    </tr>`;
    })
    .join("");
  lucide.createIcons();
}

// Dashboard 
function inMonth(iso, offset) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const d = new Date(iso);
  return (
    d.getFullYear() === target.getFullYear() &&
    d.getMonth() === target.getMonth()
  );
}

function renderDashboard() {
  const buses = getBuses();

  // Stat cards
  const thisMonth = state.bookings.filter((b) =>
    inMonth(b.travelDate, 0),
  ).length;
  const lastMonth = state.bookings.filter((b) =>
    inMonth(b.travelDate, -1),
  ).length;

  let growth = "—";
  if (lastMonth > 0) {
    const pct = Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
    growth = `${pct >= 0 ? "+" : ""}${pct}%`;
  }

  setText("dash-buses", buses.length);
  setText("dash-bookings", state.bookings.length);
  setText("dash-monthly", thisMonth);
  setText("dash-growth", growth);
  setText("dash-overview", state.bookings.length);
  setText("dash-overview-growth", growth);

  // Fleet table 
  document.getElementById("dash-fleet-tbody").innerHTML = buses
    .slice(0, 5)
    .map(
      (b, i) => `
    <tr>
      <td>B-${i + 1}</td>
      <td class="cell-main">${b.name}</td>
      <td>${b.reg}</td>
      <td>${b.seats}</td>
      <td><span class="badge-status status-active">Active</span></td>
    </tr>`,
    )
    .join("");

  // Schedules table 
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  document.getElementById("dash-schedules-tbody").innerHTML = state.schedules
    .slice(0, 5)
    .map((s) => {
      const driver = state.drivers.find((d) => d.bus === s.busVehicleNo);
      const upcoming = new Date(s.scheduleDate) >= today;
      return `
    <tr>
      <td class="cell-main">${s.fromLocationName} → ${s.toLocationName}</td>
      <td>${formatTime(s.departureTime)} - ${formatDate(s.scheduleDate)}</td>
      <td>${s.busVehicleNo}</td>
      <td>${driver ? driver.name : "Not Assigned"}</td>
      <td>
        <span class="badge-status ${upcoming ? "status-upcoming" : "status-route"}">
          ${upcoming ? "Upcoming" : "Completed"}
        </span>
      </td>
    </tr>`;
    })
    .join("");
}

renderDrivers();
loadSchedule().catch(console.error);
loadBookings().catch(console.error);