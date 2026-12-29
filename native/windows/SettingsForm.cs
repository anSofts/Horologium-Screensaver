using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Windows.Forms;

// Ordinary window with ordinary controls. It is nobody's child: the screen saver dialog of Windows waits while the options are
// open, and a window that belongs to it would wait too, without ever being drawn. It needs neither WebView2 nor that dialog.
internal sealed class SettingsForm : Form
{
    readonly bool it = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "it";
    readonly List<Option> options;
    readonly Dictionary<string, Control> controls = new Dictionary<string, Control>();
    readonly string preferences;

    string T(string italian, string english) { return it ? italian : english; }

    internal SettingsForm(string schema, string preferences)
    {
        this.preferences = preferences;
        options = Options.Read(File.ReadAllText(schema), it);
        Text = T("Impostazioni di Horologium", "Horologium settings");
        Font = SystemFonts.MessageBoxFont;
        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        FormBorderStyle = FormBorderStyle.Sizable;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        ShowInTaskbar = true;
        ClientSize = new Size(520, Math.Min(690, Screen.PrimaryScreen.WorkingArea.Height - 80));
        MinimumSize = new Size(420, 320);

        var table = new TableLayoutPanel { Dock = DockStyle.Fill, AutoScroll = true, ColumnCount = 2, Padding = new Padding(12, 10, 12, 4) };
        table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 58));
        table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 42));
        foreach (var o in options)
        {
            Control control;
            if (o.Choices != null)
            {
                var list = new ComboBox { DropDownStyle = ComboBoxStyle.DropDownList };
                list.Items.AddRange(o.ChoiceNames);
                list.SelectedIndexChanged += (s, e) => Relate();
                control = list;
            }
            else if (o.Default is bool)
            {
                var box = new CheckBox { AutoSize = true };
                box.CheckedChanged += (s, e) => Relate();
                control = box;
            }
            else control = new NumericUpDown { Minimum = o.Key == "size" ? 40 : 35, Maximum = o.Key == "size" ? 88 : 100 };
            control.Anchor = AnchorStyles.Left | AnchorStyles.Right;
            control.AccessibleName = o.Label;
            var label = new Label { Text = o.Label, AutoSize = true, Anchor = AnchorStyles.Left, Margin = new Padding(3, 6, 3, 6) };
            table.Controls.Add(label);
            table.Controls.Add(control);
            controls[o.Key] = control;
        }

        var bar = new FlowLayoutPanel { Dock = DockStyle.Bottom, FlowDirection = FlowDirection.RightToLeft, AutoSize = true, Padding = new Padding(8) };
        Button save = Button(T("Salva", "Save"), (s, e) => { if (Store()) Close(); });
        Button cancel = Button(T("Annulla", "Cancel"), (s, e) => Close());
        bar.Controls.AddRange(new Control[] { cancel, save,
            Button(T("Salva e prova", "Save and try"), (s, e) => { if (Store()) Try(); }),
            Button(T("Ripristina", "Defaults"), (s, e) => Fill("{}")) });
        AcceptButton = save;
        CancelButton = cancel;
        Controls.Add(table);
        Controls.Add(bar);
        Fill(Contract.Load(preferences, out _));
        // Opened from another program, it could stay behind it.
        Shown += (s, e) => { TopMost = true; Activate(); TopMost = false; };
    }

    static Button Button(string text, EventHandler click)
    {
        var b = new Button { Text = text, AutoSize = true, Padding = new Padding(6, 2, 6, 2) };
        b.Click += click;
        return b;
    }

    void Fill(string json)
    {
        var values = Options.Values(options, json);
        foreach (var o in options)
        {
            object v = values[o.Key];
            if (controls[o.Key] is ComboBox list) list.SelectedIndex = Array.IndexOf(o.Choices, v);
            else if (controls[o.Key] is CheckBox box) box.Checked = (bool)v;
            else if (controls[o.Key] is NumericUpDown number) number.Value = Math.Max(number.Minimum, Math.Min(number.Maximum, (decimal)(double)v));
        }
        // The value of the options is the chosen one, whatever the mode shown before had made of the box.
        var digital = (CheckBox)controls["digital"];
        digital.Enabled = true;
        digital.Checked = (bool)values["digital"];
        Relate();
    }

    Dictionary<string, object> Current()
    {
        var values = new Dictionary<string, object>();
        foreach (var o in options)
        {
            if (controls[o.Key] is ComboBox list) values[o.Key] = o.Choices[Math.Max(0, list.SelectedIndex)];
            else if (controls[o.Key] is CheckBox box) values[o.Key] = o.Key == "digital" && !box.Enabled ? chosenDigital : box.Checked;
            else values[o.Key] = (double)((NumericUpDown)controls[o.Key]).Value;
        }
        return values;
    }

    // The digital time as chosen, while Cinematic shows it as on.
    bool chosenDigital;

    // Options that have no effect with the others as they are.
    void Relate()
    {
        if (controls.Count < options.Count) return;
        var now = Current();
        bool cinematic = Equals(now["mode"], "cinematic");
        controls["speed"].Enabled = controls["interval"].Enabled = cinematic;
        // The animated modes run at 60 by themselves.
        controls["fps"].Enabled = Equals(now["mode"], "classic");
        // Cinematic always writes the time: the box shows it, and what was chosen for the other modes is kept.
        var digital = (CheckBox)controls["digital"];
        if (cinematic == digital.Enabled)
        {
            if (cinematic) chosenDigital = digital.Checked;
            digital.Enabled = !cinematic;
            digital.Checked = cinematic || chosenDigital;
        }
        controls["period"].Enabled = Equals(now["rotation"], true);
        controls["format"].Enabled = digital.Checked;
    }

    bool Store()
    {
        try
        {
            Contract.Save(preferences, Options.Json(Current()));
            return true;
        }
        catch (Exception e)
        {
            MessageBox.Show(this, T("Salvataggio non riuscito.", "Could not save.") + "\n" + preferences + "\n\n" + e.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return false;
        }
    }

    void Try()
    {
        try { Process.Start(new ProcessStartInfo(Application.ExecutablePath, "/s") { UseShellExecute = false }); }
        catch (Exception e) { MessageBox.Show(this, e.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Warning); }
    }
}
