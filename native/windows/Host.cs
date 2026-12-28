using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Horologium Screensaver")]
[assembly: System.Reflection.AssemblyProduct("Horologium Screensaver")]
[assembly: System.Reflection.AssemblyVersion("1.3.0.0")]

// The program may stand alone in the system folder, the only one that Windows always lists: its libraries and its page are in
// the folder of the installation. No type of WebView2 may be named here, or it would be looked for before Find is in place.
internal static class Entry
{
    internal static readonly string Home = Folder();

    static string Folder()
    {
        string here = AppDomain.CurrentDomain.BaseDirectory;
        if (File.Exists(Path.Combine(here, "index.html"))) return here;
        foreach (var view in new[] { Microsoft.Win32.RegistryView.Registry64, Microsoft.Win32.RegistryView.Registry32 })
            try
            {
                using (var root = Microsoft.Win32.RegistryKey.OpenBaseKey(Microsoft.Win32.RegistryHive.LocalMachine, view))
                using (var key = root.OpenSubKey(@"SOFTWARE\Horologium Screensaver"))
                {
                    string path = key == null ? null : key.GetValue("Path") as string;
                    if (path != null && File.Exists(Path.Combine(path, "index.html"))) return path;
                }
            }
            catch (Exception) { }
        return here;
    }

    static System.Reflection.Assembly Find(object sender, ResolveEventArgs e)
    {
        string name = new System.Reflection.AssemblyName(e.Name).Name;
        string file = Path.Combine(Home, name + ".dll");
        return name.StartsWith("Microsoft.Web.WebView2.", StringComparison.Ordinal) && File.Exists(file) ? System.Reflection.Assembly.LoadFrom(file) : null;
    }

    [STAThread]
    static void Main(string[] args)
    {
        AppDomain.CurrentDomain.AssemblyResolve += Find;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        IntPtr owner;
        Mode action = Contract.Parse(args, out owner);
        string preferences = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Horologium Screensaver", "settings.json");
        Journal.Open(Path.GetDirectoryName(preferences));
        AppDomain.CurrentDomain.UnhandledException += (s, e) => Journal.Write("unhandled: " + e.ExceptionObject);
        Application.ThreadException += (s, e) => Journal.Write("exception: " + e.Exception);
        if (action == Mode.Invalid) Journal.Write("unknown arguments: " + string.Join(" ", args));
        if (action == Mode.Settings) Settings(preferences);
        else if (action != Mode.Invalid) Clock(action, owner);
    }

    static void Settings(string preferences)
    {
        bool first;
        using (new System.Threading.Mutex(true, "HorologiumScreensaverSettings", out first))
        {
            string schema = Path.Combine(Home, "options.json");
            try
            {
                if (first) Application.Run(new SettingsForm(schema, preferences));
                else Front.Raise();
            }
            catch (Exception e) { MessageBox.Show(e.Message + "\n" + schema, "Horologium Screensaver", MessageBoxButtons.OK, MessageBoxIcon.Warning); }
        }
    }

    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Clock(Mode action, IntPtr owner) { Host.Start(action, owner); }
}

internal static class Front
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindow(string type, string title);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);

    // The settings are already open: bring them forward.
    internal static void Raise()
    {
        foreach (string title in new[] { "Impostazioni di Horologium", "Horologium settings" })
        {
            IntPtr window = FindWindow(null, title);
            if (window != IntPtr.Zero) { SetForegroundWindow(window); return; }
        }
    }
}

internal class Host : Form
{
    static readonly string Root = Path.Combine(Environment.GetFolderPath(
        Environment.SpecialFolder.LocalApplicationData), "Horologium Screensaver");
    static readonly string Preferences = Path.Combine(Root, "settings.json");
    static readonly Uri Page = new Uri(Path.Combine(Entry.Home, "index.html"));
    static string config;
    static bool primaryOnly;
    readonly Mode mode;
    readonly IntPtr parent;
    readonly bool secondary;
    readonly Timer timer = new Timer { Interval = 200 };
    readonly Placeholder fallback = new Placeholder { Dock = DockStyle.Fill };
    bool drawn;          // the page has said that the model is there
    double pageAt = -1; // when the page was loaded; its clock takes a little longer
    WebView2 web;
    readonly Dismissal mouse = new Dismissal();
    static readonly System.Diagnostics.Stopwatch age = System.Diagnostics.Stopwatch.StartNew();
    static bool stopping;
    int attempts;

