const fs = require("fs");
const path = require("path");
const util = require("util");

const readFilePromise = util.promisify(fs.readFile);

const workshopsPath = path.join(__dirname, "workshops.txt");
const participantsPath = path.join(__dirname, "participants.txt");
const feesPath = path.join(__dirname, "fees.txt");

/**
 * Counts non-empty lines in file text.
 */
function countLines(text) {
  return text
    .split("\n")
    .filter(function (line) {
      return line.trim() !== "";
    }).length;
}

// Variables declared above the flat .then() chain (Question 2: no nesting, no async/await)
let workshopsData;
let participantsData;

readFilePromise(workshopsPath, "utf8")
  .then(function (data) {
    workshopsData = data;
    return readFilePromise(participantsPath, "utf8");
  })
  .then(function (data) {
    participantsData = data;
    return readFilePromise(feesPath, "utf8");
  })
  .then(function (feesData) {
    console.log("workshops.txt lines:", countLines(workshopsData));
    console.log("participants.txt lines:", countLines(participantsData));
    console.log("fees.txt lines:", countLines(feesData));
  })
  .catch(function (err) {
    console.log("Error reading fest files:", err.message);
  });

/*
Output (node fest_promises.js — with all files present):

workshops.txt lines: 5
participants.txt lines: 5
fees.txt lines: 5

Output (after renaming fees.txt):

Error reading fest files: ENOENT: no such file or directory, open 'C:\Users\Mamta\OneDrive\TopsAssignment\Node_intro\session 4\fees.txt'
*/
