

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";

// =============================
// INTERNAL STATE (DO NOT MODIFY)
// =============================

const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};

// =============================
// OUTPUTS FORMAT (DO NOT MODIFY)
// =============================

function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`
  );
}

function logSummary() {
  const failed = results.filter(r => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
    `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
    `|TYPE=${coverageTracker.TYPE}` +
    `|REQUIRED=${coverageTracker.REQUIRED}` +
    `|BOUNDARY=${coverageTracker.BOUNDARY}` +
    `|LENGTH=${coverageTracker.LENGTH}` +
    `|TEMPORAL=${coverageTracker.TEMPORAL}` +
    `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
    `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
    `|IMMUTABLE=${coverageTracker.IMMUTABLE}`
  );
}

// =============================
// HTTP HELPER
// =============================

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// =============================
// TEST REGISTRATION FUNCTION
// =============================

async function test({ id, name, method, path, expected, body, tags }) {

  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  // treat missing or invalid tags as []
  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach(tag => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

function makeValidBook(id) {
  return {
    id,
    title: "Valid Title",
    author: "Valid Author",
    year: 2020,
    genre: "Fiction",
    summary: "Valid summary text that satisfies the minimum length rule.",
    price: "9.99"
  };
}

function makeValidUpdate() {
  return {
    title: "Updated Title",
    author: "Updated Author",
    year: 2021,
    genre: "Fiction",
    summary: "Updated summary text that still satisfies the minimum length rule.",
    price: "10.50"
  };
}

// =============================
// REQUIRED BASE TESTS (DO NOT REMOVE)
// =============================

async function run() {

  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // ---- T01 Valid CREATE ----
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  // ---- T02 Duplicate ID ----
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"]
  });

  // ---- T03 Immutable ID ----
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"]
  });

  // ---- T04 Unknown field CREATE ----
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now()+1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"]
  });

  // ---- T05 Unknown field UPDATE ----
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"]
  });

  // =====================================
  // ADDITIONAL TESTS (student-authored)
  // =====================================

  // ---- T06 REQUIRED - missing title on CREATE ----
  await test({
    id: "T06",
    name: "Missing title on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: (() => { const b = makeValidBook(`${uniqueId}-r1`); delete b.title; return b; })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // ---- T07 REQUIRED - missing price on CREATE ----
  await test({
    id: "T07",
    name: "Missing price on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: (() => { const b = makeValidBook(`${uniqueId}-r2`); delete b.price; return b; })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // ---- T08 LENGTH - empty-string author on UPDATE ----
  await test({
    id: "T08",
    name: "Empty author string on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), author: "" },
    tags: ["UPDATE_FAIL", "LENGTH"]
  });

  // ---- T09 TYPE - non-numeric year on CREATE ----
  await test({
    id: "T09",
    name: "Non-numeric year on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r3`), year: "twenty-twenty" },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  // ---- T10 TYPE - malformed price string on CREATE ----
  await test({
    id: "T10",
    name: "Malformed price string on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r4`), price: "not-a-price" },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  // ---- T11 TYPE - invalid id format on CREATE ----
  await test({
    id: "T11",
    name: "Invalid id format on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: makeValidBook("bad id!"),
    tags: ["CREATE_FAIL", "TYPE"]
  });

  // ---- T12 TYPE - invalid genre on UPDATE ----
  await test({
    id: "T12",
    name: "Invalid genre on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), genre: "Not A Real Genre" },
    tags: ["UPDATE_FAIL", "TYPE"]
  });

  // ---- T13 BOUNDARY - year just below minimum (1449) on CREATE ----
  await test({
    id: "T13",
    name: "Year below minimum boundary on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r5`), year: 1449 },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // ---- T14 BOUNDARY - year exactly at minimum (1450) on CREATE succeeds ----
  await test({
    id: "T14",
    name: "Year at minimum boundary on create (valid)",
    method: "POST",
    path: createPath,
    expected: 201,
    body: { ...makeValidBook(`${uniqueId}-r6`), year: 1450 },
    tags: ["BOUNDARY"]
  });

  // ---- T15 BOUNDARY - price above maximum (100000.01) on CREATE ----
  await test({
    id: "T15",
    name: "Price above maximum boundary on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r7`), price: "100000.01" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // ---- T16 BOUNDARY - negative price on CREATE ----
  await test({
    id: "T16",
    name: "Negative price on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r8`), price: "-5.00" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // ---- T17 LENGTH - title over 200 chars on CREATE ----
  await test({
    id: "T17",
    name: "Title exceeds max length on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r9`), title: "x".repeat(201) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // ---- T18 LENGTH - summary under 20 chars on UPDATE ----
  await test({
    id: "T18",
    name: "Summary below min length on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), summary: "too short" },
    tags: ["UPDATE_FAIL", "LENGTH"]
  });

  // ---- T19 LENGTH - price with 3 decimal places on CREATE ----
  await test({
    id: "T19",
    name: "Price with 3 decimal places on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r10`), price: "9.999" },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // ---- T20 TEMPORAL - future year on CREATE ----
  await test({
    id: "T20",
    name: "Future year on create",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`${uniqueId}-r11`), year: new Date().getFullYear() + 5 },
    tags: ["CREATE_FAIL", "TEMPORAL"]
  });

  // ---- T21 TEMPORAL - future year on UPDATE ----
  await test({
    id: "T21",
    name: "Future year on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), year: new Date().getFullYear() + 10 },
    tags: ["UPDATE_FAIL", "TEMPORAL"]
  });

  // ---- T22 UPDATE_FAIL - update on a non-existent id ----
  await test({
    id: "T22",
    name: "Update on non-existent id",
    method: "PUT",
    path: updatePath(`${uniqueId}-does-not-exist`),
    expected: 404,
    body: makeValidUpdate(),
    tags: ["UPDATE_FAIL"]
  });

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch(err => {
  console.error("ERROR", err);
  process.exit(2);
});