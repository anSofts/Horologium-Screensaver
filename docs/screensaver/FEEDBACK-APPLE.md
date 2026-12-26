# Segnalazione per Apple (Feedback Assistant)

Testo pronto da incollare. Allegare `tools/screensaver/options-control`.

**Title:** Screen saver Options sheet is never presented after the Screen Saver picker is reopened

**System:** macOS 26.7.3, Apple Silicon.

**Steps**
1. Install any third-party .saver that returns a window from `configureSheet` (sample attached) and select it.
2. In System Settings > Wallpaper > Screen Saver, click Options, then close the sheet.
3. Click Done, open Screen Saver again, click Options.

**Expected:** the options sheet appears.

**Actual:** nothing appears. The module's `configureSheet` is called and returns the window; in the legacy host the window reports itself attached and fully occluded. Further clicks do not call `configureSheet` again until System Settings is quit.
