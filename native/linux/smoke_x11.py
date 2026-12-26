"""Run as an ordinary Linux user in Xvfb. No locker or desktop settings needed."""
import os
from pathlib import Path
import subprocess
import tempfile
import time
import gi

gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
gi.require_version("GdkX11", "3.0")
from gi.repository import Gdk, GdkX11, Gtk


def wait_frame(window, child, width, height):
    deadline = time.monotonic() + 20
    while time.monotonic() < deadline:
        if child.poll() is not None:
            raise RuntimeError(f"Child exited with {child.returncode}")
        while Gtk.events_pending():
            Gtk.main_iteration()
        tree = subprocess.check_output(["xwininfo", "-id", hex(window.get_xid()),
                                        "-children"], text=True)
        if f"{width}x{height}+0+0" in tree:
            image = Gdk.pixbuf_get_from_window(window, 0, 0, width, height)
            channel = image.get_pixels()[::image.get_n_channels()]
            if min(channel) < 20 and max(channel) > 160:
                return
        time.sleep(0.25)
    raise RuntimeError(f"No contrasting frame embedded at {width}x{height}\n{tree}")


if not isinstance(Gdk.Display.get_default(), GdkX11.X11Display):
    raise SystemExit("Use Xvfb")
parent = Gtk.Window()
parent.set_default_size(600, 400)
parent.show_all()
parent.get_display().sync()
binary = Path(__file__).resolve().parent / "dist/horologium"
with tempfile.TemporaryDirectory() as config:
    env = dict(os.environ, XDG_CONFIG_HOME=config,
               XSCREENSAVER_WINDOW=hex(parent.get_window().get_xid()))
    child = subprocess.Popen([str(binary), "-root"], env=env)
    try:
        wait_frame(parent.get_window(), child, 600, 400)
        parent.resize(420, 300)
        wait_frame(parent.get_window(), child, 420, 300)
    finally:
        child.terminate()
        child.wait(timeout=5)
        parent.destroy()
    if child.returncode:
        raise RuntimeError(f"Unexpected exit status {child.returncode}")
print("Embedded, painted, resized, exited")
