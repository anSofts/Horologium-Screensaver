"""Reproducible Linux executable archive. Python >= 3.9, stdlib only."""
import gzip
import io
from pathlib import Path
import subprocess
import sys
import tarfile
import zipfile


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def build(output, html):
    output.mkdir(parents=True, exist_ok=True)
    executable = output / "horologium"
    with executable.open("wb") as file:
        file.write(b"#!/usr/bin/python3 -I\n")
        with zipfile.ZipFile(file, "w") as package:
            package.writestr(zipfile.ZipInfo("__main__.py"), (HERE / "host.py").read_bytes())
            package.writestr(zipfile.ZipInfo("index.html"), html)
    executable.chmod(0o755)
    subprocess.run([sys.executable, "-I", str(executable), "--check"], check=True)
    archive = output / "Horologium-Linux.tar.gz"
    with archive.open("wb") as file, gzip.GzipFile(
        filename="", mode="wb", fileobj=file, mtime=0
    ) as stream, tarfile.open(fileobj=stream, mode="w") as tar:
        for path in (executable, HERE / "README.md", ROOT / "LICENSE", ROOT / "NOTICE", ROOT / "THIRD_PARTY_NOTICES.md"):
            info = tarfile.TarInfo("Horologium-Linux/" + path.name)
            data = path.read_bytes()
            info.size = len(data)
            info.mode = 0o755 if path == executable else 0o644
            tar.addfile(info, io.BytesIO(data))
    return archive


if __name__ == "__main__":
    print(build(HERE / "dist", (ROOT / "dist-saver/index.html").read_bytes()))
