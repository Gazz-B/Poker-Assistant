const form = document.querySelector("#odds-form");
const errorMessage = document.querySelector("#form-error");

const fields = {
  potTotal: document.querySelector("#pot-total"),
  callAmount: document.querySelector("#call-amount"),
  outs: document.querySelector("#outs"),
};

const results = {
  potOdds: document.querySelector("#pot-odds"),
  turnRiver: {
    card: document.querySelector("#turn-river-card"),
    value: document.querySelector("#turn-river-equity"),
    decision: document.querySelector("#turn-river-decision"),
  },
  turn: {
    card: document.querySelector("#turn-card"),
    value: document.querySelector("#turn-equity"),
    decision: document.querySelector("#turn-decision"),
  },
  river: {
    card: document.querySelector("#river-card"),
    value: document.querySelector("#river-equity"),
    decision: document.querySelector("#river-decision"),
  },
};

function formatPercent(value) {
  return `${value.toFixed(2)}%`;
}

function parseInputs() {
  if (!fields.potTotal.value || !fields.callAmount.value || !fields.outs.value) {
    throw new Error("Complete all fields before calculating.");
  }

  const potTotal = Number(fields.potTotal.value);
  const callAmount = Number(fields.callAmount.value);
  const outs = Number(fields.outs.value);

  if (!Number.isFinite(potTotal) || !Number.isFinite(callAmount) || !Number.isFinite(outs)) {
    throw new Error("Enter valid numbers for the pot, call amount, and outs.");
  }

  if (potTotal < 0 || callAmount < 0 || outs < 0) {
    throw new Error("Values cannot be negative.");
  }

  if (!Number.isInteger(outs)) {
    throw new Error("Outs must be a whole number.");
  }

  if (outs > 47) {
    throw new Error("Outs must be between 0 and 47.");
  }

  if (potTotal + callAmount === 0) {
    throw new Error("Pot total plus call amount must be greater than 0.");
  }

  return { potTotal, callAmount, outs };
}

function calculateOdds({ potTotal, callAmount, outs }) {
  const potOdds = (callAmount / (potTotal + callAmount)) * 100;
  const turnEquity = (outs / 47) * 100;
  const riverEquity = (outs / 46) * 100;
  const turnRiverEquity = (1 - ((47 - outs) / 47) * ((46 - outs) / 46)) * 100;

  return {
    potOdds,
    turnRiverEquity,
    turnEquity,
    riverEquity,
  };
}

function renderResults(odds) {
  results.potOdds.textContent = formatPercent(odds.potOdds);
  renderEquityResult(results.turnRiver, odds.turnRiverEquity, odds.potOdds);
  renderEquityResult(results.turn, odds.turnEquity, odds.potOdds);
  renderEquityResult(results.river, odds.riverEquity, odds.potOdds);
}

function renderEquityResult(result, equity, potOdds) {
  const shouldCall = equity >= potOdds;

  result.value.textContent = formatPercent(equity);
  result.card.classList.toggle("call", shouldCall);
  result.card.classList.toggle("fold", !shouldCall);
  result.decision.textContent = shouldCall
    ? "Call: equity meets or beats pot odds"
    : "Fold: equity is below pot odds";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.textContent = "";

  try {
    const inputs = parseInputs();
    const odds = calculateOdds(inputs);
    renderResults(odds);
  } catch (error) {
    errorMessage.textContent = error.message;
  }
});
