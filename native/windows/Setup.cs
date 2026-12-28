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

class Setup
{
    const string Title = "Horologium Screensaver";
    const string Desktop = @"Control Panel\Desktop";
    const string WebView = @"Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";
    static readonly bool it = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "it";
    static readonly string logFile = Path.Combine(Path.GetTempPath(), "Horologium-Setup.log");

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

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        // The folder has no space of its own; the name of the user may have one.
        string programs = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs");
        string destination = Path.Combine(programs, "Horologium");
        string program = Path.Combine(destination, Install.Program);
        string step = T("controllo dei requisiti", "checking the requirements");
        Log("---- Setup " + Assembly.GetExecutingAssembly().GetName().Version + ", " + Environment.OSVersion + ", 64 bit " + Environment.Is64BitOperatingSystem + ", " + CultureInfo.CurrentUICulture.Name);
        try
        {
            string release = Read(RegistryHive.LocalMachine, RegistryView.Registry32, @"SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full", "Release");
            string webview = WebViewVersion();
            Log(".NET release " + release + ", WebView2 " + webview + ", existing " + Directory.Exists(destination));
            int number;
            if (!int.TryParse(release, out number) || number < 528040)
            {
                Say(T("Serve Microsoft .NET Framework 4.8. Installalo da Microsoft e riprova.", "Microsoft .NET Framework 4.8 is required. Install it from Microsoft and try again."), MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            string locked = Policy("SCRNSAVE.EXE");
            if (locked != null || Policy("ScreenSaveActive") == "0")
            {
                Say(T("Il salvaschermo di questo computer è deciso dall'amministratore: non si può cambiare da qui.", "The screen saver of this computer is chosen by the administrator and cannot be changed from here."), MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            bool update = File.Exists(program);
            string question = update
                ? T("Horologium è già installato. Vuoi aggiornarlo e impostarlo come salvaschermo? Le tue preferenze restano.", "Horologium is already installed. Update it and set it as your screen saver? Your preferences stay.")
                : T("Vuoi installare Horologium e impostarlo come salvaschermo?", "Install Horologium and set it as your screen saver?");
            if (webview == null)
                question += "\n\n" + T("Attenzione: manca Microsoft Edge WebView2 Runtime. Senza, vedrai solo un orologio digitale. Puoi installarlo anche dopo.",
                    "Warning: Microsoft Edge WebView2 Runtime is missing. Without it you will only see a digital clock. You can also install it later.");
            if (Say(question + "\n\n" + destination, MessageBoxButtons.OKCancel, webview == null ? MessageBoxIcon.Warning : MessageBoxIcon.Question) != DialogResult.OK) return;

            step = T("copia dei file", "copying the files");
            Directory.CreateDirectory(programs);
            using (var payload = Assembly.GetExecutingAssembly().GetManifestResourceStream("Payload")) Install.Extract(payload, destination);
            Log("extracted, " + new FileInfo(program).Length + " bytes");
            System.Threading.Thread.Sleep(1500);
            Present(program);

            step = T("scelta del salvaschermo", "choosing the screen saver");
            Select(program);
            Present(program);
            try { Log("earlier folder removed: " + Install.RemoveEarlier(Path.Combine(programs, Title))); }
            catch (Exception e) { Log("earlier folder: " + e.Message); }

            string done = T("Horologium è installato ed è il tuo salvaschermo.", "Horologium is installed and is now your screen saver.");
            if (webview == null) done += "\n\n" + T("Ora installa WebView2 Runtime: apro la pagina di Microsoft?", "Now install the WebView2 Runtime: open the Microsoft page?");
            else done += "\n\n" + T("Aprire le impostazioni del salvaschermo, per provarlo e scegliere l'attesa?", "Open the screen saver settings, to try it and choose the delay?");
            if (Say(done, MessageBoxButtons.YesNo, MessageBoxIcon.Information) != DialogResult.Yes) return;
            step = T("apertura delle impostazioni (l'installazione è riuscita)", "opening the settings (the installation succeeded)");
            if (webview == null) Process.Start(new ProcessStartInfo("https://developer.microsoft.com/microsoft-edge/webview2/") { UseShellExecute = true });
            else Process.Start(new ProcessStartInfo("control.exe", "desk.cpl,,@screensaver") { UseShellExecute = true });
        }
        catch (Exception e)
        {
            Log("FAILED at " + step + ": " + e);
            bool busy = !(e is FileNotFoundException) && e is IOException || e is UnauthorizedAccessException;
            Say(T("Non riuscito: ", "Failed: ") + step + ".\n\n" + e.Message +
                (busy ? "\n\n" + T("Se la finestra del salvaschermo di Windows è aperta, chiudila e riprova.", "If the Windows screen saver window is open, close it and try again.") : "") +
                "\n\n" + T("Dettagli in ", "Details in ") + logFile, MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