    [DllImport("user32.dll")] static extern bool IsWindow(IntPtr hwnd);
    [DllImport("user32.dll", SetLastError = true)] static extern bool GetCursorPos(out Point place);
    [DllImport("user32.dll")] static extern IntPtr GetThreadDesktop(uint thread);
    [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool GetUserObjectInformation(IntPtr handle, int index, System.Text.StringBuilder text, int size, out int needed);

    static string DesktopName()
    {
        var name = new System.Text.StringBuilder(128);
        return GetUserObjectInformation(GetThreadDesktop(GetCurrentThreadId()), 2, name, name.Capacity * 2, out int needed) ? name.ToString() : "?";
    }
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd, out Rectangle rect);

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
                    // Keys still held from the shortcut that started it, or a last twitch of the wheel.
                    if (age.Elapsed.TotalSeconds < 1) return true;
                    Quit("input message 0x" + m.Msg.ToString("x"));
                    return true;
                default: return false;
            }
        }
    }

    internal static void Start(Mode action, IntPtr owner)
    {
        if (action == Mode.Preview && !IsWindow(owner)) return;
        config = Contract.Load(Preferences, out primaryOnly);
        Journal.Write(action + " on desktop " + DesktopName() + ", screens " + Screen.AllScreens.Length + ", home " + Entry.Home + ", pointer " + (GetCursorPos(out Point p) ? p.ToString() : "unreadable"));
        // Once, before any window: the second monitor would find the library already loaded and be refused.
        string arch = RuntimeInformation.ProcessArchitecture.ToString().ToLowerInvariant();
        try { CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(Entry.Home, "runtimes", "win-" + arch, "native")); }
        catch (Exception e) { Journal.Write("loader: " + e.Message); }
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
            FormClosed += (s,e) => Quit("window closed: " + e.CloseReason);
        }
        timer.Tick += (s,e) => Tick();
        Load += (s,e) =>
        {
            Tick();
            timer.Start();
            if (secondary && primaryOnly) fallback.Hide();
            else StartWeb();
        };
    }

    static void Quit(string reason)
    {
        if (stopping) return;
        stopping = true;
        Journal.Write("stop after " + age.Elapsed.TotalSeconds.ToString("0.0") + " s: " + reason);
        Application.ExitThread();
    }

    void Stop(string reason)
    {
        if (IsHandleCreated && !IsDisposed) BeginInvoke(new Action(() => Quit(reason)));
    }

    void Tick()
    {
        if (mode == Mode.Preview)
        {
            if (!IsWindow(parent) || !GetClientRect(parent, out Rectangle rect)) { Stop("the preview window is gone"); return; }
            if (Bounds != rect) Bounds = rect;
        }
        if (mode == Mode.Run)
        {
            bool read = GetCursorPos(out Point now);
            if (mouse.Moved(age.Elapsed.TotalSeconds, read, now.X, now.Y)) { Stop("mouse moved to " + now); return; }
        }
        if (pageAt >= 0 && age.Elapsed.TotalSeconds - pageAt > 8) Reveal("without waiting for the model");
        if (fallback.Visible) fallback.Invalidate();
    }

    // The page takes over from the placeholder, once.
    void Reveal(string how)
    {
        if (pageAt < 0) return;
        pageAt = -1;
        Journal.Write("page revealed " + how);
        fallback.Hide();
    }

    void Failed()
    {
        pageAt = -1;
        drawn = false;
        if (IsDisposed || Disposing) return;
        fallback.Visible = true;
        Tick();
        web?.Hide();
    }

    async void StartWeb()
    {
        try
        {
            if (!File.Exists(Page.LocalPath)) { Journal.Write("missing " + Page.LocalPath); Failed(); return; }
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Root, "WebView2", mode.ToString()));
            Journal.Write("WebView2 " + env.BrowserVersionString);
            if (IsDisposed || Disposing) return;
            web = new WebView2 { Dock = DockStyle.Fill, BackColor = Color.Black, DefaultBackgroundColor = Color.Black,
                TabStop = false, AllowExternalDrop = false };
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
                Journal.Write("page " + (e.IsSuccess ? "shown" : "failed: " + e.WebErrorStatus));
                if (!e.IsSuccess) { Failed(); return; }
                pageAt = age.Elapsed.TotalSeconds;
                if (drawn) Reveal("with the model");
            };
            core.ProcessFailed += (s,e) =>
            {
                Journal.Write("process failed: " + e.ProcessFailedKind);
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
                if (message == "ready") { drawn = true; Reveal("with the model"); return; }
                if (mode == Mode.Run && message == "exit" && age.Elapsed.TotalSeconds > Dismissal.Settling) Stop("input on the page");
            };
            string script = Contract.Bootstrap(config, false, secondary);
            // Tells when the model has been drawn: until then the page shows its own emergency dial.
            script += ";(()=>{const t=setInterval(()=>{if(document.body&&document.body.dataset.renderer==='three'){clearInterval(t);" +
                "requestAnimationFrame(()=>requestAnimationFrame(()=>window.chrome.webview.postMessage('ready')))}},40)})();";
            if (mode == Mode.Run)
                script += ";['keydown','pointerdown','wheel'].forEach(k=>addEventListener(k," +
                    "e=>{if(e.isTrusted)window.chrome.webview.postMessage('exit')},true));";
            await core.AddScriptToExecuteOnDocumentCreatedAsync(script);
            if (!IsDisposed && !Disposing) core.Navigate(Page.AbsoluteUri);
        }
        catch (Exception e)
        {
            Journal.Write("web: " + e);
            Failed();
            // The desktop of the screen saver may not be ready yet.
            if (++attempts > 2 || IsDisposed || Disposing) return;
            web?.Dispose();
            web = null;
            await System.Threading.Tasks.Task.Delay(1500);
            if (!IsDisposed && !Disposing) StartWeb();
        }
    }

    static bool Local(string url)
    {
        return Uri.TryCreate(url, UriKind.Absolute, out Uri u) && u.IsFile && !u.IsUnc &&
            u.LocalPath.Equals(Page.LocalPath, StringComparison.OrdinalIgnoreCase);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) { timer.Dispose(); }
        base.Dispose(disposing);
    }
}
