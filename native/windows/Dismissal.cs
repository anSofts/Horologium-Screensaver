using System;

// Decides when the mouse has really been moved. A protected screen saver starts on a desktop of its own: until Windows shows
// it, the place of the pointer cannot be read, or is read as the corner of the screen, and then jumps to the true one.
internal sealed class Dismissal
{
    internal const double Settling = 1.5; // seconds
    const int Distance = 10;              // pixels: a desk that trembles is not a hand
    bool anchored;
    int x0, y0, away;

    // `read`: whether the place could be read. True at the second reading in a row far from the first good one.
    internal bool Moved(double seconds, bool read, int x, int y)
    {
        if (!read || seconds < Settling) return false;
        if (!anchored)
        {
            anchored = true;
            x0 = x;
            y0 = y;
            return false;
        }
        if (Math.Abs(x - x0) <= Distance && Math.Abs(y - y0) <= Distance)
        {
            away = 0;
            return false;
        }
        return ++away >= 2;
    }
}
