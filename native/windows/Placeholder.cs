using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

// Plain analogue clock on black, while the page loads and whenever it cannot be shown. It draws everything by itself: a control
// of Windows that fails to paint leaves a red cross on white over the whole screen, and never tries again.
internal sealed class Placeholder : Control
{
    internal Placeholder()
    {
        SetStyle(ControlStyles.AllPaintingInWmPaint | ControlStyles.UserPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.ResizeRedraw | ControlStyles.Opaque, true);
        SetStyle(ControlStyles.Selectable, false);
        BackColor = Color.Black;
        TabStop = false;
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        try { Draw(e.Graphics, ClientSize, DateTime.Now); }
        catch (Exception error)
        {
            Journal.Write("placeholder: " + error.Message);
            try { e.Graphics.Clear(Color.Black); }
            catch (Exception) { }
        }
    }

    internal static void Draw(Graphics g, Size size, DateTime now)
    {
        g.Clear(Color.Black);
        float unit = Math.Min(size.Width, size.Height) * 0.00375f;
        if (unit <= 0) return;
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.TranslateTransform(size.Width / 2f, size.Height / 2f);
        g.ScaleTransform(unit, unit);
        for (int i = 0; i < 12; i++) Line(g, i / 12.0, 85, 100, i % 3 == 0 ? 5 : 3, Color.White);
        double minutes = now.Minute + now.Second / 60.0;
        Line(g, (now.Hour + minutes / 60) / 12, 0, 52, 10, Color.White);
        Line(g, minutes / 60, 0, 80, 5, Color.White);
        Line(g, now.Second / 60.0, 0, 90, 2, Color.FromArgb(255, 159, 10));
    }

    static void Line(Graphics g, double turn, float from, float to, float width, Color color)
    {
        double a = 2 * Math.PI * turn;
        float x = (float)Math.Sin(a), y = -(float)Math.Cos(a);
        using (var pen = new Pen(color, width)) g.DrawLine(pen, x * from, y * from, x * to, y * to);
    }
}
