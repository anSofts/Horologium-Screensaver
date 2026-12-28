using System;
using System.IO;
using System.IO.Compression;

class Tests
{
    static int checks;
    static void Check(bool ok)
    {
        if (!ok) throw new Exception("Failed check " + (checks + 1));
        checks++;
    }

    static bool Fails(Action action)
    {
        try { action(); return false; }
        catch (Exception) { return true; }
    }

    static Stream Package(string text, string[] names, params string[] more)
    {
        var memory = new MemoryStream();
        using (var zip = new ZipArchive(memory, ZipArchiveMode.Create, true))
        {
            var all = new System.Collections.Generic.List<string>(names);
            all.AddRange(more);
            foreach (string name in all)
                using (var writer = new StreamWriter(zip.CreateEntry("Horologium/" + name).Open())) writer.Write(text);
        }
        memory.Position = 0;
        return memory;
    }

    static void Main()
    {
        IntPtr parent;
        Check(Contract.Parse(new string[0], out parent) == Mode.Settings);
        Check(Contract.Parse(new[]{"/C:756"}, out parent) == Mode.Settings && parent.ToInt64() == 756);
        Check(Contract.Parse(new[]{"/S"}, out parent) == Mode.Run);
        Check(Contract.Parse(new[]{"/p","456"}, out parent) == Mode.Preview && parent.ToInt64() == 456);
        Check(Contract.Parse(new[]{"/P:123"}, out parent) == Mode.Preview && parent.ToInt64() == 123);
        foreach (var invalid in new[]{"/p", "/p:0", "/p:-2", "/p:1:2", "/s:1", "/a", "/p:18446744073709551616"})
            Check(Contract.Parse(new[]{invalid}, out parent) == Mode.Invalid);
        bool primary;
        Check(!Contract.Valid("[]", out primary));
        Check(!Contract.Valid("{", out primary));
        Check(!Contract.Valid(new string(' ', 16385), out primary));
        var folder = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString());
        string file = Path.Combine(folder, "prefs.json");
        string json = @"{""monitors"":""primary"",""digital"":true,""test"":""');alert(1)//""}";
        Check(Contract.Load(file, out primary) == "{}" && !primary);
        Contract.Save(file, json);
        Check(Contract.Load(file, out primary) == json && primary);
        Check(!Contract.Bootstrap(json, true, false).Contains("alert"));
        Contract.Save(file, "{}");
        Check(Contract.Load(file, out primary) == "{}" && !primary);
        File.WriteAllText(file, "{");
        Check(Contract.Load(file, out primary) == "{}" && !primary);
        File.Delete(file);
        Directory.Delete(folder);
        // Installer: first time, update, and failures that must leave the earlier version as it was.
        string place = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString(), "Horologium");
        Directory.CreateDirectory(Path.GetDirectoryName(place));
        string[] needed = { "Horologium.scr", "Horologium.scr.config", "index.html", "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll" };
        Install.Extract(Package("one", needed, "runtimes/win-x64/native/WebView2Loader.dll"), place);
        Check(File.ReadAllText(Path.Combine(place, "index.html")) == "one");
        Check(File.Exists(Path.Combine(place, "runtimes", "win-x64", "native", "WebView2Loader.dll")));
        Install.Extract(Package("two", needed), place);
        Check(File.ReadAllText(Path.Combine(place, "index.html")) == "two" && !Directory.Exists(Path.Combine(place, "runtimes")));
        Check(!Directory.Exists(place + ".new") && !Directory.Exists(place + ".old"));
        Check(Fails(() => Install.Extract(Package("three", new[] { "index.html" }), place)));
        Check(Fails(() => Install.Extract(Package("four", needed, "../../outside.txt"), place)));
        Check(File.ReadAllText(Path.Combine(place, "index.html")) == "two" && !Directory.Exists(place + ".new"));
        string foreign = Path.Combine(Path.GetDirectoryName(place), "Other");
        Directory.CreateDirectory(foreign);
        File.WriteAllText(Path.Combine(foreign, "mine.txt"), "x");
        Check(Fails(() => Install.Extract(Package("five", needed), foreign)) && File.Exists(Path.Combine(foreign, "mine.txt")));
        Check(!Install.RemoveEarlier(foreign) && Directory.Exists(foreign));
        Check(Install.RemoveEarlier(place) && !Directory.Exists(place));
        Directory.Delete(Path.GetDirectoryName(place), true);
        char s = Path.DirectorySeparatorChar;
        Check(Install.ForRegistry("a" + s + "h.scr", p => { throw new Exception(); }) == "a" + s + "h.scr");
        Check(Install.ForRegistry("a b" + s + "h.scr", p => "AB~1") == "AB~1" + s + "h.scr");
        Check(Install.ForRegistry("a b" + s + "h.scr", p => null) == "a b" + s + "h.scr");
        Console.WriteLine(checks + " contract checks passed");
    }
}
