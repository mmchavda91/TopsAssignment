// Kirana Store Stock Report Script (Questions 1, 2, and 3)
// Plain JavaScript only — no require(), no npm packages, no promises or async/await.

// Question 3: Print Node.js version and OS platform as the first line
console.log("Node Version: " + process.version + " | Platform: " + process.platform);

// Question 1: Store at least 8 items of a fictional kirana store
const kiranaStock = [
  { name: "Basmati Rice (1kg)", quantity: 4, price: 120 },
  { name: "Toor Dal (1kg)", quantity: 8, price: 150 },
  { name: "Mustard Oil (1L)", quantity: 3, price: 180 },
  { name: "Whole Wheat Atta (5kg)", quantity: 15, price: 240 },
  { name: "Sugar (1kg)", quantity: 7, price: 48 },
  { name: "Tata Salt (1kg)", quantity: 25, price: 28 },
  { name: "Tea Powder (250g)", quantity: 2, price: 135 },
  { name: "Turmeric Powder (200g)", quantity: 12, price: 65 },
  { name: "Desi Ghee (500ml)", quantity: 6, price: 320 },
  { name: "Poha (1kg)", quantity: 10, price: 60 }
];

// Question 2: Read low-stock limit from process.argv[2] (default to 10 if not provided)
const rawLimit = process.argv[2];
let lowStockLimit = 10;

if (rawLimit !== undefined) {
  const parsedLimit = Number(rawLimit);
  if (rawLimit.trim() === "" || Number.isNaN(parsedLimit)) {
    console.log(
      'Invalid low-stock limit "' +
        rawLimit +
        '". Please enter a valid number, e.g. node kirana_stock.js 10'
    );
    process.exit(1);
  }
  lowStockLimit = parsedLimit;
}

// Question 3: Schedule the reorder message after 2000 ms BEFORE the stock report lines
// Uses a plain function (no promises or async/await)
setTimeout(function () {
  console.log("Supplier reorder list ready");
}, 2000);

// Question 1 & 2: Print items with quantity below the low-stock limit and calculate total stock value
console.log("\n--- Apna Kirana Store: Low-Stock Report (Below " + lowStockLimit + ") ---");

let totalStockValue = 0;
let lowStockCount = 0;

for (let i = 0; i < kiranaStock.length; i++) {
  const item = kiranaStock[i];
  const itemValue = item.quantity * item.price;
  totalStockValue += itemValue;

  if (item.quantity < lowStockLimit) {
    lowStockCount++;
    console.log(
      lowStockCount +
        ". " +
        item.name +
        " | Qty: " +
        item.quantity +
        " | Price: ₹" +
        item.price +
        " | Value: ₹" +
        itemValue
    );
  }
}

if (lowStockCount === 0) {
  console.log("No items found below quantity " + lowStockLimit + ".");
}

console.log("---------------------------------------------------------------");
console.log("Total Store Stock Value (all items, qty x price): ₹" + totalStockValue);

/*
Full Output (node kirana_stock.js):

Node Version: v24.16.0 | Platform: win32

--- Apna Kirana Store: Low-Stock Report (Below 10) ---
1. Basmati Rice (1kg) | Qty: 4 | Price: ₹120 | Value: ₹480
2. Toor Dal (1kg) | Qty: 8 | Price: ₹150 | Value: ₹1200
3. Mustard Oil (1L) | Qty: 3 | Price: ₹180 | Value: ₹540
4. Sugar (1kg) | Qty: 7 | Price: ₹48 | Value: ₹336
5. Tea Powder (250g) | Qty: 2 | Price: ₹135 | Value: ₹270
6. Desi Ghee (500ml) | Qty: 6 | Price: ₹320 | Value: ₹1920
---------------------------------------------------------------
Total Store Stock Value (all items, qty x price): ₹10426
Supplier reorder list ready
*/
