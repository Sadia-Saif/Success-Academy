// Reference implementations use only synthetic data and the Python standard library.
export const capstones = {
  11: {
    file: 'crm_intake.py',
    description: 'Run python crm_intake.py. Then replace the simulated contact table with a database-backed CRM adapter and repeat the same tests.',
    code: `import sqlite3
import unittest


def setup():
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE deliveries (event_id TEXT PRIMARY KEY);
        CREATE TABLE contacts (email TEXT PRIMARY KEY);
    """)
    return db


def ingest(db, event):
    event_id = event.get("id")
    email = event.get("email")
    if not isinstance(event_id, str) or not event_id.strip():
        return "review"
    if not isinstance(email, str) or "@" not in email:
        return "review"
    if event.get("opted_in") is not True:
        return "skipped"
    with db:
        accepted = db.execute(
            "INSERT OR IGNORE INTO deliveries VALUES (?)", (event_id,)
        ).rowcount
        if not accepted:
            return "duplicate"
        db.execute("INSERT OR IGNORE INTO contacts VALUES (?)", (email.strip().lower(),))
    return "accepted"


class IntakeTests(unittest.TestCase):
    def setUp(self):
        self.db = setup()
        self.addCleanup(self.db.close)
        self.event = {"id": "E-1", "email": " Demo@example.com ", "opted_in": True}

    def test_replay_creates_one_contact(self):
        self.assertEqual(ingest(self.db, self.event), "accepted")
        self.assertEqual(ingest(self.db, self.event), "duplicate")
        self.assertEqual(self.db.execute("SELECT email FROM contacts").fetchall(),
                         [("demo@example.com",)])

    def test_invalid_and_opted_out_are_not_written(self):
        self.assertEqual(ingest(self.db, {"id": "E-2"}), "review")
        self.assertEqual(ingest(self.db, {**self.event, "opted_in": False}), "skipped")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM contacts").fetchone()[0], 0)


if __name__ == "__main__":
    unittest.main()
`,
  },
  17: {
    file: 'qualification_contract.py',
    description: 'Run python qualification_contract.py. Adapt qualify as the validation and routing contract behind a local POST endpoint.',
    code: `import unittest


def qualify(body):
    if not isinstance(body, dict):
        return 422, {"error": "Expected an object"}
    email = body.get("email")
    score = body.get("score")
    if not isinstance(email, str) or "@" not in email:
        return 422, {"error": "Invalid email"}
    if type(score) is not int or not 0 <= score <= 100:
        return 422, {"error": "Score must be an integer from 0 to 100"}
    return 200, {"route": "sales" if score >= 70 else "review"}


class QualificationTests(unittest.TestCase):
    def test_valid_score_boundaries(self):
        for score, route in [(0, "review"), (69, "review"), (70, "sales"), (100, "sales")]:
            with self.subTest(score=score):
                self.assertEqual(qualify({"email": "demo@example.com", "score": score}),
                                 (200, {"route": route}))

    def test_type_errors(self):
        for score in [-1, 101, True, "70", None]:
            with self.subTest(score=score):
                self.assertEqual(qualify({"email": "demo@example.com", "score": score})[0], 422)

    def test_missing_email(self):
        self.assertEqual(qualify({"score": 90})[0], 422)


if __name__ == "__main__":
    unittest.main()
`,
  },
  28: {
    file: 'grounded_assistant.py',
    description: 'Run python grounded_assistant.py. Start with the deterministic baseline, then compare a vector retriever against the same labeled queries.',
    code: `import unittest


POLICIES = [
    {"id": "hours-v1", "topic": "hours", "current": False, "text": "Closed Fridays."},
    {"id": "hours-v2", "topic": "hours", "current": True, "text": "Open Fridays."},
    {"id": "returns-v1", "topic": "returns", "current": True, "text": "Returns within 30 days."},
]


def answer(topic, policies):
    normalized = topic.strip().lower()
    matches = [row for row in policies if row["current"] and row["topic"] == normalized]
    if len(matches) != 1:
        return {"status": "abstain", "citation": None}
    match = matches[0]
    return {"status": "cited", "citation": match["id"], "text": match["text"]}


class GroundingTests(unittest.TestCase):
    def test_cites_current_policy(self):
        self.assertEqual(answer(" Hours ", POLICIES), {
            "status": "cited", "citation": "hours-v2", "text": "Open Fridays."
        })

    def test_abstains_without_evidence(self):
        self.assertEqual(answer("warranty", POLICIES),
                         {"status": "abstain", "citation": None})

    def test_abstains_with_conflicting_current_evidence(self):
        conflict = {"id": "hours-v3", "topic": "hours", "current": True, "text": "Closed Fridays."}
        self.assertEqual(answer("hours", [*POLICIES, conflict])["status"], "abstain")


if __name__ == "__main__":
    unittest.main()
`,
  },
};
