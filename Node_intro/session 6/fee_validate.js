const VALID_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

/**
 * Validates a tuition fee entry and returns an array of problem messages (empty when valid).
 */
function validatePayment(entry) {
  const problems = [];

  if (!entry || typeof entry !== "object") {
    problems.push("Entry must be an object.");
    return problems;
  }

  // studentName: 3 to 40 letters or spaces
  if (typeof entry.studentName !== "string") {
    problems.push("studentName must be a string.");
  } else {
    const trimmedName = entry.studentName.trim();
    if (!/^[A-Za-z ]{3,40}$/.test(trimmedName)) {
      problems.push("studentName must be 3 to 40 letters or spaces.");
    }
  }

  // amount: whole number from 1 to 50000
  if (
    typeof entry.amount !== "number" ||
    !Number.isInteger(entry.amount) ||
    entry.amount < 1 ||
    entry.amount > 50000
  ) {
    problems.push("amount must be a whole number from 1 to 50000.");
  }

  // month: one of 12 month names
  if (typeof entry.month !== "string" || !VALID_MONTHS.includes(entry.month.trim())) {
    problems.push("month must be one of the 12 full month names (e.g. March).");
  }

  // receiptNo: like 'TF-2045'
  if (typeof entry.receiptNo !== "string" || !/^TF-\d{4}$/.test(entry.receiptNo.trim())) {
    problems.push("receiptNo must match format TF-XXXX (e.g. TF-2045).");
  }

  return problems;
}

// Test with 3 valid and 3 invalid entries
const testEntries = [
  {
    label: "Valid 1",
    entry: { studentName: "Riya Patel", amount: 2500, month: "March", receiptNo: "TF-2045" }
  },
  {
    label: "Valid 2",
    entry: { studentName: "Aarav Shah", amount: 50000, month: "December", receiptNo: "TF-1001" }
  },
  {
    label: "Valid 3",
    entry: { studentName: "Dev", amount: 1, month: "January", receiptNo: "TF-0009" }
  },
  {
    label: "Invalid 1 (bad name & amount)",
    entry: { studentName: "R1", amount: 0, month: "March", receiptNo: "TF-2045" }
  },
  {
    label: "Invalid 2 (decimal amount & bad month)",
    entry: { studentName: "Meera Joshi", amount: 1500.5, month: "Marc", receiptNo: "TF-2045" }
  },
  {
    label: "Invalid 3 (over limit & bad receipt)",
    entry: { studentName: "Dev Mehta", amount: 60000, month: "July", receiptNo: "REC-2045" }
  }
];

for (let i = 0; i < testEntries.length; i++) {
  const item = testEntries[i];
  const problems = validatePayment(item.entry);
  console.log(item.label + " ->", problems.length === 0 ? "VALID []" : problems);
}
