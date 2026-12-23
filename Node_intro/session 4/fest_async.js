const fs = require("fs");
const path = require("path");

const workshopsPath = path.join(__dirname, "workshops.txt");
const participantsPath = path.join(__dirname, "participants.txt");
const feesPath = path.join(__dirname, "fees.txt");

/**
 * Returns a Promise that resolves after ms milliseconds using setTimeout.
 */
function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

/**
 * Waits 500 ms before reading the specified UTF-8 file.
 */
async function readWithDelay(filePath) {
  await wait(500);
  return fs.promises.readFile(filePath, "utf8");
}

/**
 * Sums the fee values from fees.txt (supports plain numbers or ₹-prefixed lines).
 */
function calculateTotalFee(feesText) {
  const lines = feesText.split("\n");
  let total = 0;

  for (let i = 0; i < lines.length; i++) {
    const cleaned = lines[i].replace("₹", "").trim();
    if (cleaned === "") {
      continue;
    }
    const amount = Number(cleaned);
    if (!Number.isNaN(amount)) {
      total += amount;
    }
  }

  return total;
}

/**
 * Reads all three fest files sequentially and in parallel, reporting total fees and timings.
 * Question 3 & 4: No try/catch; errors are handled via main().catch(...).
 */
async function main() {
  // 1. Sequential reads with 500 ms wait before each read (~1500 ms)
  const seqStart = Date.now();
  const workshopsData = await readWithDelay(workshopsPath);
  const participantsData = await readWithDelay(participantsPath);
  const feesData = await readWithDelay(feesPath);
  const seqElapsed = Date.now() - seqStart;

  // 2. Parallel reads using Promise.all with 500 ms wait before each read (~500 ms)
  const parStart = Date.now();
  await Promise.all([
    readWithDelay(workshopsPath),
    readWithDelay(participantsPath),
    readWithDelay(feesPath)
  ]);
  const parElapsed = Date.now() - parStart;

  const totalFee = calculateTotalFee(feesData);

  console.log("Workshops loaded:", workshopsData.trim().split("\n").length);
  console.log("Participants loaded:", participantsData.trim().split("\n").length);
  console.log("Total fee collected: ₹" + totalFee);
  console.log("Sequential elapsed time: " + seqElapsed + " ms");
  console.log("Parallel (Promise.all) elapsed time: " + parElapsed + " ms");
}

main().catch(function (err) {
  console.log("Failed to load fest files:", err.message);
  process.exitCode = 1;
});

/*
Output (node fest_async.js):

Workshops loaded: 5
Participants loaded: 5
Total fee collected: ₹2600
Sequential elapsed time: 1529 ms
Parallel (Promise.all) elapsed time: 508 ms

Output (when fees.txt is missing):

Failed to load fest files: ENOENT: no such file or directory, open 'C:\Users\Mamta\OneDrive\TopsAssignment\Node_intro\session 4\fees.txt'
*/
