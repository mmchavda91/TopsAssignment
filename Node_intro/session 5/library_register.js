const fs = require("fs");
const path = require("path");

const DEFAULT_BOOKS_PATH = path.join(__dirname, "books.json");

/**
 * Custom error class for library domain validation errors (Question 2).
 */
class LibraryError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "LibraryError";
    this.code = code;
  }
}

/**
 * Question 1: Reads and parses books.json, logging err.name and err.message on failure.
 */
function loadBooks(filePath) {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.log("loadBooks error ->", err.name + ":", err.message);
    throw err;
  }
}

/**
 * Question 2: Reduces copies of a book by 1 or throws LibraryError for invalid requests.
 */
function issueBook(books, id, memberName) {
  if (typeof memberName !== "string" || memberName.trim() === "") {
    throw new LibraryError("Member name cannot be empty.", "EMPTY_MEMBER_NAME");
  }

  const book = books.find(function (item) {
    return item.id === id;
  });

  if (!book) {
    throw new LibraryError("Book with id " + id + " was not found.", "BOOK_NOT_FOUND");
  }

  if (book.copies <= 0) {
    throw new LibraryError('No copies left for "' + book.title + '".', "NO_COPIES_LEFT");
  }

  book.copies -= 1;
  return book;
}

/**
 * Question 3: Saves books array as readable JSON using fs.promises.writeFile.
 */
async function saveBooks(books, filePath) {
  const jsonText = JSON.stringify(books, null, 2) + "\n";
  await fs.promises.writeFile(filePath, jsonText, "utf8");
}

/**
 * Question 4: Unified request handler that never throws; returns { ok: true, data }
 * or { ok: false, code, message }.
 */
async function handleRequest(action, payload) {
  try {
    const dataPayload = payload || {};
    const filePath = dataPayload.filePath || DEFAULT_BOOKS_PATH;

    switch (action) {
      case "list": {
        const books = loadBooks(filePath);
        return { ok: true, data: books };
      }

      case "issue": {
        const books = loadBooks(filePath);
        const issued = issueBook(books, dataPayload.id, dataPayload.memberName);
        return { ok: true, data: issued };
      }

      case "save": {
        const booksToSave = dataPayload.books;
        if (!Array.isArray(booksToSave)) {
          throw new LibraryError("Books list must be an array.", "INVALID_BOOKS_DATA");
        }
        await saveBooks(booksToSave, filePath);
        return { ok: true, data: { filePath: filePath, savedCount: booksToSave.length } };
      }

      default:
        throw new LibraryError('Unknown action "' + action + '".', "UNKNOWN_ACTION");
    }
  } catch (err) {
    return {
      ok: false,
      code: err.code || err.name || "UNKNOWN_ERROR",
      message: err.message
    };
  }
}

/**
 * Runs demonstrations and tests for Questions 1, 2, 3, and 4.
 */
async function runDemo() {
  console.log("=== Q1: loadBooks Tests ===");

  // 1a. Good file
  let loadedBooks = [];
  try {
    loadedBooks = loadBooks(DEFAULT_BOOKS_PATH);
    console.log("Loaded books count:", loadedBooks.length);
  } catch (err) {
    console.log("Unexpected failure:", err.message);
  }

  // 1b. Missing / renamed file (ENOENT)
  try {
    loadBooks(path.join(__dirname, "books_renamed.json"));
  } catch (err) {
    console.log("Missing file code:", err.code);
  }

  // 1c. File with one comma deleted (SyntaxError)
  const brokenPath = path.join(__dirname, "books_broken_temp.json");
  try {
    const validRaw = fs.readFileSync(DEFAULT_BOOKS_PATH, "utf8");
    const brokenRaw = validRaw.replace('",\n    "author":', '"\n    "author":');
    fs.writeFileSync(brokenPath, brokenRaw, "utf8");
    loadBooks(brokenPath);
  } catch (err) {
    // Error details already printed by loadBooks
  } finally {
    if (fs.existsSync(brokenPath)) {
      fs.unlinkSync(brokenPath);
    }
  }

  console.log("\n=== Q2: issueBook & LibraryError Tests ===");
  const testBooks = JSON.parse(JSON.stringify(loadedBooks));
  const issueTests = [
    { label: "Valid issue (id 1)", id: 1, member: "Aarav" },
    { label: "Unknown id (id 99)", id: 99, member: "Meera" },
    { label: "Zero copies (id 6)", id: 6, member: "Rohan" },
    { label: "Empty member name", id: 2, member: "   " }
  ];

  for (let i = 0; i < issueTests.length; i++) {
    const t = issueTests[i];
    try {
      const updated = issueBook(testBooks, t.id, t.member);
      console.log(t.label + " -> Issued:", updated.title, "| Remaining copies:", updated.copies);
    } catch (err) {
      if (err instanceof LibraryError) {
        console.log(t.label + " -> LibraryError (" + err.code + "):", err.message);
      } else {
        throw err;
      }
    }
  }

  console.log("\n=== Q3: saveBooks with try/catch/finally Tests ===");
  const savePaths = [
    { label: "Valid path", target: path.join(__dirname, "books_backup_test.json") },
    { label: "Missing folder path", target: path.join(__dirname, "data", "missing", "books.json") }
  ];

  for (let i = 0; i < savePaths.length; i++) {
    const s = savePaths[i];
    try {
      await saveBooks(loadedBooks, s.target);
      console.log(s.label + " -> Saved successfully to", s.target);
    } catch (err) {
      console.log(s.label + " -> Could not save (" + (err.code || err.name) + "):", err.message);
    } finally {
      console.log("Save attempt finished");
    }
  }

  // Clean up Q3 backup test file so workspace stays tidy
  const backupTestPath = path.join(__dirname, "books_backup_test.json");
  if (fs.existsSync(backupTestPath)) {
    fs.unlinkSync(backupTestPath);
  }

  console.log("\n=== Q4: handleRequest (6 calls) ===");
  const requests = [
    { label: "1. list (valid)", action: "list", payload: {} },
    { label: "2. issue (valid)", action: "issue", payload: { id: 3, memberName: "Kavya" } },
    {
      label: "3. save (valid)",
      action: "save",
      payload: { books: loadedBooks, filePath: DEFAULT_BOOKS_PATH }
    },
    { label: "4. unknown action", action: "remove", payload: {} },
    { label: "5. issue (missing id 99)", action: "issue", payload: { id: 99, memberName: "Dev" } },
    {
      label: "6. save (bad path)",
      action: "save",
      payload: {
        books: loadedBooks,
        filePath: path.join(__dirname, "data", "missing", "books.json")
      }
    }
  ];

  for (let i = 0; i < requests.length; i++) {
    const reqItem = requests[i];
    const res = await handleRequest(reqItem.action, reqItem.payload);
    console.log(reqItem.label + " ->", res);
  }
}

