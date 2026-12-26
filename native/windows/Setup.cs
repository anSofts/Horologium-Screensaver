using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using System.Diagnostics;
using System.Globalization;

class Setup
{
    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        const string title = "Horologium Screensaver";
        bool it = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "it";
        string destination = Path.Combine(Environment.GetFolderPath(
            Environment.SpecialFolder.LocalApplicationData), "Programs", title);
        string scr = Path.Combine(destination, "Horologium.scr");
        if (Directory.Exists(destination))
        {
            MessageBox.Show((it ? "Cartella già presente. Spostala prima di proseguire." :
                "Folder already exists. Move it before continuing.") + "\n" + destination, title);
            return;
        }
        if (MessageBox.Show((it ? "Estrarre i file e chiedere a Windows di installare il salvaschermo?" :
            "Extract files and ask Windows to install the screen saver?") + "\n" + destination,
            title, MessageBoxButtons.OKCancel) != DialogResult.OK) return;
        try
        {
            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Payload"))
            using (var zip = new ZipArchive(stream, ZipArchiveMode.Read))
            {
                foreach (var item in zip.Entries)
                {
                    if (item.Name.Length == 0) continue;
                    const string prefix = "Horologium/";
                    string entry = item.FullName.Replace((char)92, '/');
                    if (!entry.StartsWith(prefix, StringComparison.Ordinal))
                        throw new InvalidDataException();
                    string file = Path.GetFullPath(Path.Combine(destination, entry.Substring(prefix.Length)));
                    if (!file.StartsWith(destination + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException();
                    Directory.CreateDirectory(Path.GetDirectoryName(file));
                    using (var input = item.Open())
                    using (var output = new FileStream(file, FileMode.CreateNew, FileAccess.Write))
                        input.CopyTo(output);
                }
            }
            Process.Start(new ProcessStartInfo(scr) { UseShellExecute = true, Verb = "install" });
        }
        catch (Exception ex)
        {
            MessageBox.Show((it ? "Installazione non completata." : "Installation incomplete.") +
                "\n" + destination + "\n" + ex.Message, title, MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}
