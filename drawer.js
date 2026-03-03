const deleteBtn = document.querySelector("#second-step .confirm");
const drawer = document.getElementById("delete-drawer");
const overlay = document.getElementById("drawer-overlay");
const closeDrawerBtn = document.getElementById("close-drawer-btn");
const finalConfirmBtn = document.getElementById("final-confirm-btn");

// --- Helper: Read cookie by name ---
function getCookie(name) {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? match[2] : null;
}

// --- Open Drawer ---
deleteBtn.addEventListener("click", (e) => {
  e.preventDefault();
  // Remove any previous error before opening
  const existing = document.getElementById("drawer-error");
  if (existing) existing.remove();

  overlay.style.display = "block";
  setTimeout(() => {
    drawer.classList.add("active");
  }, 10);
});

// --- Close Drawer ---
const closeDrawer = () => {
  drawer.classList.remove("active");
  setTimeout(() => {
    overlay.style.display = "none";
  }, 300);
};

closeDrawerBtn.addEventListener("click", closeDrawer);

// Close only when clicking the overlay background, not the drawer itself
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeDrawer();
});

// --- Show inline error inside drawer ---
function showDrawerError(message) {
  const existing = document.getElementById("drawer-error");
  if (existing) existing.remove();

  const errorEl = document.createElement("p");
  errorEl.id = "drawer-error";
  errorEl.textContent = "• " + message;
  errorEl.style.cssText = `
    color: #cf1322;
    background: #fff1f0;
    border: 1px solid #ffa39e;
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 0.85rem;
    margin-bottom: 12px;
    text-align: center;
    font-family: 'Poppins', sans-serif;
    font-weight: 500;
  `;

  const btnsContainer = document.querySelector(
    ".drawer-content .btns-container",
  );
  btnsContainer.before(errorEl);
}

// --- Final Delete API Call ---
finalConfirmBtn.addEventListener("click", async () => {
  const originalHTML = finalConfirmBtn.innerHTML;

  // Read token from cookie first, fallback to sessionStorage
  const token = getCookie("auth_token") || sessionStorage.getItem("auth_token");

  if (!token) {
    showDrawerError("Session expired. Please log in again.");
    return;
  }

  // Loading state — disable both buttons
  finalConfirmBtn.disabled = true;
  closeDrawerBtn.disabled = true;
  finalConfirmBtn.innerHTML = '<span class="loader"></span>';

  try {
    const response = await fetch(
      "https://api.petyardstores.com/api/v1/users/me",
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.ok || response.status === 204) {
      // Clear stored tokens
      sessionStorage.removeItem("auth_token");
      document.cookie =
        "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

      // Close drawer then show step 3
      closeDrawer();
      setTimeout(() => {
        document.getElementById("second-step").style.display = "none";
        document.getElementById("third-step").style.display = "flex";
        window.scrollTo(0, 0);
      }, 350);
    } else {
      let errorMsg = "Something went wrong. Please try again.";
      try {
        const result = await response.json();
        errorMsg = result.message || errorMsg;
      } catch (_) {}

      showDrawerError(errorMsg);
      finalConfirmBtn.disabled = false;
      closeDrawerBtn.disabled = false;
      finalConfirmBtn.innerHTML = originalHTML;
    }
  } catch (error) {
    showDrawerError("Network error. Please check your connection.");
    finalConfirmBtn.disabled = false;
    closeDrawerBtn.disabled = false;
    finalConfirmBtn.innerHTML = originalHTML;
  }
});
