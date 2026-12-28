import contextlib
import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest
import zipfile

from build import build
from host import arguments, bootstrap, read_config, save_config, software, sparing


class HostTests(unittest.TestCase):
    def test_xid(self):
        env = {"XSCREENSAVER_WINDOW": "0x80201"}
        self.assertEqual(arguments([], env)[1], 0x80201)
        self.assertEqual(arguments(["-root"], env)[1], 0x80201)
        self.assertEqual(arguments(["-window-id", "097"], env)[1], 97)
        self.assertIsNone(arguments(["--fullscreen"], env)[1])
        self.assertIsNone(arguments(["--settings"], env)[1])
        self.assertIsNone(arguments([], {})[1])

    def test_invalid_xid_never_opens_fullscreen(self):
        with contextlib.redirect_stderr(io.StringIO()):
            for value in ("", "word", "0", "-1", "0x100000000"):
                with self.assertRaises(SystemExit):
                    arguments([], {"XSCREENSAVER_WINDOW": value})
            with self.assertRaises(SystemExit):
                arguments(["-root"], {})
            with self.assertRaises(SystemExit):
                arguments(["-window-id", "1"], {"XDG_SESSION_TYPE": "wayland"})

    def test_persistence(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "horologium/settings.json"
            self.assertEqual(read_config(path), {})
            save_config(path, '{"digital":true}')
            self.assertEqual(read_config(path), {"digital": True})
            self.assertEqual(path.stat().st_mode & 0o777, 0o600)
            for value in ("[]", "null", '{"size":NaN}', " " * 16385):
                with self.assertRaises(ValueError):
                    save_config(path, value)
            self.assertTrue(read_config(path)["digital"])
            save_config(path, '{"size":80}')
            self.assertEqual(read_config(path), {"size": 80})
            path.write_bytes(b"\xff")
            self.assertEqual(read_config(path), {})

    def test_injection_is_data(self):
        config = {"x": '</script>\u2028");throw(0)//', "__proto__": {"fake": True}}
        js = bootstrap(config, False, True)
        self.assertNotIn("</script>", js)
        data = json.loads(json.loads(js.removeprefix("window.horo=JSON.parse(").split(");if(!document")[0]))
        self.assertEqual(data, {"config": config, "secondary": True, "settings": False, "plain": True})
        js = bootstrap(config, True, False)
        data = json.loads(json.loads(js.removeprefix("window.horo=JSON.parse(").removesuffix(");")))
        self.assertEqual(data, {"config": config, "secondary": False, "settings": True, "plain": False})

    def test_software_rendering_is_tried_once(self):
        command, env = software(["./horologium", "--fullscreen"], {"HOME": "/x"})
        self.assertEqual(command[1:], ["-I", "./horologium", "--fullscreen"])
        self.assertEqual((env["HOME"], env["LIBGL_ALWAYS_SOFTWARE"]), ("/x", "1"))
        self.assertIsNone(software(["./horologium"], env))
        self.assertIsNone(software(["./horologium"], {"HOROLOGIUM_SOFTWARE": "0"}))
        self.assertEqual(sparing({"fps": 60, "size": 80}, env), {"fps": 15, "size": 80, "quality": "eco"})
        self.assertEqual(sparing({"fps": 60}, {}), {"fps": 60})

    def test_archive(self):
        with tempfile.TemporaryDirectory() as tmp:
            html = b"<!doctype html><script>window.test=1</script>"
            archive = build(Path(tmp), html)
            first = archive.read_bytes()
            self.assertEqual(first, build(Path(tmp), html).read_bytes())
            with tarfile.open(archive) as tar:
                info = tar.getmember("Horologium-Linux/horologium")
                self.assertEqual(info.mode, 0o755)
                with zipfile.ZipFile(io.BytesIO(tar.extractfile(info).read())) as executable:
                    self.assertEqual(executable.read("index.html"), html)


if __name__ == "__main__":
    unittest.main()
