using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Runtime.Serialization.Json;
using System.Text;
using System.Xml;
using System.Xml.Linq;

// The options and their texts come from the same registry as the clock (options.json); here they become controls and JSON.
internal sealed class Option
{
    internal string Key, Label;
    internal object Default;              // string, double or bool
    internal object[] Choices;            // null for a switch or a number
    internal string[] ChoiceNames;
}

internal static class Options
{
    static XElement Parse(string json)
    {
        using (var reader = JsonReaderWriterFactory.CreateJsonReader(Encoding.UTF8.GetBytes(json), new XmlDictionaryReaderQuotas()))
            return XDocument.Load(reader).Root;
    }

    static XElement Child(XElement parent, string key)
    {
        if (parent == null) return null;
        // Names that are not valid in XML arrive as <a:item item="name">.
        return parent.Elements().FirstOrDefault(e => (string)e.Attribute("item") == key || e.Name.LocalName == key);
    }

    static object Value(XElement e)
    {
        if (e == null) return null;
        switch ((string)e.Attribute("type"))
        {
            case "boolean": return e.Value == "true";
            case "number": return double.Parse(e.Value, CultureInfo.InvariantCulture);
            case "string": return e.Value;
            default: return null;
        }
    }

    static string Text(string pair, bool it)
    {
        string[] parts = pair.Split('|');
        return it ? parts[0] : parts[parts.Length - 1];
    }

    internal static List<Option> Read(string schema, bool it)
    {
        XElement root = Parse(schema), labels = Child(root, "labels"), defaults = Child(root, "defaults"), choices = Child(root, "choices"), names = Child(root, "names");
        var all = new List<Option>();
        foreach (string key in Child(root, "keys").Elements().Select(e => e.Value))
        {
            var option = new Option { Key = key, Label = Text(Child(labels, key).Value, it), Default = Value(Child(defaults, key)) };
            XElement list = Child(choices, key);
            if (list != null)
            {
                option.Choices = list.Elements().Select(Value).ToArray();
                option.ChoiceNames = option.Choices.Select(c =>
                {
                    string text = Convert.ToString(c, CultureInfo.CurrentCulture);
                    XElement name = Child(names, text);
                    return name == null ? text : Text(name.Value, it);
                }).ToArray();
            }
            all.Add(option);
        }
        return all;
    }

    // Saved values that still make sense; the default for the others.
    internal static Dictionary<string, object> Values(List<Option> options, string json)
    {
        XElement saved = null;
        try { saved = Parse(json); }
        catch (XmlException) { }
        catch (FormatException) { }
        var values = new Dictionary<string, object>();
        foreach (var o in options)
        {
            object v = Value(Child(saved, o.Key));
            bool fits = v != null && v.GetType() == o.Default.GetType() && (o.Choices == null || o.Choices.Contains(v));
            values[o.Key] = fits ? v : o.Default;
        }
        return values;
    }

    internal static string Json(Dictionary<string, object> values)
    {
        var text = new StringBuilder("{");
        foreach (var pair in values)
        {
            if (text.Length > 1) text.Append(',');
            text.Append(Quote(pair.Key)).Append(':');
            if (pair.Value is bool) text.Append((bool)pair.Value ? "true" : "false");
            else if (pair.Value is double) text.Append(((double)pair.Value).ToString("R", CultureInfo.InvariantCulture));
            else text.Append(Quote((string)pair.Value));
        }
        return text.Append('}').ToString();
    }

    static string Quote(string s)
    {
        var q = new StringBuilder("\"");
        foreach (char c in s)
            if (c == '"' || c == (char)92) q.Append((char)92).Append(c);
            else if (c < ' ') q.Append((char)92).Append('u').Append(((int)c).ToString("x4"));
            else q.Append(c);
        return q.Append('"').ToString();
    }
}
