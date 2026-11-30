export const labs = {
  1: ['Python', 'Normalize the email so the test passes.', 'value = "  HELLO@example.com  "\nprint(value)', 'hello@example.com'],
  2: ['Python', 'Parse the quoted CSV correctly. Print the first company name.', 'import csv\nrows = ["company,email", \'"North, Inc.",sales@example.com\']\nprint(rows[1].split(",")[0])', 'North, Inc.'],
  3: ['JavaScript', 'Preserve a score of zero. Replace the defaulting operator.', 'const lead = { score: 0 };\nconsole.log(lead.score || 50);', '0'],
  4: ['Python', 'Combine the contacts from both pages, then print the IDs.', 'pages = [{"ids": [1, 2]}, {"ids": [3]}]\nprint(pages[0]["ids"])', '[1, 2, 3]'],
  5: ['Python + SQLite', 'Change the count to ignore NULL lead IDs.', 'import sqlite3\ndb = sqlite3.connect(":memory:")\ndb.executescript("CREATE TABLE accounts(id); CREATE TABLE leads(id, account); INSERT INTO accounts VALUES(1);")\nprint(db.execute("SELECT COUNT(*) FROM accounts LEFT JOIN leads ON accounts.id = leads.account").fetchone()[0])', '0'],
  7: ['JavaScript', 'Count unique event IDs to simulate replay-safe acceptance.', 'const events = ["evt1", "evt2", "evt1"];\nconsole.log(events.length);', '2'],
  9: ['JavaScript', 'Print partial when a GraphQL response contains both data and errors.', 'const response = {data:{orders:[]},errors:[{message:"Totals unavailable"}]};\nconsole.log(response.data ? "success" : "failure");', 'partial'],
  14: ['Python', 'Reject labels outside the allowed routing states.', 'payload = {"route": "send_everywhere"}\nallowed = {"sales", "support", "review"}\nprint("accept")', 'reject'],
  17: ['Python', 'Fix the function so its missing-email regression assertion passes.', 'def has_email(payload):\n    return bool(payload["contact"]["email"])\n\nassert not has_email({"contact": {}})\nprint("pass")', 'pass'],
  18: ['JavaScript', 'Retry only the transient status. Print the retryable status code.', 'const responses = [422, 429];\nconsole.log(responses.join(","));', '429'],
};
