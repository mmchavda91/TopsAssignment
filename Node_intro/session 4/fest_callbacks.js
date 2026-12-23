const fs = require("fs");
const path = require("path");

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

// Question 1: Nested callbacks only (no promises, no async/await)
fs.readFile(workshopsPath, "utf8", function (err, workshopsData) {
  if (err) {
    console.log("Error reading workshops.txt:", err.message);
    return;
  }

  fs.readFile(participantsPath, "utf8", function (err, participantsData) {
    if (err) {
      console.log("Error reading participants.txt:", err.message);
      return;
    }

    fs.readFile(feesPath, "utf8", function (err, feesData) {
      if (err) {
        console.log("Error reading fees.txt:", err.message);
        return;
      }

      console.log("workshops.txt lines:", countLines(workshopsData));
      console.log("participants.txt lines:", countLines(participantsData));
      console.log("fees.txt lines:", countLines(feesData));
    });
  });
});

/*
Output (node fest_callbacks.js):

workshops.txt lines: 5
participants.txt lines: 5
fees.txt lines: 5
*/
