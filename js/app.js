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

