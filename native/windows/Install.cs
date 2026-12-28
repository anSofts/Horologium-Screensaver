using System;
using System.IO;
using System.IO.Compression;

// Steps of the installer that need no Windows: they are tested where the packages are built.
internal static class Install
{
    internal const string Program = "Horologium.scr";
    // The same program under a name that opens with a double click, for the Start menu.
    internal const string Settings = "Horologium.exe";
    const string Prefix = "Horologium/";

    // Extracts beside the destination and swaps the folders at the end: a failure leaves the earlier version in place.
    internal static void Extract(Stream payload, string destination)
    {
        string fresh = destination + ".new", old = destination + ".old";
        if (Directory.Exists(destination) && !Ours(destination))
            throw new IOException("Not a Horologium folder: " + destination);
        Remove(fresh);
        Remove(old);
        try
        {
            using (var zip = new ZipArchive(payload, ZipArchiveMode.Read))
                foreach (var item in zip.Entries)
                {
                    if (item.Name.Length == 0) continue;
                    string entry = item.FullName.Replace((char)92, '/');
                    if (!entry.StartsWith(Prefix, StringComparison.Ordinal)) throw new InvalidDataException(entry);
                    string file = Path.GetFullPath(Path.Combine(fresh, entry.Substring(Prefix.Length)));
                    if (!file.StartsWith(fresh + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException(entry);
                    Directory.CreateDirectory(Path.GetDirectoryName(file));
                    using (var input = item.Open())
                    using (var output = new FileStream(file, FileMode.CreateNew, FileAccess.Write))
                        input.CopyTo(output);
                }
            foreach (string needed in new[] { Program, Program + ".config", Settings, "index.html", "options.json", "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll" })
                if (!File.Exists(Path.Combine(fresh, needed))) throw new FileNotFoundException(needed);
            if (Directory.Exists(destination)) Patiently(() => Directory.Move(destination, old));
            try { Patiently(() => Directory.Move(fresh, destination)); }
            catch
            {
                if (Directory.Exists(old)) Directory.Move(old, destination);
                throw;
            }
        }
        catch
        {
            Remove(fresh);
            throw;
        }
        // Left for the next time when something still holds a file.
        try { Remove(old); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    // An antivirus holds new programs for a moment while it reads them, and a folder in use cannot be moved.
    internal static void Patiently(Action action)
    {
        for (int left = 12; ; left--)
        {
            try { action(); return; }
            catch (IOException) { if (left == 0) throw; }
            catch (UnauthorizedAccessException) { if (left == 0) throw; }
            System.Threading.Thread.Sleep(250);
        }
    }

    // Folder of the first installer, which stopped half way on some computers.
    internal static bool RemoveEarlier(string folder)
    {
        if (!File.Exists(Path.Combine(folder, Program)) || !File.Exists(Path.Combine(folder, "index.html"))) return false;
        Remove(folder);
        return true;
    }

    internal static bool Ours(string folder)
    {
        return File.Exists(Path.Combine(folder, Program)) || Directory.GetFileSystemEntries(folder).Length == 0;
    }

    static void Remove(string folder)
    {
        if (Directory.Exists(folder)) Directory.Delete(folder, true);
    }

    // Windows starts the program written in the registry without quotes: a folder with spaces goes in by its short name.
    // The name of the file stays long, or .NET would not find the configuration beside it.
    internal static string ForRegistry(string program, Func<string, string> shorten)
    {
        if (program.IndexOf(' ') < 0) return program;
        string folder = shorten(Path.GetDirectoryName(program));
        return string.IsNullOrEmpty(folder) || folder.IndexOf(' ') >= 0 ? program : Path.Combine(folder, Path.GetFileName(program));
    }
}
