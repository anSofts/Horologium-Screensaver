using System;
using System.IO;
using System.Text;
using System.Xml;
using System.Xml.Linq;
using System.Runtime.Serialization.Json;
using System.Globalization;

internal enum Mode { Settings, Preview, Run, Invalid }

internal static class Contract
{
    internal static Mode Parse(string[] args, out IntPtr owner)
    {
        owner = IntPtr.Zero;
        if (args.Length == 0) return Mode.Settings;
        string[] pair = args[0].Split(':');
        if (args.Length > 2 || pair.Length > 2 || (args.Length == 2 && pair.Length != 1))
            return Mode.Invalid;

        string flag = pair[0].ToLowerInvariant();
        if (flag == "/s") return args.Length == 1 && pair.Length == 1 ? Mode.Run : Mode.Invalid;
        if (flag != "/p" && flag != "/c") return Mode.Invalid;
        string value = pair.Length == 2 ? pair[1] : args.Length == 2 ? args[1] : null;
        if (value != null)
        {
            ulong handle;
            if (!ulong.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out handle)
                || (IntPtr.Size == 4 && handle > uint.MaxValue)) return Mode.Invalid;
            owner = IntPtr.Size == 4 ? new IntPtr(unchecked((int)handle)) : new IntPtr(unchecked((long)handle));
        }
        if (flag == "/c") return Mode.Settings;
        return owner == IntPtr.Zero ? Mode.Invalid : Mode.Preview;
    }

    // Treat preferences as untrusted data, never as script or serialized CLR types.
    internal static bool Valid(string json, out bool primaryOnly)
    {
        primaryOnly = false;
        if (string.IsNullOrEmpty(json) || json.Length > 16384) return false;
        try
        {
            using (var reader = JsonReaderWriterFactory.CreateJsonReader(
                Encoding.UTF8.GetBytes(json), new XmlDictionaryReaderQuotas { MaxDepth = 8 }))
            {
                XElement root = XDocument.Load(reader).Root;
                if ((string)root.Attribute("type") != "object") return false;
                primaryOnly = (string)root.Element("monitors") == "primary";
                return true;
            }
        }
        catch (Exception) { return false; }
    }

    internal static string Load(string path, out bool primaryOnly)
    {
        try
        {
            if (new FileInfo(path).Length <= 65536)
            {
                string json = File.ReadAllText(path);
                if (Valid(json, out primaryOnly)) return json;
            }
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
        primaryOnly = false;
        return "{}";
    }

    internal static void Save(string path, string json)
    {
        if (!Valid(json, out _)) throw new InvalidDataException();
        Directory.CreateDirectory(Path.GetDirectoryName(path));
        string temp = path + "." + Guid.NewGuid().ToString("N");
        try
        {
            File.WriteAllText(temp, json);
            if (File.Exists(path)) File.Replace(temp, path, null);
            else File.Move(temp, path);
        }
        finally { File.Delete(temp); }
    }

    internal static string Bootstrap(string json, bool settings, bool secondary)
    {
        string payload = Convert.ToBase64String(Encoding.UTF8.GetBytes(json));
        return "(()=>{let config={};try{config=JSON.parse(new TextDecoder().decode(" +
            "Uint8Array.from(atob('" + payload + "'),c=>c.charCodeAt(0))))}catch{}" +
            "window.horo={config,settings:" + (settings ? "true" : "false") +
            ",secondary:" + (secondary ? "true" : "false") + ",plain:true}})()";
    }
}
