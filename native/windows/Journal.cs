using System;
using System.IO;

// What the program did and why it stopped, for a screen saver that nobody can watch while it fails. It stays on the computer.
internal static class Journal
{
    static readonly object gate = new object();
    static string file;

    internal static void Open(string folder)
    {
        try
        {
            Directory.CreateDirectory(folder);
            file = Path.Combine(folder, "log.txt");
            if (File.Exists(file) && new FileInfo(file).Length > 200000) File.Delete(file);
        }
        catch (Exception) { file = null; }
    }

    internal static void Write(string line)
    {
        if (file == null) return;
        lock (gate)
            try { File.AppendAllText(file, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + " [" + System.Diagnostics.Process.GetCurrentProcess().Id + "] " + line + Environment.NewLine); }
            catch (Exception) { }
    }
}
