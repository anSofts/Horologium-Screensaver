using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Horologium Screensaver")]
[assembly: System.Reflection.AssemblyProduct("Horologium Screensaver")]

internal class Host : Form
{
    static readonly string Root = Path.Combine(Environment.GetFolderPath(
        Environment.SpecialFolder.LocalApplicationData), "Horologium Screensaver");
    static readonly string Preferences = Path.Combine(Root, "settings.json");
    static readonly Uri Page = new Uri(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "index.html"));
    static string config;
    static bool primaryOnly;
    readonly Mode mode;
    readonly IntPtr parent;
    readonly bool secondary;
    readonly Timer timer = new Timer { Interval = 200 };
    readonly Label fallback = new Label { Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleCenter,
        ForeColor = Color.White, BackColor = Color.Black };
    WebView2 web;
    Font clockFont;
    readonly Point start = Cursor.Position;

    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool IsWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd, out Rectangle rect);

    class DialogOwner : IWin32Window
    {
        public IntPtr Handle { get; set; }
    }

    // WebView2 has child windows in another process. Listen there too via the
    // trusted page bridge. This filter only sees this UI thread's message queue.
    class DismissInput : IMessageFilter
    {
        public bool PreFilterMessage(ref Message m)
        {
            switch (m.Msg)
            {
                case 0x100: case 0x104: // key, system key
                case 0x201: case 0x204: case 0x207: case 0x20B: // buttons
                case 0x20A: case 0x20E: case 0x246: // wheels, pointer
                    Application.ExitThread();
                    return true;
                default: return false;
            }
        }
    }

    [STAThread]
    static void Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        IntPtr owner;
        Mode action = Contract.Parse(args, out owner);
        if (action == Mode.Invalid || (action == Mode.Preview && !IsWindow(owner))) return;
        config = Contract.Load(Preferences, out primaryOnly);
        if (action == Mode.Settings)
        {
            if (owner == IntPtr.Zero && args.Length > 0) owner = GetForegroundWindow();
            using (var dialog = new Host(action, IntPtr.Zero, null))
            {
                if (IsWindow(owner)) dialog.ShowDialog(new DialogOwner { Handle = owner });
                else dialog.ShowDialog();
            }
            return;
        }
        if (action == Mode.Preview)
        {
            using (var preview = new Host(action, owner, null))
            {
                preview.HandleDestroyed += (s,e) => Application.ExitThread();
                preview.Show();
                Application.Run();
            }
            return;
        }
        Application.AddMessageFilter(new DismissInput());
        Cursor.Hide();
        try
        {
            foreach (var screen in Screen.AllScreens)
                new Host(action, IntPtr.Zero, screen).Show();
            Application.Run();
        }
        finally { Cursor.Show(); }
    }

    protected override CreateParams CreateParams
    {
        get
        {
            var cp = base.CreateParams;
            if (parent != IntPtr.Zero)
            {
                cp.Style = (cp.Style & ~unchecked((int)0x80000000)) | 0x40000000; // WS_CHILD
                cp.Parent = parent;
            }
            return cp;
        }
    }

    Host(Mode action, IntPtr owner, Screen screen)
    {
        mode = action;
        parent = owner;
        secondary = screen != null && !screen.Primary;
        Text = "Horologium Screensaver";
        BackColor = Color.Black;
        AutoScaleMode = AutoScaleMode.None;
        Controls.Add(fallback);
        if (mode == Mode.Settings)
        {
            StartPosition = FormStartPosition.CenterScreen;
            Size = new Size(Math.Min(800, Screen.PrimaryScreen.WorkingArea.Width),
                Math.Min(860, Screen.PrimaryScreen.WorkingArea.Height));
        }
        else
        {
            ShowInTaskbar = false;
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            if (mode == Mode.Preview)
            {
                SetTopLevel(false);
                GetClientRect(parent, out Rectangle area);
                Bounds = area;
            }
            else
            {
                TopMost = true;
                Bounds = screen.Bounds;
                FormClosed += (s,e) => Application.ExitThread();

            }
        }
        timer.Tick += (s,e) => Tick();
        Resize += (s,e) => ResizeClock();
        Load += (s,e) =>
        {
            ResizeClock();
            Tick();
            timer.Start();
            if (!(secondary && primaryOnly)) StartWeb();
        };
    }

    void ResizeClock()
    {
        if (mode == Mode.Settings || IsDisposed || Disposing) return;
        var old = clockFont;
        clockFont = new Font("Segoe UI", Math.Max(6, Math.Min(ClientSize.Width / 6f,
            ClientSize.Height / 2f)), GraphicsUnit.Pixel);
        fallback.Font = clockFont;
        old?.Dispose();
    }

    void Stop()
    {
        if (IsHandleCreated && !IsDisposed) BeginInvoke(new Action(Application.ExitThread));
    }

    void Tick()
    {
        if (mode == Mode.Preview)
        {
            if (!IsWindow(parent) || !GetClientRect(parent, out Rectangle rect)) { Stop(); return; }
            if (Bounds != rect) Bounds = rect;
        }
        if (mode == Mode.Run)
        {
            Point now = Cursor.Position;
            if (Math.Abs(now.X-start.X) > 3 || Math.Abs(now.Y-start.Y) > 3) { Stop(); return; }
        }
        if (mode != Mode.Settings && fallback.Visible && !(secondary && primaryOnly))
            fallback.Text = DateTime.Now.ToString("HH:mm:ss");
    }

    void Failed()
    {
        if (IsDisposed || Disposing) return;
        fallback.Visible = true;
        if (mode == Mode.Settings)
            fallback.Text = System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "it"
                ? "Configurazione non disponibile. Verifica WebView2 Runtime e i file installati."
                : "Settings unavailable. Check WebView2 Runtime and installed files.";
        else Tick();
        web?.Hide();
    }

    async void StartWeb()
    {
        try
        {
            if (!File.Exists(Page.LocalPath)) { Failed(); return; }
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Root, "WebView2"));
            if (IsDisposed || Disposing) return;
            web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.Black,
                TabStop = mode == Mode.Settings, AllowExternalDrop = false };
            Controls.Add(web);
            fallback.BringToFront();
            await web.EnsureCoreWebView2Async(env);
            if (IsDisposed || Disposing) return;
            var core = web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.AreDefaultScriptDialogsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.NewWindowRequested += (s,e) => e.Handled = true;
            core.DownloadStarting += (s,e) => e.Cancel = true;
            core.PermissionRequested += (s,e) => e.State = CoreWebView2PermissionState.Deny;
            core.NavigationStarting += (s,e) => e.Cancel = !Local(e.Uri);
            core.FrameNavigationStarting += (s,e) => e.Cancel = true;
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s,e) =>
            {
                if (!Local(e.Request.Uri))
                    e.Response = env.CreateWebResourceResponse(null, 403, "Blocked", "");
            };
            core.NavigationCompleted += (s,e) =>
            {
                if (!e.IsSuccess) { Failed(); return; }
                fallback.Hide();
                if (mode == Mode.Settings) web.Focus();
            };
            core.ProcessFailed += (s,e) =>
            {
                if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                    e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited ||
                    e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessUnresponsive)
                    Failed();
            };
            core.WebMessageReceived += (s,e) =>
            {
                if (!Local(e.Source)) return;
                string message;
                try { message = e.TryGetWebMessageAsString(); }
                catch (ArgumentException) { return; }
                if (mode == Mode.Run && message == "exit") Stop();
                if (mode != Mode.Settings || !Contract.Valid(message, out _)) return;
                try
                {
                    Contract.Save(Preferences, message);
                    BeginInvoke(new Action(Close));
                }
                catch (Exception) { BeginInvoke(new Action(Failed)); }
            };
            string script = Contract.Bootstrap(config, mode == Mode.Settings, secondary);
            if (mode == Mode.Run)
                script += ";['keydown','pointerdown','wheel'].forEach(k=>addEventListener(k," +
                    "e=>{if(e.isTrusted)window.chrome.webview.postMessage('exit')},true));";
            await core.AddScriptToExecuteOnDocumentCreatedAsync(script);
            if (!IsDisposed && !Disposing) core.Navigate(Page.AbsoluteUri);
        }
        catch (Exception) { Failed(); }
    }

    static bool Local(string url)
    {
        return Uri.TryCreate(url, UriKind.Absolute, out Uri u) && u.IsFile && !u.IsUnc &&
            u.LocalPath.Equals(Page.LocalPath, StringComparison.OrdinalIgnoreCase);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) { timer.Dispose(); clockFont?.Dispose(); }
        base.Dispose(disposing);
    }
}
