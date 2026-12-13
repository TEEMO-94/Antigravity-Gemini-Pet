' Gemini Balance Pet — Silent Antigravity Process Watcher (zero console window)
' Automatically launches Gemini Pet whenever a new Antigravity.exe starts.
' Respects manual quit during the same Antigravity session (tracks main host PID).
Option Explicit

Dim fso, shell, wmi, baseDir, electronExe, settingsFile
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
Set wmi = GetObject("winmgmts:\\.\root\cimv2")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
electronExe = baseDir & "\node_modules\electron\dist\electron.exe"
settingsFile = baseDir & "\user-settings.json"

' Prevent duplicate watcher instances
Function CountWatchers()
  On Error Resume Next
  Dim procs, p, cnt
  cnt = 0
  Set procs = wmi.ExecQuery("SELECT CommandLine FROM Win32_Process WHERE Name='wscript.exe'")
  For Each p In procs
    If Not IsNull(p.CommandLine) Then
      If InStr(1, p.CommandLine, "antigravity-watcher.vbs", 1) > 0 Then
        cnt = cnt + 1
      End If
    End If
  Next
  CountWatchers = cnt
End Function

If CountWatchers() > 1 Then WScript.Quit 0

Function FollowEnabled()
  On Error Resume Next
  If Not fso.FileExists(settingsFile) Then
    FollowEnabled = True
    Exit Function
  End If
  Dim ts, txt
  Set ts = fso.OpenTextFile(settingsFile, 1, False)
  txt = ts.ReadAll()
  ts.Close
  If InStr(1, txt, """followAntigravity"": false", 1) > 0 Or InStr(1, txt, """followAntigravity"":false", 1) > 0 Then
    FollowEnabled = False
  Else
    FollowEnabled = True
  End If
End Function

Function GetAntigravityRootPid()
  On Error Resume Next
  Dim procs, p, minPid
  minPid = 0
  Set procs = wmi.ExecQuery("SELECT ProcessId FROM Win32_Process WHERE Name='Antigravity.exe'")
  For Each p In procs
    If minPid = 0 Or p.ProcessId < minPid Then minPid = p.ProcessId
  Next
  GetAntigravityRootPid = minPid
End Function

Function IsPetRunning()
  On Error Resume Next
  Dim procs, p
  Set procs = wmi.ExecQuery("SELECT CommandLine FROM Win32_Process WHERE Name='electron.exe'")
  For Each p In procs
    If Not IsNull(p.CommandLine) Then
      If InStr(1, p.CommandLine, baseDir, 1) > 0 Then
        IsPetRunning = True
        Exit Function
      End If
    End If
  Next
  IsPetRunning = False
End Function

Dim lastLaunchedPid, curPid
lastLaunchedPid = 0

Do
  If Not FollowEnabled() Then
    WScript.Quit 0
  End If

  curPid = GetAntigravityRootPid()
  If curPid > 0 Then
    If curPid <> lastLaunchedPid Then
      If Not IsPetRunning() And fso.FileExists(electronExe) Then
        shell.Run """" & electronExe & """ """ & baseDir & """ --from-watcher", 0, False
      End If
      lastLaunchedPid = curPid
    End If
  Else
    lastLaunchedPid = 0
  End If

  WScript.Sleep 4000
Loop
