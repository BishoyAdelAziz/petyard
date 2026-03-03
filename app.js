const loginForm = document.querySelector("form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const errorSummary = document.getElementById("error-summary");
const togglePassword = document.getElementById("togglePassword");
const eyeSlashLine = document.getElementById("eye-slash-line");

togglePassword.addEventListener("click", function () {
  const type =
    passwordInput.getAttribute("type") === "password" ? "text" : "password";
  passwordInput.setAttribute("type", type);

  if (type === "text") {
    eyeSlashLine.style.display = "block";
  } else {
    eyeSlashLine.style.display = "none";
  }
});

function updateErrorDisplay() {
  const emailVal = emailInput.value.trim();
  const passVal = passwordInput.value;

  let messages = [];

  if (emailVal.length > 0 && !validateEmailOrPhone(emailVal)) {
    messages.push("• Invalid email or phone format");
  }
  if (passVal.length > 0 && passVal.length < 6) {
    messages.push("• Password must be at least 6 characters");
  }

  if (messages.length > 0) {
    errorSummary.textContent = messages.join("\n");
    errorSummary.style.display = "flex";
    errorSummary.style.color = "#ff4d4f";
  } else {
    errorSummary.style.display = "none";
  }
}

function validateEmailOrPhone(val) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[0-9]{7,15}$/;
  return emailRegex.test(val) || phoneRegex.test(val);
}

// --- Helper: Save token to cookie ---
function setCookie(name, value, expiresISO) {
  const expires = new Date(expiresISO).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Strict`;
}

// --- Helper: Read cookie by name ---
function getCookie(name) {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? match[2] : null;
}

// --- Live Listeners ---
emailInput.addEventListener("input", updateErrorDisplay);
passwordInput.addEventListener("input", updateErrorDisplay);

// --- Submit Handler ---
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = loginForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;

  const isEmailValid = validateEmailOrPhone(emailInput.value.trim());
  const isPassValid = passwordInput.value.length >= 6;

  if (!isEmailValid || !isPassValid) {
    errorSummary.textContent = "• Please check your credentials and try again.";
    errorSummary.style.display = "flex";
    return;
  }

  errorSummary.style.display = "none";
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="loader"></span>';

  try {
    const response = await fetch(
      "https://api.petyardstores.com/api/v1/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          identifier: emailInput.value.trim(),
          password: passwordInput.value,
        }),
      },
    );

    const result = await response.json();

    if (response.ok) {
      //  Correct field from  API response
      const token = result.accessToken;
      const expires = result.accessTokenExpires;

      if (token) {
        //  Save to cookie with expiry from API
        setCookie("auth_token", token, expires);

        // Also mirror to sessionStorage as fallback
        sessionStorage.setItem("auth_token", token);

        // Transition UI
        document.getElementById("first-step").style.display = "none";
        document.getElementById("second-step").style.display = "flex";

        window.scrollTo(0, 0);
      }
    } else {
      errorSummary.textContent =
        "• " + (result.message || "Incorrect email or password");
      errorSummary.style.display = "flex";
    }
  } catch (error) {
    errorSummary.textContent = "• Network error. Please check your connection.";
    errorSummary.style.display = "flex";
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
});

document.getElementById("back-to-step-1")?.addEventListener("click", () => {
  document.getElementById("second-step").style.display = "none";
  document.getElementById("first-step").style.display = "block";
});
