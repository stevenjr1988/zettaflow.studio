param([Parameter(Mandatory)][string]$Title)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class ZfsWindow {
    delegate bool Callback(IntPtr window, IntPtr state);
    [DllImport("user32.dll")] static extern bool EnumWindows(Callback callback, IntPtr state);
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder title, int length);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
    [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr window, int x, int y, int width, int height, bool repaint);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr window, int command);
    public static IntPtr Find(string key) {
        IntPtr result = IntPtr.Zero;
        EnumWindows((window, state) => {
            var title = new StringBuilder(512);
            GetWindowText(window, title, title.Capacity);
            if (!title.ToString().Contains(key)) return true;
            uint pid;
            GetWindowThreadProcessId(window, out pid);
            if (System.Diagnostics.Process.GetProcessById((int)pid).ProcessName != "WindowsTerminal") return true;
            result = window;
            return false;
        }, IntPtr.Zero);
        return result;
    }
}
'@
for ($i = 0; $i -lt 50; $i++) {
    $handle = [ZfsWindow]::Find($Title)
    if ($handle -ne [IntPtr]::Zero) {
        $area = [System.Windows.Forms.Screen]::FromHandle($handle).WorkingArea
        [void][ZfsWindow]::ShowWindow($handle, 9)
        if (![ZfsWindow]::MoveWindow($handle, $area.X, $area.Y, $area.Width, [int]($area.Height / 2), $true)) {
            throw 'Windows could not resize the development window.'
        }
        Write-Host "Sized development window to $($area.Width) x $([int]($area.Height / 2))"
        exit 0
    }
    Start-Sleep -Milliseconds 100
}
Write-Warning "Could not locate the development window for resizing."
