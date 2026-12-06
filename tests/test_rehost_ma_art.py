"""Rehosting a restored copy must never alter the original project or media bytes."""
import tempfile
import unittest
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from rehost_ma_art import OLD, STATIC, changes, new_origin, rewrite_media_origins


class RehostTests(unittest.TestCase):
    def test_strict_https_origin(self):
        self.assertEqual(new_origin("https://assets.example.org/"), "https://assets.example.org")
        for item in ("http://assets.example.org", "https://kaptain.stream", "https://art.kaptain.stream",
                     "https://user:pass@assets.example.org", "https://assets.example.org/path",
                     "https://assets.example.org/?q=1"):
            with self.subTest(item=item), self.assertRaises(ValueError):
                new_origin(item)

    def test_recovered_copy_preserves_relative_media_paths(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root/"collections").mkdir()
            (root/"index.html").write_text('<img src="'+OLD+'/media/a.webp">')
            (root/"collections/database.js").write_text(
                'window.NUVIO_DATABASE=[{"image":"'+OLD+'/media/source.gifv"}];')
            (root/"collections/logo.png").write_bytes(b"\x00\xffPRIVATE-MEDIA-UNCHANGED")
            found = changes(root, "https://images.example.org")
            self.assertEqual(sum(n for _, n in found), 2)
            for path, _ in found:
                path.write_bytes(rewrite_media_origins(path.read_bytes(), "https://images.example.org")[0])
            self.assertIn("/media/source.gifv", (root/"collections/database.js").read_text())
            self.assertNotIn(OLD, (root/"index.html").read_text())
            self.assertEqual((root/"collections/logo.png").read_bytes(),
                             b"\x00\xffPRIVATE-MEDIA-UNCHANGED")


    def test_static_migration_and_legacy_links_rehost_together(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root/"collections").mkdir()
            (root/"scripts").mkdir()
            (root/"docs").mkdir()
            (root/"index.html").write_text('<img src="'+STATIC+'/media/source.webp">')
            (root/"collections/database.js").write_text(
                '["'+STATIC+'/media/source.gifv","'+OLD+'/media/older.png",'
                '"'+STATIC+'.example.org/media/unrelated.png",'
                '"'+OLD+'@example.org/media/unrelated.png"]')
            (root/"custom-folders.js").write_text(
                "const hosts=['"+OLD.split("//")[1]+"','"+STATIC.split("//")[1]+"'];")
            (root/"scripts/ma-art-url.mjs").write_text(
                'const legacy="'+OLD+'/";const current="'+STATIC+'/";')
            (root/"docs/example.json").write_text('["'+STATIC+'/media/docs.png"]')
            target = "https://images.example.org"
            script = Path(__file__).resolve().parents[1]/"scripts/rehost_ma_art.py"
            plan = subprocess.run([sys.executable,str(script),"--root",str(root),"--new-origin",target],
                                  check=True,capture_output=True,text=True)
            self.assertIn("url_references=7",plan.stdout)
            self.assertIn(STATIC,(root/"index.html").read_text())
            subprocess.run([sys.executable,str(script),"--root",str(root),"--new-origin",target,"--apply"],
                           check=True,capture_output=True,text=True)
            body = (root/"collections/database.js").read_text()
            self.assertIn(target+"/media/source.gifv",body)
            self.assertIn(target+"/media/older.png",body)
            self.assertIn(STATIC+".example.org/media/unrelated.png",body)
            self.assertIn(OLD+"@example.org/media/unrelated.png",body)
            self.assertEqual((root/"custom-folders.js").read_text(),
                             "const hosts=['images.example.org','images.example.org'];")
            self.assertNotIn(STATIC,(root/"scripts/ma-art-url.mjs").read_text())
            self.assertIn(target+"/",(root/"scripts/ma-art-url.mjs").read_text())
            self.assertIn(STATIC,(root/"docs/example.json").read_text())


if __name__ == "__main__":
    unittest.main()
