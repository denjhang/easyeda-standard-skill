import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1] / "easyeda-standard" / "scripts"
sys.path.insert(0, str(SCRIPTS))
from compare_protel import compare, parse


class ProtelTest(unittest.TestCase):
    def test_reorder_rename_and_physical_change(self):
        before = "\ufeff[\r\nU1\r\nDIP\r\nX\r\n]\r\n(\nA \nU1-3\nU2-7\n)\n(\nB\nU1-2\nU2-5\n)"
        after = "[\nU1\nDIP\nY\n]\n(\nB\nU1-2\nU3-4\n)\n(\nC\nU2-7\nU1-3\n)"
        diff = compare(before, after)
        self.assertEqual(diff["renamedSameEndpoints"], [
            dict(old="A", new="C", pins=["U1-3", "U2-7"])])
        self.assertEqual(diff["changedAssignments"], [
            dict(pin="U2-5", old="B", new=None), dict(pin="U3-4", old=None, new="B")])
        self.assertEqual(diff["components"][0]["new"]["value"], "Y")

    def test_split_is_not_rename(self):
        diff = compare("(\nD\nU1-1\nU2-2\n)", "(\nD\nU1-1\n)\n(\nQ\nU2-2\n)")
        self.assertEqual(diff["renamedSameEndpoints"], [])
        self.assertEqual(diff["changedAssignments"], [dict(pin="U2-2", old="D", new="Q")])
        self.assertEqual(diff["after"]["singletons"], ["D", "Q"])

    def test_ambiguous_input(self):
        net = "(\nA\nU1-3\n)\n"
        for data in ["", "(\nA\nU1-3", "(\nA\n)\n", net+net,
                     net+"(\nB\nU1-3\n)", "(\nA\n?\n)", "(\nA\nU1-3\nU1-3\n)"]:
            with self.assertRaises(ValueError):
                parse(data)

    def test_exit_status(self):
        with tempfile.TemporaryDirectory() as d:
            a, b = Path(d)/"a.net", Path(d)/"b.net"
            a.write_text("(\nD\nU1-3\n)", encoding="utf-8")
            for text, status in [("(\nD\nU1-3\n)", 0), ("(\nQ\nU1-3\n)", 1), ("bad", 2)]:
                b.write_text(text, encoding="utf-8")
                run = subprocess.run([sys.executable, SCRIPTS/"compare_protel.py",
                                      a, b, "--expect-same"], capture_output=True)
                self.assertEqual(run.returncode, status, run.stderr)


if __name__ == "__main__":
    unittest.main()
