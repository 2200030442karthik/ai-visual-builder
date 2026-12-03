; Inno Setup Script for SL Editor
; Produces a single, standalone Setup executable (SL-Editor-Setup.exe)
; Installs per-user without requiring administrator rights

#define MyAppName "AI SL Smart Design"
#define MyAppVersion "10.30"
#define MyAppPublisher "Simplilearn"
#define MyAppURL "https://www.simplilearn.com"
#define MyAppExeName "run_server.pyw"

[Setup]
AppId={{2F01D600-C9EC-4D94-ADE9-69B8B6F0BFA7}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={localappdata}\Programs\AIVisualBuilderPilot
DefaultGroupName=AI SL Smart Design
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
OutputBaseFilename=AI-SL-Smart-Design-Setup
OutputDir=..\..\Dist_Installer
Compression=lzma2/ultra64
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern
UninstallDisplayIcon={app}\app\assets\icon-32.png
UninstallDisplayName={#MyAppName}
CloseApplications=force
RestartApplications=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Files]
; Copy everything staged by build-stage.ps1
Source: "..\..\Build_Stage\AI SL Smart Design\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "Setup-PostInstall.ps1"; DestDir: "{app}"; Flags: ignoreversion
Source: "Setup-Uninstall.ps1"; DestDir: "{app}"; Flags: ignoreversion
Source: "Check-AI-SL-Smart-Design.ps1"; DestDir: "{app}"; Flags: ignoreversion

; 12/2026: no PowerPoint registration here - the ribbon comes from Microsoft 365 Centralized Deployment
; (Dist_Installer\manifest-m365-central.xml, uploaded once in the admin center). Setup-PostInstall.ps1 removes an
; earlier installer's developer registration of this add-in.

[Icons]
; Startup shortcut so the local service runs automatically on login
Name: "{userstartup}\AI SL Smart Design Service"; Filename: "{app}\runtime\pythonw.exe"; Parameters: """{app}\app\run_server.pyw"""; WorkingDir: "{app}\app"
; Start menu > AI SL Smart Design > Check AI SL Smart Design: a read-only health check (installed, service, certificate,
; activation, admin-center deployment reached PowerPoint, company add-ins)
Name: "{userprograms}\AI SL Smart Design\Check AI SL Smart Design"; Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Check-AI-SL-Smart-Design.ps1"""; WorkingDir: "{app}"

[Run]
; Run the automated registration script silently during install
Filename: "powershell.exe"; Parameters: "-ExecutionPolicy Bypass -NoProfile -WindowStyle Hidden -File ""{app}\Setup-PostInstall.ps1"" -AppDir ""{app}"""; Flags: waituntilterminated; Description: "Setting up AI SL Smart Design in PowerPoint"

[UninstallRun]
; Clean up PowerPoint registration and certificates on uninstall
Filename: "powershell.exe"; Parameters: "-ExecutionPolicy Bypass -NoProfile -WindowStyle Hidden -File ""{app}\Setup-Uninstall.ps1"" -AppDir ""{app}"""; Flags: waituntilterminated; RunOnceId: "SLEditorUninstall"

[Code]
procedure StopRunningProcesses();
var
  ResultCode: Integer;
begin
  // Terminate any running python/pythonw instances of AI Visual Builder / AI SL Smart Design or holding port 44317
  Exec('powershell.exe', '-NoProfile -ExecutionPolicy Bypass -Command "Get-Process python*, pythonw* -ErrorAction SilentlyContinue | Where-Object { $_.Path -like ''*AIVisualBuilder*'' } | Stop-Process -Force -ErrorAction SilentlyContinue; Get-NetTCPConnection -LocalPort 44317 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"', '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  Sleep(600);
end;

// 10.25: the company's add-ins are changed only while PowerPoint is closed (it holds them open)
function PowerPointRunning(): Boolean;
var
  ResultCode: Integer;
begin
  Exec('cmd.exe', '/c tasklist /FI "IMAGENAME eq POWERPNT.EXE" | find /I "POWERPNT.EXE" >nul', '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  Result := (ResultCode = 0);
end;

function WaitForPowerPoint(): Boolean;
begin
  Result := True;
  while PowerPointRunning() do
  begin
    if MsgBox('Please save your work and close PowerPoint, then press OK to continue.' + #13#10 + 'AI SL Smart Design sets itself up in PowerPoint while it is closed.', mbInformation, MB_OKCANCEL) = IDCANCEL then
    begin
      Result := False;
      exit;
    end;
  end;
end;

function InitializeSetup(): Boolean;
begin
  StopRunningProcesses();
  Result := WaitForPowerPoint();
end;

function InitializeUninstall(): Boolean;
begin
  Result := WaitForPowerPoint();
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  StopRunningProcesses();
  Result := '';
end;