runDemo();

/*
Output (node library_register.js):

=== Q1: loadBooks Tests ===
Loaded books count: 6
loadBooks error -> Error: ENOENT: no such file or directory, open 'C:\Users\Mamta\OneDrive\TopsAssignment\Node_intro\session 5\books_renamed.json'
Missing file code: ENOENT
loadBooks error -> SyntaxError: Expected ',' or '}' after property value in JSON at position 48 (line 5 column 5)

=== Q2: issueBook & LibraryError Tests ===
Valid issue (id 1) -> Issued: The Guide | Remaining copies: 3
Unknown id (id 99) -> LibraryError (BOOK_NOT_FOUND): Book with id 99 was not found.
Zero copies (id 6) -> LibraryError (NO_COPIES_LEFT): No copies left for "Samskara".
Empty member name -> LibraryError (EMPTY_MEMBER_NAME): Member name cannot be empty.

=== Q3: saveBooks with try/catch/finally Tests ===
Valid path -> Saved successfully to C:\Users\Mamta\OneDrive\TopsAssignment\Node_intro\session 5\books_backup_test.json
Save attempt finished
Missing folder path -> Could not save (ENOENT): ENOENT: no such file or directory, open 'C:\Users\Mamta\OneDrive\TopsAssignment\Node_intro\session 5\data\missing\books.json'
Save attempt finished

=== Q4: handleRequest (6 calls) ===
1. list (valid) -> {
  ok: true,
  data: [
    {
      id: 1,
      title: 'The Guide',
      author: 'R. K. Narayan',
      copies: 4,
      branchCity: 'Ahmedabad'
    },
    {
      id: 2,
      title: 'Godaan',
      author: 'Munshi Premchand',
      copies: 3,
      branchCity: 'Lucknow'
    },
    {
      id: 3,
      title: 'Wings of Fire',
      author: 'A. P. J. Abdul Kalam',
      copies: 5,
      branchCity: 'Chennai'
    },
    {
      id: 4,
      title: 'Train to Pakistan',
      author: 'Khushwant Singh',
      copies: 2,
      branchCity: 'Delhi'
    },
    {
      id: 5,
      title: 'Gitanjali',
      author: 'Rabindranath Tagore',
      copies: 6,
      branchCity: 'Kolkata'
    },
    {
      id: 6,
      title: 'Samskara',
      author: 'U. R. Ananthamurthy',
      copies: 0,
      branchCity: 'Bengaluru'
    }
  ]
}
2. issue (valid) -> {
  ok: true,
  data: {
    id: 3,
    title: 'Wings of Fire',
    author: 'A. P. J. Abdul Kalam',
    copies: 4,
    branchCity: 'Chennai'
  }
}
3. save (valid) -> {
  ok: true,
  data: {
    filePath: 'C:\\Users\\Mamta\\OneDrive\\TopsAssignment\\Node_intro\\session 5\\books.json',
    savedCount: 6
  }
}
4. unknown action -> {
  ok: false,
  code: 'UNKNOWN_ACTION',
  message: 'Unknown action "remove".'
}
5. issue (missing id 99) -> {
  ok: false,
  code: 'BOOK_NOT_FOUND',
  message: 'Book with id 99 was not found.'
}
6. save (bad path) -> {
  ok: false,
  code: 'ENOENT',
  message: "ENOENT: no such file or directory, open 'C:\\Users\\Mamta\\OneDrive\\TopsAssignment\\Node_intro\\session 5\\data\\missing\\books.json'"
}
*/
