"""Horologium Screensaver · GTK 3 / WebKitGTK 4.1. SPDX-License-Identifier: AGPL-3.0-only"""
import argparse
import datetime
import json
import os
from pathlib import Path
import signal
import sys
import tempfile
import zipfile


def arguments(argv, env):
    parser = argparse.ArgumentParser(description="Horologium Screensaver")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--settings", action="store_true", help="Configure preferences")
    mode.add_argument("--fullscreen", action="store_true", help="Standalone clock")
    mode.add_argument("--check", action="store_true", help="Verify embedded page only")
    mode.add_argument("-root", action="store_true", help="Require XSCREENSAVER_WINDOW")
    mode.add_argument("-window-id", "--window-id", help="X11 host window ID")
    opts = parser.parse_args(argv)
    xid = None
    if not (opts.settings or opts.fullscreen or opts.check):
        raw = opts.window_id if opts.window_id is not None else env.get("XSCREENSAVER_WINDOW")
        if raw is not None or opts.root:
            try:
                xid = int(raw, 16 if raw.lower().startswith("0x") else 10)
                if not 0 < xid <= 0xffffffff:
                    raise ValueError
            except (ValueError, AttributeError):
                parser.error("Provide a valid XSCREENSAVER_WINDOW or -window-id")
            if env.get("XDG_SESSION_TYPE", "").lower() == "wayland":
                parser.error("Use --fullscreen on Wayland")
    return opts, xid


def validate(text):
    if len(text) > 16384:
        raise ValueError("Invalid preferences size")
    config = json.loads(text)
    if not isinstance(config, dict):
        raise ValueError("Expected a JSON object")
    json.dumps(config, allow_nan=False)
    return config


def read_config(path):
    try:
        with path.open(encoding="utf-8") as file:
            return validate(file.read(16385))
    except (OSError, ValueError, RecursionError):
        return {}


def save_config(path, message):
    config = validate(message)
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    file = tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False)
    try:
        with file:
            json.dump(config, file)
        os.replace(file.name, path)
    finally:
        Path(file.name).unlink(missing_ok=True)


SOFTWARE = "HOROLOGIUM_SOFTWARE"


def software(argv, env):
    """Command and environment to start again with the graphics computed by the processor; None when that is already so, or refused."""
    if env.get(SOFTWARE) in ("0", "1") or env.get("LIBGL_ALWAYS_SOFTWARE"):
        return None
    return [sys.executable, "-I", *argv], dict(env, **{SOFTWARE: "1", "LIBGL_ALWAYS_SOFTWARE": "1"})


def sparing(config, env):
    """Without a graphics card every picture costs several cores: fewer pictures, one pixel per point."""
    return dict(config, quality="eco", fps=15) if env.get(SOFTWARE) == "1" else config


def bootstrap(config, settings, secondary):
    # Parse data as JSON, even for a hand-edited preferences file.
    state = {"config": config, "settings": settings, "secondary": secondary, "plain": not settings}
    data = json.dumps(json.dumps(state, allow_nan=False)).replace("<", "\\u003c")
    script = f"window.horo=JSON.parse({data});"
    if not settings:
        script += ("if(!document.createElement('canvas').getContext('webgl2'))"
                   "window.webkit.messageHandlers.graphics.postMessage('missing');")
    return script


def page():
    if zipfile.is_zipfile(sys.argv[0]):
        with zipfile.ZipFile(sys.argv[0]) as package:
            return package.read("index.html").decode()
    return (Path(__file__).resolve().parents[2] / "dist-saver/index.html").read_text(encoding="utf-8")


