const fs = require("fs");
const path = require("path");
const EventEmitter = require("events");

// File and folder paths
const ordersFile = path.join(__dirname, "orders.txt");
const backupsDir = path.join(__dirname, "backups");
const THALI_PRICE = 90;

// EventEmitter setup (Question 4)
const emitter = new EventEmitter();

emitter.on("order-added", function (name) {
  console.log("Order saved for " + name);
});

emitter.on("big-order", function (name, thalis) {
  console.log("Call the kitchen: " + name + " needs " + thalis + " thalis");
});

/**
 * Formats today's local date as YYYY-MM-DD for backup filenames.
 */
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

/**
 * Appends a single tiffin order to orders.txt and emits order events.
 */
function addOrder(name, area, thalisArg) {
  const thalis = Number(thalisArg);

  if (!name || !area || thalisArg === undefined || thalisArg.trim() === "" || Number.isNaN(thalis) || thalis <= 0) {
    console.log("Usage: node tiffin_log.js <name> <area> <thaliCount>");
    console.log("Example: node tiffin_log.js Meera Navrangpura 2");
    process.exit(1);
  }

  const line = name + "," + area + "," + thalis + "\n";
  fs.appendFileSync(ordersFile, line, "utf8");

  emitter.emit("order-added", name);
  if (thalis >= 10) {
    emitter.emit("big-order", name, thalis);
  }
}

/**
 * Reads orders.txt and prints total orders, total thalis, and total revenue.
 */
function printReport() {
  if (!fs.existsSync(ordersFile)) {
    console.log("No orders yet");
    return;
  }

  const content = fs.readFileSync(ordersFile, "utf8");
  const lines = content.split("\n");

  let totalOrders = 0;
  let totalThalis = 0;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === "") {
      continue;
    }

    const parts = trimmed.split(",");
    const thalis = Number(parts[2]);
    if (!Number.isNaN(thalis)) {
      totalOrders++;
      totalThalis += thalis;
    }
  }

  if (totalOrders === 0) {
    console.log("No orders yet");
    return;
  }

  const revenue = totalThalis * THALI_PRICE;
  console.log("Total orders: " + totalOrders);
  console.log("Total thalis: " + totalThalis);
  console.log("Revenue: ₹" + revenue);
}

/**
 * Copies orders.txt into backups/orders_YYYY-MM-DD.txt.
 */
function backupOrders() {
  if (!fs.existsSync(ordersFile)) {
    console.log("No orders yet");
    return;
  }

  fs.mkdirSync(backupsDir, { recursive: true });

  const ext = path.extname(ordersFile);
  const baseName = path.basename(ordersFile, ext);
  const backupFileName = baseName + "_" + getTodayDateString() + ext;
  const backupPath = path.join(backupsDir, backupFileName);

  fs.copyFileSync(ordersFile, backupPath);
  console.log("Backup saved to: " + backupPath);
}

// Command router
const command = process.argv[2];

if (command === "report") {
  printReport();
} else if (command === "backup") {
  backupOrders();
} else {
  addOrder(process.argv[2], process.argv[3], process.argv[4]);
}

/*
Test Output:

> node tiffin_log.js Meera Navrangpura 2
Order saved for Meera

> node tiffin_log.js Aarav Satellite 4
Order saved for Aarav

> node tiffin_log.js Priya Paldi 10
Order saved for Priya
Call the kitchen: Priya needs 10 thalis

> node tiffin_log.js Vikram Bodakdev 25
Order saved for Vikram
Call the kitchen: Vikram needs 25 thalis

> node tiffin_log.js report
Total orders: 4
Total thalis: 41
Revenue: ₹3690

> node tiffin_log.js backup
Backup saved to: C:\Users\Mamta\OneDrive\TopsAssignment\Node_intro\session 3\backups\orders_2026-12-20.txt

> node tiffin_log.js report   (after renaming orders.txt)
No orders yet
*/
