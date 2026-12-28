using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Horologium Screensaver Setup")]
[assembly: AssemblyProduct("Horologium Screensaver")]
[assembly: AssemblyVersion("2.4.0.0")]

class Setup
{
    const string Title = "Horologium Screensaver";
    const string Desktop = @"Control Panel\Desktop";
    const string WebView = @"Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";
    static readonly bool it = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "it";
    static string step = "";
    static string logFile = Path.Combine(Path.GetTempPath(), "Horologium-Setup.log");

    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    static extern bool SystemParametersInfo(uint action, uint value, IntPtr data, uint flags);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    static extern uint GetShortPathName(string path, StringBuilder result, uint size);

    static string T(string italian, string english) { return it ? italian : english; }

    static void Log(string line)
    {
        try { File.AppendAllText(logFile, DateTime.Now.ToString("s") + "  " + line + Environment.NewLine); }
        catch (Exception) { }
    }

    static DialogResult Say(string text, MessageBoxButtons buttons, MessageBoxIcon icon)
    {
        DialogResult answer = MessageBox.Show(text, Title, buttons, icon);
        Log("[" + answer + "] " + text.Replace("\r", "").Replace("\n", " | "));
        return answer;
    }

    static string Read(RegistryHive hive, RegistryView view, string key, string name)
    {
        try
        {
            using (var root = RegistryKey.OpenBaseKey(hive, view))
            using (var k = root.OpenSubKey(key))
                return k == null ? null : Convert.ToString(k.GetValue(name), CultureInfo.InvariantCulture);
        }
        catch (Exception e) { Log(key + ": " + e.Message); return null; }
    }