def main():
    args, xid = arguments(sys.argv[1:], os.environ)
    html = page()
    if args.check:
        if "<script" not in html or "</script>" not in html:
            raise SystemExit("Missing runtime")
        print("Horologium · embedded HTML OK ·", len(html.encode()), "bytes")
        return
    if xid:
        os.environ["GDK_BACKEND"] = "x11"
    try:
        import gi
        gi.require_version("Gtk", "3.0")
        gi.require_version("Gdk", "3.0")
        gi.require_version("WebKit2", "4.1")
        if xid:
            gi.require_version("GdkX11", "3.0")
            from gi.repository import GdkX11
        from gi.repository import Gdk, GLib, Gtk, WebKit2
    except (ImportError, ValueError) as error:
        raise SystemExit(f"{error}. Install GTK 3, PyGObject and WebKitGTK 4.1 (see README).")

    display = Gdk.Display.get_default()
    if not display:
        raise SystemExit("No graphical display")
    path = Path(GLib.get_user_config_dir()) / "horologium" / "settings.json"
    config = read_config(path)
    if not args.settings:
        config = sparing(config, os.environ)
    primary = display.get_primary_monitor() or display.get_monitor(0)
    context = WebKit2.WebContext.new_ephemeral()
    windows = []

    def quit_app(*_):
        if Gtk.main_level():
            Gtk.main_quit()
        return True

    def save(manager, result, window):
        try:
            save_config(path, result.get_js_value().to_string())
        except (ValueError, OSError, RecursionError) as error:
            dialog = Gtk.MessageDialog(transient_for=window, modal=True,
                                       message_type=Gtk.MessageType.ERROR,
                                       buttons=Gtk.ButtonsType.CLOSE, text=str(error))
            dialog.run()
            dialog.destroy()
            return
        quit_app()

    def missing(*_):
        # The card, or its driver, has no WebGL 2. The page goes on with its plain clock if this does not help either.
        again = software(sys.argv, os.environ)
        if again:
            print("No WebGL 2 on this graphics card: starting again with software rendering", file=sys.stderr, flush=True)
            os.execve(again[0][0], *again)

    def navigation(view, decision, kind):
        if kind == WebKit2.PolicyDecisionType.NEW_WINDOW_ACTION:
            decision.ignore()
            return True
        if kind == WebKit2.PolicyDecisionType.NAVIGATION_ACTION:
            if decision.get_navigation_action().get_request().get_uri() != "about:blank":
                decision.ignore()
                return True
        return False

    def show_backup(view, reason, window):
        # Survive loss of the whole WebKit child. WebGL loss is handled in the page.
        if args.settings:
            quit_app()
            return
        view.destroy()
        label = Gtk.Label()
        style = Gtk.CssProvider()
        style.load_from_data(b"label {background: black; color: white; font-weight: bold;}")
        label.get_style_context().add_provider(style, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION)

        def tick():
            width, height = window.get_size()
            size = max(6, min(width // 6, height // 2))
            now = datetime.datetime.now().strftime("%H:%M:%S")
            label.set_markup(f'<span size="{size * 768}">{now}</span>')
            return True

        window.add(label)
        tick()
        label.show()
        GLib.timeout_add(250, tick)

    def attach(window, parent):
        window.set_accept_focus(False)
        window.set_focus_on_map(False)
        window.realize()
        display.error_trap_push()
        window.get_window().reparent(parent, 0, 0)
        if display.error_trap_pop():
            raise SystemExit("Cannot embed X11 window")

        def resize():
            if parent.is_destroyed():
                quit_app()
                return False
            display.error_trap_push()
            _, _, width, height = parent.get_geometry()
            if display.error_trap_pop() or min(width, height) <= 0:
                quit_app()
                return False
            if tuple(window.get_size()) != (width, height):
                window.resize(width, height)
            return True

        if not resize():
            raise SystemExit("X11 target disappeared")
        GLib.timeout_add(500, resize)

    def create(index=None, parent=None):
        window = Gtk.Window(type=Gtk.WindowType.POPUP if parent else Gtk.WindowType.TOPLEVEL)
        windows.append(window)
        window.set_title("Horologium Screensaver")
        window.connect("destroy", quit_app)
        window.set_decorated(args.settings)
        if not args.settings:
            # Black from the first moment, whatever the theme.
            black = Gtk.CssProvider()
            black.load_from_data(b"window, window * {background: black;}")
            window.get_style_context().add_provider(black, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION + 1)
        if args.settings:
            window.set_default_size(700, 680)
        elif parent:
            attach(window, parent)
        else:
            window.fullscreen_on_monitor(window.get_screen(), index)

        manager = WebKit2.UserContentManager()
        if args.settings:
            manager.connect("script-message-received::horologium", save, window)
            if not manager.register_script_message_handler("horologium"):
                raise SystemExit("Preferences bridge unavailable")
        else:
            manager.connect("script-message-received::graphics", missing)
            manager.register_script_message_handler("graphics")
        monitor = display.get_monitor_at_window(parent) if parent else (
            primary if index is None else display.get_monitor(index))
        manager.add_script(WebKit2.UserScript.new(
            bootstrap(config, args.settings, monitor != primary),
            WebKit2.UserContentInjectedFrames.TOP_FRAME,
            WebKit2.UserScriptInjectionTime.START, None, None))
        view = WebKit2.WebView(web_context=context, user_content_manager=manager)
        view.set_background_color(Gdk.RGBA(0, 0, 0, 1))
        view.get_settings().set_enable_webgl(True)
        view.connect("context-menu", lambda *_: True)
        view.connect("decide-policy", navigation)
        view.connect("web-process-terminated", show_backup, window)
        window.add(view)
        if not args.settings and not parent:
            for widget in (window, view):
                for event in ("key-press-event", "button-press-event", "scroll-event", "touch-event"):
                    widget.connect(event, quit_app)
            start = GLib.get_monotonic_time()
            origin = []

            def motion(widget, event):
                if not origin or GLib.get_monotonic_time() - start < 500000:
                    origin[:] = [event.x_root, event.y_root]
                if abs(event.x_root - origin[0]) + abs(event.y_root - origin[1]) > 5:
                    quit_app()
                return False

            window.add_events(Gdk.EventMask.POINTER_MOTION_MASK)
            view.connect("motion-notify-event", motion)
            window.connect("motion-notify-event", motion)
        view.load_html(html, None)
        window.show_all()

    if xid:
        target = GdkX11.X11Window.foreign_new_for_display(display, xid)
        if not target or target.is_input_only() or target.get_window_type() != Gdk.WindowType.FOREIGN:
            raise SystemExit("Expected a foreign X11 window")
        create(parent=target)
    elif args.settings:
        create()
    else:
        for i in range(display.get_n_monitors()):
            if config.get("monitors") != "primary" or display.get_monitor(i) == primary:
                create(i)
        display.connect("monitor-added", quit_app)
        display.connect("monitor-removed", quit_app)
    if not windows:
        raise SystemExit("No monitors")
    GLib.unix_signal_add(GLib.PRIORITY_DEFAULT, signal.SIGTERM, quit_app)
    Gtk.main()
    for window in windows:
        window.destroy()


if __name__ == "__main__":
    main()
