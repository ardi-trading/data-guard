import unittest
import engine as e


class Validation(unittest.TestCase):
    def test_clean(self):
        self.assertFalse(any(x["flags"] for x in e.validate(e.stream(False))))

    def test_causality(self):
        rows = e.stream(True)
        out = e.validate(rows)
        self.assertGreaterEqual(len(set(s for x in out for s in x["flags"])), 8)
        for i, x in enumerate(out):
            self.assertEqual(x, e.validate(rows[: i + 1])[-1])
            for j in x["links"].values():
                self.assertLess(j, i)
                self.assertLessEqual(out[j]["utc"], x["utc"])

    def test_exact_age_and_late_arrival(self):
        raw = e.stream(False)
        events = e.validate([raw[0], raw[5], raw[8], raw[3]])
        self.assertNotIn("stale quote", events[1]["flags"])
        self.assertIn("stale quote", events[2]["flags"])
        self.assertEqual(events[2]["links"]["quote"], 0)

    def test_extension(self):
        rows = e.mixed()
        self.assertIn("invalid quote", rows[7]["flags"])
        self.assertEqual(rows[11]["links"]["quote"], 1)
        for x in rows:
            for j in x["links"].values():
                if j is not None:
                    self.assertLess(j, x["seq"])
                    self.assertEqual(
                        rows[j]["row"]["instrument"], x["row"]["instrument"]
                    )
