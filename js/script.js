// Data
const classes = [
  {
    id: "gentle-yoga",
    name: "Gentle Yoga",
    needs: ["new", "joints"],
    times: ["Monday 9:30 a.m.", "Friday 9:30 a.m.", "Saturday 9:00 a.m."]
  },
  {
    id: "vinyasa-flow",
    name: "Vinyasa Flow",
    needs: ["time"],
    times: ["Tuesday 12:15 p.m.", "Thursday 12:15 p.m."]
  },
  {
    id: "restorative-yoga",
    name: "Restorative Yoga",
    needs: ["new", "unwind"],
    times: ["Wednesday 6:00 p.m.", "Sunday 5:00 p.m."]
  },
  {
    id: "private-session",
    name: "Private Session",
    needs: ["new", "joints"],
    times: ["by appointment"]
  }
];

const needs = [
  { id: "all", label: "Show everything" },
  { id: "new", label: "I am new to yoga", intro: "Good places to start" },
  { id: "time", label: "I am short on time", intro: "Fits into a lunch break" },
  { id: "joints", label: "I have stiff joints", intro: "Easy on the joints" },
  { id: "unwind", label: "I want to unwind", intro: "Best for switching off" }
];

const storageKeys = {
  need: "riverbendNeed",
  favorite: "riverbendFavorite"
};

const errorMessages = {
  nameMissing: "Please enter your full name.",
  nameShort: "Your name needs at least 2 characters.",
  emailMissing: "Please enter your email address.",
  emailFormat: "Please enter an email address like name@example.com.",
  phoneNeeded:
    "You chose phone as your contact method, so please add a phone number.",
  phoneFormat:
    "Please enter 10 digits, with or without dashes, for example 555-555-0142.",
  contactMissing: "Please choose how we should contact you.",
  experienceMissing: "Please choose your experience level.",
  interestMissing: "Please choose a class or workshop."
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9]{3}-?[0-9]{3}-?[0-9]{4}$/;

const requestForm = document.querySelector("#request-a-spot form");
let favoriteId = "";

// Lookups
function findClass(id) {
  return classes.find((item) => item.id === id);
}

function findNeed(id) {
  return needs.find((need) => need.id === id);
}

// Storage (may be blocked)
function readStorage(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch (error) {
    return "";
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    return;
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    return;
  }
}

// Class finder
function setUpFinder() {
  const finder = document.getElementById("class-finder");
  if (!finder) {
    return;
  }

  needs.forEach(createNeedButton);
  addFavoriteButtons();
  finder.hidden = false;
  showSaved();
  window.addEventListener("pageshow", handleFinderShow);
}

function showSaved() {
  const savedNeed = findNeed(readStorage(storageKeys.need));
  showMatches(savedNeed ? savedNeed.id : "all");

  const savedFavorite = findClass(readStorage(storageKeys.favorite));
  favoriteId = savedFavorite ? savedFavorite.id : "";
  showFavorite();
}

function handleFinderShow(event) {
  if (event.persisted) {
    showSaved();
  }
}

function createNeedButton(need) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = need.label;
  button.dataset.need = need.id;
  button.addEventListener("click", () => chooseNeed(need.id));
  document.getElementById("finder-options").appendChild(button);
}

function chooseNeed(needId) {
  writeStorage(storageKeys.need, needId);
  showMatches(needId);
}

function showMatches(needId) {
  const matches = classes.filter(
    (item) => needId === "all" || item.needs.includes(needId)
  );

  document.querySelectorAll("[data-class]").forEach((block) => {
    block.hidden = !matches.includes(findClass(block.dataset.class));
  });

  document.querySelectorAll("#finder-options button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.need === needId));
  });

  showResult(needId, matches);
}

function showResult(needId, matches) {
  const summary = document.getElementById("finder-summary");
  const list = document.getElementById("finder-list");
  list.textContent = "";

  if (needId === "all") {
    summary.textContent = `Showing all ${classes.length} options.`;
    return;
  }

  const need = findNeed(needId);
  summary.textContent =
    `${need.intro}. Showing ${matches.length} of ${classes.length} options. ` +
    `Press "Show everything" to see the rest.`;

  matches.forEach((item) => {
    const line = document.createElement("li");
    line.textContent = `${item.name}: ${item.times.join(", ")}`;
    list.appendChild(line);
  });
}

// Favorite class
function addFavoriteButtons() {
  document.querySelectorAll("[data-class]").forEach((block) => {
    const id = block.dataset.class;
    const heading = block.querySelector("h2, h3");
    heading.id = `${id}-title`;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-button";
    button.dataset.favorite = id;
    button.setAttribute("aria-describedby", heading.id);
    button.addEventListener("click", (event) => {
      if (event.detail < 2) {
        toggleFavorite(id);
      }
    });

    const link = document.createElement("a");
    link.href = "events.html#request-a-spot";
    link.textContent = "Request a spot";

    const wrapper = document.createElement("p");
    wrapper.className = "favorite-row";
    wrapper.appendChild(button);
    wrapper.appendChild(link);
    block.appendChild(wrapper);
  });
}