    static string WebViewVersion()
    {
        foreach (string found in new[] {
            Read(RegistryHive.LocalMachine, RegistryView.Registry32, @"SOFTWARE\" + WebView, "pv"),
            Read(RegistryHive.CurrentUser, RegistryView.Default, @"Software\" + WebView, "pv") })
            if (!string.IsNullOrEmpty(found) && found != "0.0.0.0") return found;
        return null;
    }

    static string Policy(string name)
    {
        const string key = @"Software\Policies\Microsoft\Windows\Control Panel\Desktop";
        return Read(RegistryHive.CurrentUser, RegistryView.Default, key, name) ?? Read(RegistryHive.LocalMachine, RegistryView.Default, key, name);
    }

    static string Shorten(string path)
    {
        var buffer = new StringBuilder(1024);
        uint n = GetShortPathName(path, buffer, (uint)buffer.Capacity);
        return n > 0 && n < buffer.Capacity ? buffer.ToString() : null;
    }

    // Unsigned programs may be taken away by the antivirus a moment after they are written.
    static void Present(string program)
    {
        if (File.Exists(program)) return;
        throw new FileNotFoundException(T("Il file del salvaschermo è stato rimosso subito dopo la copia, di solito dall'antivirus. Guarda in Sicurezza di Windows, Cronologia protezione.",
            "The screen saver file was removed right after it was copied, usually by the antivirus. Look in Windows Security, Protection history."));
    }

    // Writes the choice where the Windows dialog writes it, and reads it back.
    // The Install command of the shell is not used: where .scr files have no association it fails with error 1155.
    static void Select(string program)
    {
        string value = Install.ForRegistry(program, Shorten);
        using (var desktop = Registry.CurrentUser.CreateSubKey(Desktop))
        {
            Log("before: " + desktop.GetValue("SCRNSAVE.EXE") + " active=" + desktop.GetValue("ScreenSaveActive") + " timeout=" + desktop.GetValue("ScreenSaveTimeOut"));
            desktop.SetValue("SCRNSAVE.EXE", value, RegistryValueKind.String);
            desktop.SetValue("ScreenSaveActive", "1", RegistryValueKind.String);
            int seconds;
            if (!int.TryParse(Convert.ToString(desktop.GetValue("ScreenSaveTimeOut")), out seconds) || seconds < 60)
            {
                desktop.SetValue("ScreenSaveTimeOut", "600", RegistryValueKind.String);
                seconds = 600;
            }
            // SPI_SETSCREENSAVETIMEOUT and SPI_SETSCREENSAVEACTIVE: the running session takes the values at once.
            Log("timeout applied: " + SystemParametersInfo(0x000F, (uint)seconds, IntPtr.Zero, 3));
            Log("active applied: " + SystemParametersInfo(0x0011, 1, IntPtr.Zero, 3));
            string now = Convert.ToString(desktop.GetValue("SCRNSAVE.EXE"));
            Log("after: " + now);
            if (!string.Equals(now, value, StringComparison.OrdinalIgnoreCase)) throw new InvalidOperationException("SCRNSAVE.EXE = " + now);
        }
    }

    // ---- part that needs an administrator: files in Program Files, program in the system folder --------------------------------

    const string Machine = @"SOFTWARE\Horologium Screensaver";
    const string Uninstall = @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Horologium Screensaver";
    static readonly string Shared = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), Title);
    static readonly string System32 = Path.Combine(Environment.SystemDirectory, Install.Program);
    static readonly string Self = Assembly.GetExecutingAssembly().Location;

    static RegistryKey LocalMachine()
    {
        return RegistryKey.OpenBaseKey(RegistryHive.LocalMachine, Environment.Is64BitOperatingSystem ? RegistryView.Registry64 : RegistryView.Default);
    }

    static bool IsOurs(string file)
    {
        return FileVersionInfo.GetVersionInfo(file).ProductName == Title;
    }

    static void InstallForMachine()
    {
        if (File.Exists(System32) && !IsOurs(System32)) throw new IOException("Another program: " + System32);
        using (var payload = Assembly.GetExecutingAssembly().GetManifestResourceStream("Payload")) Install.Extract(payload, Shared);
        File.Copy(Self, Path.Combine(Shared, "Horologium-Setup.exe"), true);
        using (var root = LocalMachine())
        {
            using (var key = root.CreateSubKey(Machine)) key.SetValue("Path", Shared);
            using (var key = root.CreateSubKey(Uninstall))
            {
                key.SetValue("DisplayName", Title);
                key.SetValue("DisplayVersion", Assembly.GetExecutingAssembly().GetName().Version.ToString(3));
                key.SetValue("Publisher", "Anthony Alessio Tralongo");
                key.SetValue("DisplayIcon", Path.Combine(Shared, Install.Settings));
                key.SetValue("URLInfoAbout", "https://github.com/anSofts/Horologium-Screensaver");
                key.SetValue("UninstallString", "\"" + Path.Combine(Shared, "Horologium-Setup.exe") + "\" /remove");
                key.SetValue("NoModify", 1);
                key.SetValue("NoRepair", 1);
            }
        }
        Install.Patiently(() => File.Copy(Path.Combine(Shared, Install.Program + ".config"), System32 + ".config", true));
        Install.Patiently(() => File.Copy(Path.Combine(Shared, Install.Program), System32, true));
        System.Threading.Thread.Sleep(1500);
        Present(System32);
        Present(Path.Combine(Shared, Install.Program));
        Log("machine: " + Shared + " and " + System32);
    }

    static void RemoveForMachine()
    {
        foreach (string file in new[] { System32, System32 + ".config" })
            if (File.Exists(file) && (file != System32 || IsOurs(file))) Install.Patiently(() => File.Delete(file));
        Install.Patiently(() => Install.RemoveEarlier(Shared));
        using (var root = LocalMachine())
        {
            root.DeleteSubKeyTree(Machine, false);
            root.DeleteSubKeyTree(Uninstall, false);
        }
        Log("machine: removed");
    }

    // Runs one of the two parts above as administrator. False when the person says no.
    static bool Elevated(string argument)
    {
        try
        {
            using (var p = Process.Start(new ProcessStartInfo(Self, argument + " \"" + logFile + "\"") { UseShellExecute = true, Verb = "runas" }))
            {
                p.WaitForExit();
                Log(argument + ": exit " + p.ExitCode);
                if (p.ExitCode != 0) throw new InvalidOperationException(T("La parte da amministratore non è riuscita.", "The administrator part failed."));
                return true;
            }
        }
        catch (System.ComponentModel.Win32Exception e)
        {
            Log(argument + ": " + e.NativeErrorCode + " " + e.Message);
            if (e.NativeErrorCode == 1223) return false; // refused
            throw;
        }
    }

    // ---- part of the user --------------------------------------------------------------------------------------------------

    static string Menu { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Horologium"); } }

    // The options must be within reach even when the button of Windows does nothing.
    static void Shortcuts(string program)
    {
        Directory.CreateDirectory(Menu);
        Type type = Type.GetTypeFromProgID("WScript.Shell");
        object shell = Activator.CreateInstance(type);
        foreach (var link in new[] {
            new[] { T("Impostazioni di Horologium", "Horologium settings"), "" },
            new[] { T("Prova Horologium a schermo intero", "Try Horologium full screen"), "/s" } })
        {
            object shortcut = type.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { Path.Combine(Menu, link[0] + ".lnk") });
            Type t = shortcut.GetType();
            t.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { program });
            t.InvokeMember("Arguments", BindingFlags.SetProperty, null, shortcut, new object[] { link[1] });
            t.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { Path.GetDirectoryName(program) });
            t.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
        }
        Log("shortcuts in " + Menu);
    }

