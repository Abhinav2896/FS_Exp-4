let balance = 0;

const balanceEl = document.getElementById("balance");
const badgeEl = document.getElementById("statusBadge");
const historyEl = document.getElementById("history");
const emptyMsgEl = document.getElementById("emptyMsg");

const withdrawForm = document.getElementById("withdrawForm");
const withdrawInput = document.getElementById("withdrawAmount");
const clearBtn = document.getElementById("clearHistory");

function formatINR(num) {
  // Simple INR formatting (works nicely for big numbers too)
  return "₹" + Number(num).toLocaleString("en-IN");
}

function setBadge(text, kind = "ready") {
  badgeEl.textContent = text;

  badgeEl.classList.remove("good", "bad", "warn");
  if (kind === "good") badgeEl.classList.add("good");
  if (kind === "bad") badgeEl.classList.add("bad");
  if (kind === "warn") badgeEl.classList.add("warn");

  // auto reset after a moment
  window.clearTimeout(setBadge._t);
  setBadge._t = window.setTimeout(() => {
    badgeEl.textContent = "Ready";
    badgeEl.classList.remove("good", "bad", "warn");
  }, 1400);
}

function updateUI() {
  balanceEl.textContent = formatINR(balance);
  emptyMsgEl.style.display = historyEl.children.length ? "none" : "block";
}

function addTransaction(type, amount, ok = true) {
  const li = document.createElement("li");
  li.className = "txn " + (ok ? (type === "Add" ? "good" : "warn") : "bad");

  const now = new Date();
  const time = now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  li.innerHTML = `
    <div class="left">
      <span class="type">${type}</span>
      <span class="time">${time}</span>
    </div>
    <div class="amount">${type === "Withdraw" ? "-" : "+"} ${formatINR(amount)}</div>
  `;

  // newest on top
  historyEl.prepend(li);
  updateUI();
}

document.querySelectorAll(".btn.add").forEach(btn => {
  btn.addEventListener("click", () => {
    const amt = Number(btn.dataset.amount);
    balance += amt;
    addTransaction("Add", amt, true);
    setBadge(`Added ${formatINR(amt)}`, "good");
  });
});

withdrawForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const amt = Number(withdrawInput.value);

  if (!amt || amt <= 0) {
    setBadge("Enter a valid amount", "bad");
    return;
  }

  if (amt > balance) {
    // log failed withdraw too (optional)
    setBadge("Insufficient balance!", "bad");
    addTransaction("Withdraw", amt, false);
    withdrawInput.value = "";
    return;
  }

  balance -= amt;
  addTransaction("Withdraw", amt, true);
  setBadge(`Withdrawn ${formatINR(amt)}`, "warn");
  withdrawInput.value = "";
});

clearBtn.addEventListener("click", () => {
  historyEl.innerHTML = "";
  setBadge("History cleared", "warn");
  updateUI();
});

// initial render
updateUI();