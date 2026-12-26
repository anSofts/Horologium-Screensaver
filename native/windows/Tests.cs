using System;
using System.IO;

class Tests
{
    static int checks;
    static void Check(bool ok)
    {
        if (!ok) throw new Exception("Failed check " + (checks + 1));
        checks++;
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
        Console.WriteLine(checks + " contract checks passed");
    }
}
