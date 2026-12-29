const fs = require("fs");
const path = require("path");

// Question 4: Handle any uncaught exception safely
process.on("uncaughtException", function (err) {
  console.error("Ledger stopped safely:", err.message);
  process.exit(1);
});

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
 * Copied validatePayment helper (Question 3 & 4).
 */
function validatePayment(entry) {
  const problems = [];

  if (!entry || typeof entry !== "object") {
    problems.push("Entry must be an object.");
    return problems;
  }

  if (typeof entry.studentName !== "string" || !/^[A-Za-z ]{3,40}$/.test(entry.studentName.trim())) {
    problems.push("studentName must be 3 to 40 letters or spaces.");
  }

  if (
    typeof entry.amount !== "number" ||
    !Number.isInteger(entry.amount) ||
    entry.amount < 1 ||
    entry.amount > 50000
  ) {
    problems.push("amount must be a whole number from 1 to 50000.");
  }

  if (typeof entry.month !== "string" || !VALID_MONTHS.includes(entry.month.trim())) {
    problems.push("month must be one of the 12 full month names (e.g. March).");
  }

  if (typeof entry.receiptNo !== "string" || !/^TF-\d{4}$/.test(entry.receiptNo.trim())) {
    problems.push("receiptNo must match format TF-XXXX (e.g. TF-2045).");
  }

  return problems;
}

const studentName = process.argv[2];
const rawAmount = process.argv[3];
const month = process.argv[4];
const receiptNo = process.argv[5];
const targetPathArg = process.argv[6];

const amount = rawAmount !== undefined && rawAmount.trim() !== "" ? Number(rawAmount) : NaN;

const entry = {
  studentName: studentName,
  amount: amount,
  month: month,
  receiptNo: receiptNo
};

const problems = validatePayment(entry);

if (problems.length > 0) {
  console.log("Invalid fee entry:");
  for (let i = 0; i < problems.length; i++) {
    console.log("- " + problems[i]);
  }
  process.exitCode = 2;
} else {
  const ledgerPath = targetPathArg
    ? path.resolve(__dirname, targetPathArg)
    : path.join(__dirname, "fees.txt");
  const line =
    entry.studentName.trim() +
    "," +
    entry.amount +
    "," +
    entry.month.trim() +
    "," +
    entry.receiptNo.trim() +
    "\n";

  // Intentionally no try/catch so missing folder errors trigger uncaughtException
  fs.appendFileSync(ledgerPath, line, "utf8");
  console.log("Fee entry recorded:", line.trim());
}