    static void RemoveForUser()
    {
        using (var desktop = Registry.CurrentUser.CreateSubKey(Desktop))
        {
            string now = Convert.ToString(desktop.GetValue("SCRNSAVE.EXE"));
            if (now.EndsWith(Install.Program, StringComparison.OrdinalIgnoreCase)) desktop.DeleteValue("SCRNSAVE.EXE", false);
        }
        if (Directory.Exists(Menu)) Directory.Delete(Menu, true);
        foreach (string name in new[] { "Horologium", Title }) Install.RemoveEarlier(Path.Combine(Programs, name));
    }

    static string Programs { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs"); } }

    static void Removal()
    {
        // A program cannot delete its own folder: a copy does it.
        if (Self.StartsWith(Shared, StringComparison.OrdinalIgnoreCase))
        {
            string copy = Path.Combine(Path.GetTempPath(), "Horologium-Remove-" + Guid.NewGuid().ToString("N") + ".exe");
            File.Copy(Self, copy);
            Process.Start(new ProcessStartInfo(copy, "/remove") { UseShellExecute = false });
            return;
        }
        if (Say(T("Vuoi rimuovere Horologium?", "Remove Horologium?"), MessageBoxButtons.OKCancel, MessageBoxIcon.Question) != DialogResult.OK) return;
        RemoveForUser();
        if (Directory.Exists(Shared) && !Elevated("/remove-machine")) return;
        Say(T("Horologium è stato rimosso.", "Horologium has been removed."), MessageBoxButtons.OK, MessageBoxIcon.Information);
    }

    [STAThread]
    static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        string action = args.Length > 0 ? args[0] : "";
        if (args.Length > 1) logFile = args[1];
        Log("---- Setup " + Assembly.GetExecutingAssembly().GetName().Version + " " + action + ", " + Environment.OSVersion + ", 64 bit " + Environment.Is64BitOperatingSystem + "/" + Environment.Is64BitProcess + ", " + CultureInfo.CurrentUICulture.Name);
        try
        {
            if (action == "/machine") InstallForMachine();
            else if (action == "/remove-machine") RemoveForMachine();
            else if (action == "/remove") Removal();
            else Installation();
            return 0;
        }
        catch (Exception e)
        {
            Log("FAILED at " + step + ": " + e);
            bool busy = !(e is FileNotFoundException) && e is IOException || e is UnauthorizedAccessException;
            Say(T("Non riuscito: ", "Failed: ") + step + ".\n\n" + e.Message +
                (busy ? "\n\n" + T("Se la finestra del salvaschermo di Windows è aperta, chiudila e riprova.", "If the Windows screen saver window is open, close it and try again.") : "") +
                "\n\n" + T("Dettagli in ", "Details in ") + logFile, MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }

    static void Installation()
    {
        step = T("controllo dei requisiti", "checking the requirements");
        string release = Read(RegistryHive.LocalMachine, RegistryView.Registry32, @"SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full", "Release");
        string webview = WebViewVersion();
        Log(".NET release " + release + ", WebView2 " + webview + ", existing " + File.Exists(System32));
        int number;
        if (!int.TryParse(release, out number) || number < 528040)
        {
            Say(T("Serve Microsoft .NET Framework 4.8. Installalo da Microsoft e riprova.", "Microsoft .NET Framework 4.8 is required. Install it from Microsoft and try again."), MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        if (Policy("SCRNSAVE.EXE") != null || Policy("ScreenSaveActive") == "0")
        {
            Say(T("Il salvaschermo di questo computer è deciso dall'amministratore: non si può cambiare da qui.", "The screen saver of this computer is chosen by the administrator and cannot be changed from here."), MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        string question = File.Exists(System32)
            ? T("Horologium è già installato. Vuoi aggiornarlo e impostarlo come salvaschermo? Le tue preferenze restano.", "Horologium is already installed. Update it and set it as your screen saver? Your preferences stay.")
            : T("Vuoi installare Horologium e impostarlo come salvaschermo?", "Install Horologium and set it as your screen saver?");
        question += "\n\n" + T("Windows chiederà l'autorizzazione di un amministratore: serve per mettere il programma nella cartella di sistema, l'unica che Windows mostra sempre nell'elenco dei salvaschermi.",
            "Windows will ask for an administrator's permission: it is needed to put the program in the system folder, the only one that Windows always shows in its list of screen savers.");
        if (webview == null)
            question += "\n\n" + T("Attenzione: manca Microsoft Edge WebView2 Runtime. Senza, vedrai solo un orologio digitale. Puoi installarlo anche dopo.",
                "Warning: Microsoft Edge WebView2 Runtime is missing. Without it you will only see a digital clock. You can also install it later.");
        if (Say(question, MessageBoxButtons.OKCancel, webview == null ? MessageBoxIcon.Warning : MessageBoxIcon.Question) != DialogResult.OK) return;

        step = T("copia dei file", "copying the files");
        string saver = System32, home = Shared;
        if (!Elevated("/machine"))
        {
            if (Say(T("Senza autorizzazione posso installarlo solo per te, ma Windows potrebbe toglierlo dall'elenco quando scegli un altro salvaschermo. Continuo così?",
                "Without permission I can install it for you only, but Windows may drop it from the list when you choose another screen saver. Go on like this?"), MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
            home = Path.Combine(Programs, "Horologium");
            saver = Path.Combine(home, Install.Program);
            Directory.CreateDirectory(Programs);
            using (var payload = Assembly.GetExecutingAssembly().GetManifestResourceStream("Payload")) Install.Extract(payload, home);
            System.Threading.Thread.Sleep(1500);
        }
        Present(saver);

        step = T("scelta del salvaschermo", "choosing the screen saver");
        Select(saver);
        Present(saver);
        try { Shortcuts(Path.Combine(home, Install.Settings)); }
        catch (Exception e) { Log("shortcuts: " + e); }
        foreach (string name in new[] { "Horologium", Title })
            try { if (Path.Combine(Programs, name) != home) Log("earlier " + name + " removed: " + Install.RemoveEarlier(Path.Combine(Programs, name))); }
            catch (Exception e) { Log("earlier " + name + ": " + e.Message); }

        string done = T("Horologium è installato ed è il tuo salvaschermo.\n\nPer scegliere calibro e opzioni usa \"Impostazioni di Horologium\" nel menu Start.",
            "Horologium is installed and is now your screen saver.\n\nTo choose the calibre and the options use \"Horologium settings\" in the Start menu.");
        done += "\n\n" + (webview == null ? T("Ora installa WebView2 Runtime: apro la pagina di Microsoft?", "Now install the WebView2 Runtime: open the Microsoft page?") : T("Le apro adesso?", "Open them now?"));
        if (Say(done, MessageBoxButtons.YesNo, MessageBoxIcon.Information) != DialogResult.Yes) return;
        step = T("apertura delle impostazioni (l'installazione è riuscita)", "opening the settings (the installation succeeded)");
        if (webview == null) Process.Start(new ProcessStartInfo("https://developer.microsoft.com/microsoft-edge/webview2/") { UseShellExecute = true });
        else Process.Start(new ProcessStartInfo(Path.Combine(home, Install.Settings)) { UseShellExecute = false });
    }
}
