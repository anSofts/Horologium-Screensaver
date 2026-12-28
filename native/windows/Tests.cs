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

    static void Main(string[] args)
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
        // Mouse: the jump from the corner at the start is no movement, a trembling pointer neither, a hand is.
        var mouse = new Dismissal();
        Check(!mouse.Moved(0.2, true, 0, 0) && !mouse.Moved(0.4, false, 0, 0) && !mouse.Moved(1.0, true, 900, 500));
        Check(!mouse.Moved(1.6, false, 0, 0) && !mouse.Moved(1.8, true, 900, 500) && !mouse.Moved(2.0, true, 906, 495));
        Check(!mouse.Moved(2.2, true, 930, 500) && !mouse.Moved(2.4, true, 900, 500));
        Check(!mouse.Moved(2.6, true, 930, 500) && mouse.Moved(2.8, true, 960, 520));

        // Options: the real list, both languages, there and back.
        string schema = File.ReadAllText(args[0]);
        var options = Options.Read(schema, true);
        Check(options.Count == 20 && options[0].Key == "calibre" && options[0].Label == "Calibro" && Options.Read(schema, false)[0].Label == "Calibre");
        Check(options[0].Choices.Length == 6 && Array.IndexOf(options[0].Choices, "Breguet 569") == 5);
        var fps = options.Find(o => o.Key == "fps");
        Check((double)fps.Default == 30 && fps.Choices.Length == 3 && fps.ChoiceNames[2] == "60");
        Check(options.Find(o => o.Key == "monitors").ChoiceNames[1] == "Solo principale" && options.Find(o => o.Key == "date").Default is bool);
        var values = Options.Values(options, "{}");
        Check(values.Count == 20 && (string)values["calibre"] == "NH35A" && (bool)values["date"]);
        values["calibre"] = "Breguet 569"; values["fps"] = 60.0; values["digital"] = true;
        string written = Options.Json(values);
        Check(Contract.Valid(written, out primary));
        var again = Options.Values(options, written);
        Check((string)again["calibre"] == "Breguet 569" && (double)again["fps"] == 60 && (bool)again["digital"] && (double)again["size"] == 75);
        var odd = Options.Values(options, @"{""calibre"":""gone"",""fps"":17,""date"":""yes"",""size"":60}");
        Check((string)odd["calibre"] == "NH35A" && (double)odd["fps"] == 30 && (bool)odd["date"] && (double)odd["size"] == 60);
        Check((string)Options.Values(options, "not json")["calibre"] == "NH35A");
        Check(Options.Json(new System.Collections.Generic.Dictionary<string, object> { { "a", "x\"\\\n" } }) == "{\"a\":\"x\\\"\\\\\\u000a\"}");

        // Installer: first time, update, and failures that must leave the earlier version as it was.
        string place = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString(), "Horologium");
        Directory.CreateDirectory(Path.GetDirectoryName(place));
        string[] needed = { "Horologium.scr", "Horologium.scr.config", "Horologium.exe", "index.html", "options.json", "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll" };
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