function toggleFavorite(id) {
  const button = document.querySelector(`[data-favorite="${id}"]`);
  const oldTop = button.getBoundingClientRect().top;

  if (favoriteId === id) {
    favoriteId = "";
    removeStorage(storageKeys.favorite);
  } else {
    favoriteId = id;
    writeStorage(storageKeys.favorite, id);
  }
  showFavorite();

  // The favorite box opens above the classes, so scroll to keep the button in place
  window.scrollBy(0, button.getBoundingClientRect().top - oldTop);
}

function showFavorite() {
  document.querySelectorAll(".favorite-button").forEach((button) => {
    const isFavorite = button.dataset.favorite === favoriteId;
    button.textContent = isFavorite ? "My favorite" : "Mark as my favorite";
    button.setAttribute("aria-pressed", String(isFavorite));
    button.nextElementSibling.hidden = !isFavorite;
  });

  const favorite = findClass(favoriteId);
  document.getElementById("favorite-class").hidden = !favorite;
  if (favorite) {
    document.getElementById("favorite-name").textContent = favorite.name;
  }
}

// Request form
function setUpForm() {
  if (!requestForm) {
    return;
  }

  requestForm.noValidate = true;
  requestForm.addEventListener("submit", handleSubmit);
  requestForm.addEventListener("input", handleInput);
  window.addEventListener("pageshow", handleFormShow);
  prefillInterest();
}

function prefillInterest() {
  const hint = document.getElementById("interest-hint");
  const favorite = findClass(readStorage(storageKeys.favorite));
  if (!favorite) {
    hint.textContent = "";
    return;
  }

  requestForm.elements["interest"].value = favorite.id;
  hint.textContent =
    `We filled in ${favorite.name} because you marked it as your favorite ` +
    "on the Classes and Pricing page. " +
    "You can pick a different class or workshop.";
}

function handleFormShow(event) {
  if (!event.persisted) {
    return;
  }

  const interest = requestForm.elements["interest"];
  if (document.getElementById("interest-hint").textContent !== "") {
    interest.value = "";
  }
  if (interest.value === "") {
    prefillInterest();
    recheck("interest");
    showErrorCount();
  }
}

function handleSubmit(event) {
  event.preventDefault();

  const invalid = validateForm();
  if (invalid.length > 0) {
    showErrorCount();
    requestForm.querySelector(`[name="${invalid[0]}"]`).focus();
    document
      .getElementById(`${invalid[0]}-error`)
      .parentElement.scrollIntoView({ block: "center" });
    return;
  }
  showConfirmation();
}

function handleInput(event) {
  const name = event.target.name;
  recheck(name);
  if (name === "contact-method") {
    recheck("phone");
  }
  if (name === "interest") {
    document.getElementById("interest-hint").textContent = "";
  }
  showErrorCount();
}

function showConfirmation() {
  const name = fieldValue("full-name");
  const method = fieldValue("contact-method");

  requestForm.reset();
  prefillInterest();

  const status = document.getElementById("form-status");
  status.textContent =
    `Thank you, ${name}. We will reply by ${method} within one business day.`;
  status.focus();
}

// Validation
function fieldValue(name) {
  return requestForm.elements[name].value.trim();
}

function checkName(value) {
  if (value === "") {
    return errorMessages.nameMissing;
  }
  if (value.length < 2) {
    return errorMessages.nameShort;
  }
  return "";
}

function checkEmail(value) {
  if (value === "") {
    return errorMessages.emailMissing;
  }
  if (!emailPattern.test(value)) {
    return errorMessages.emailFormat;
  }
  return "";
}

function checkPhone(value) {
  if (value === "" && fieldValue("contact-method") === "phone") {
    return errorMessages.phoneNeeded;
  }
  if (value !== "" && !phonePattern.test(value)) {
    return errorMessages.phoneFormat;
  }
  return "";
}

function checkContactMethod(value) {
  if (value === "") {
    return errorMessages.contactMissing;
  }
  return "";
}

function checkExperience(value) {
  if (value === "") {
    return errorMessages.experienceMissing;
  }
  return "";
}

function checkInterest(value) {
  if (value === "") {
    return errorMessages.interestMissing;
  }
  return "";
}

const checks = {
  "full-name": checkName,
  "email": checkEmail,
  "phone": checkPhone,
  "contact-method": checkContactMethod,
  "experience": checkExperience,
  "interest": checkInterest
};

function validateField(name) {
  const message = checks[name](fieldValue(name));
  showError(name, message);
  return message === "";
}

function showError(name, message) {
  document.getElementById(`${name}-error`).textContent = message;

  requestForm.querySelectorAll(`[name="${name}"]`).forEach((field) => {
    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  });
}

function validateForm() {
  const invalid = [];
  Object.keys(checks).forEach((name) => {
    if (!validateField(name)) {
      invalid.push(name);
    }
  });
  return invalid;
}

function showErrorCount() {
  const count = requestForm.querySelectorAll(".error:not(:empty)").length;
  let text = "";
  if (count === 1) {
    text = "Please check the field marked above.";
  } else if (count > 1) {
    text = `Please check the ${count} fields marked above.`;
  }

  const status = document.getElementById("form-status");
  if (status.textContent !== text) {
    status.textContent = text;
  }
}

function recheck(name) {
  const error = document.getElementById(`${name}-error`);
  if (error && error.textContent !== "") {
    validateField(name);
  }
}

setUpFinder();
setUpForm();
