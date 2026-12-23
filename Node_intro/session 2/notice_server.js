const http = require("http");

const PORT = 3000;
const SOCIETY_NAME = "Gulmohar Residency, Ahmedabad";

// 5 fictional society notices (Question 2)
const notices = [
  {
    id: 1,
    title: "Monthly maintenance of ₹1,850 due by 10th",
    date: "2026-12-20",
    block: "A"
  },
  {
    id: 2,
    title: "Overhead water tank cleaning scheduled at 9 AM",
    date: "2026-12-21",
    block: "B"
  },
  {
    id: 3,
    title: "Diwali cultural fund contribution of ₹500 per flat",
    date: "2026-12-22",
    block: "C"
  },
  {
    id: 4,
    title: "Basement parking sticker renewal for Block A residents",
    date: "2026-12-22",
    block: "A"
  },
  {
    id: 5,
    title: "Lift maintenance work in Block B from 2 PM to 4 PM",
    date: "2026-12-23",
    block: "B"
  }
];

/**
 * Formats the current local time as HH:MM:SS for request logs.
 */
function getCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return hours + ":" + minutes + ":" + seconds;
}

/**
 * Helper function that sends the HTTP response and prints one log line (Question 4).
 */
function sendResponse(req, res, statusCode, contentType, body) {
  res.writeHead(statusCode, { "Content-Type": contentType });
  res.end(body);
  console.log(getCurrentTime() + " " + req.method + " " + req.url + " " + statusCode);
}

const server = http.createServer(function (req, res) {
  const parsedUrl = new URL(req.url, "http://localhost:" + PORT);
  const pathname = parsedUrl.pathname;

  // Ignore browser favicon requests
  if (pathname === "/favicon.ico") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && pathname === "/") {
    sendResponse(
      req,
      res,
      200,
      "text/plain; charset=utf-8",
      "Welcome to " + SOCIETY_NAME + " Notice Board"
    );
    return;
  }

  if (req.method === "GET" && pathname === "/notices") {
    const blockFilter = parsedUrl.searchParams.get("block");
    let result = notices;

    if (blockFilter !== null && blockFilter.trim() !== "") {
      const targetBlock = blockFilter.trim().toUpperCase();
      result = notices.filter(function (notice) {
        return notice.block.toUpperCase() === targetBlock;
      });
    }

    sendResponse(req, res, 200, "application/json", JSON.stringify(result, null, 2));
    return;
  }

  sendResponse(req, res, 404, "text/plain; charset=utf-8", "Notice not found");
});

server.listen(PORT, function () {
  console.log("Server running on port " + PORT);
});

/*
Request Log Lines (tested /, /notices, /notices?block=A, and /missing):

Server running on port 3000
18:38:33 GET / 200
18:38:33 GET /notices 200
18:38:33 GET /notices?block=A 200
18:38:33 GET /missing 404
*/
