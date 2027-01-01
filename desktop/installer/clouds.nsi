; Instalator „Wszystkie Twoje Chmury by Paker” – NSIS 3, kodowanie UTF-8
Unicode true
ManifestDPIAware true
!define APPNAME "Clouds by Paker"
!define EXE "Clouds by Paker.exe"
!ifndef VERSION
  !define VERSION "0.9.5"
!endif
!ifndef SRCDIR
  !define SRCDIR "dist\win-unpacked"
!endif
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\PakerClouds"

OutFile "Clouds-Setup-${VERSION}.exe"
InstallDir "$PROGRAMFILES64\Clouds by Paker"
InstallDirRegKey HKLM "${UNINSTKEY}" "InstallLocation"
RequestExecutionLevel admin
SetCompressor /SOLID lzma
SetCompressorDictSize 64
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "Instalator ${APPNAME}"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Copyright © 2026 PakerSoft (pakersoft.com) – licencja GPL v3"
VIAddVersionKey "CompanyName" "PakerSoft"

!include "MUI2.nsh"
!include "x64.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "skroty.nsh"
!include "wznowienie.nsh"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_ABORTWARNING
!define MUI_LANGDLL_REGISTRY_ROOT "HKLM"
!define MUI_LANGDLL_REGISTRY_KEY "Software\Paker\Clouds"
!define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"

!define MUI_WELCOMEPAGE_TITLE "$(T_WELCOME)"
!define MUI_WELCOMEPAGE_TEXT "$(T_WELCOME_TEXT)"

!define MUI_PAGE_CUSTOMFUNCTION_SHOW WelcomeAnimShow
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE WelcomeAnimLeave
!insertmacro MUI_PAGE_WELCOME
Page custom LangPageShow LangPageLeave

; ───── animowany ekran powitalny (4 klatki, kolejność tam i z powrotem) ─────
Var AnimIdx
Var AnimImg
Function WelcomeAnimShow
  InitPluginsDir
  File "/oname=$PLUGINSDIR\wa1.bmp" "welcome-1.bmp"
  File "/oname=$PLUGINSDIR\wa2.bmp" "welcome-2.bmp"
  File "/oname=$PLUGINSDIR\wa3.bmp" "welcome-3.bmp"
  File "/oname=$PLUGINSDIR\wa4.bmp" "welcome-4.bmp"
  StrCpy $AnimIdx 0
  StrCpy $AnimImg ""
  ${NSD_CreateTimer} WelcomeAnimTick 200
FunctionEnd
Function WelcomeAnimTick
  Push $0
  IntOp $AnimIdx $AnimIdx + 1
  ${If} $AnimIdx >= 6
    StrCpy $AnimIdx 0
  ${EndIf}
  ${If} $AnimIdx > 3
    IntOp $0 7 - $AnimIdx
  ${Else}
    IntOp $0 $AnimIdx + 1
  ${EndIf}
  ${If} $AnimImg != ""
    ${NSD_FreeImage} $AnimImg
  ${EndIf}
  ${NSD_SetStretchedImage} $mui.WelcomePage.Image "$PLUGINSDIR\wa$0.bmp" $AnimImg
  Pop $0
FunctionEnd
Function WelcomeAnimLeave
  ${NSD_KillTimer} WelcomeAnimTick
FunctionEnd

!insertmacro MUI_PAGE_LICENSE "license.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "$(T_FINISH)"
!define MUI_FINISHPAGE_TEXT "$(T_FINISH_TEXT)"
!define MUI_FINISHPAGE_RUN ""
!define MUI_FINISHPAGE_RUN_TEXT "$(T_RUN)"
!define MUI_FINISHPAGE_RUN_FUNCTION RunAsUser
!define MUI_PAGE_CUSTOMFUNCTION_SHOW FinishImgShow
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!define LP_FULL
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Polish"
!insertmacro MUI_LANGUAGE "German"
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "Spanish"
!insertmacro MUI_LANGUAGE "Italian"
!insertmacro MUI_LANGUAGE "PortugueseBR"
!insertmacro MUI_LANGUAGE "Dutch"
!insertmacro MUI_LANGUAGE "Czech"
!insertmacro MUI_LANGUAGE "Slovak"
!insertmacro MUI_LANGUAGE "Ukrainian"
!insertmacro MUI_LANGUAGE "Russian"
!insertmacro MUI_LANGUAGE "Turkish"
!insertmacro MUI_LANGUAGE "SimpChinese"
!include "langpage.nsh"
!insertmacro MUI_RESERVEFILE_LANGDLL

LangString APPTITLE ${LANG_POLISH} "Wszystkie Twoje Chmury by Paker"
LangString T_WELCOME ${LANG_POLISH} "Wszystkie Twoje Chmury by Paker"
LangString T_WELCOME_TEXT ${LANG_POLISH} "Połącz swoje chmury i miej wszystkie pliki w jednym oknie. Program łączy się z nimi prosto z tego komputera.$\r$\n$\r$\nWersja testowa."
LangString T_FINISH ${LANG_POLISH} "Gotowe"
LangString T_FINISH_TEXT ${LANG_POLISH} "Program Wszystkie Twoje Chmury by Paker jest zainstalowany."
LangString T_RUN ${LANG_POLISH} "Uruchom program Wszystkie Twoje Chmury by Paker"
LangString M_X64 ${LANG_POLISH} "Ten program wymaga 64-bitowego Windows 10 lub 11."
LangString M_SHORTCUT ${LANG_POLISH} "wszystkie chmury w jednym oknie"
LangString APPTITLE ${LANG_ENGLISH} "All Your Clouds by Paker"
LangString T_WELCOME ${LANG_ENGLISH} "All Your Clouds by Paker"
LangString T_WELCOME_TEXT ${LANG_ENGLISH} "Connect your clouds and have all your files in one window. The program connects to them directly from this computer.$\r$\n$\r$\nTest version."
LangString T_FINISH ${LANG_ENGLISH} "Done"
LangString T_FINISH_TEXT ${LANG_ENGLISH} "All Your Clouds by Paker – done."
LangString T_RUN ${LANG_ENGLISH} "Run All Your Clouds by Paker"
LangString M_X64 ${LANG_ENGLISH} "This program requires 64-bit Windows 10 or 11."
LangString M_SHORTCUT ${LANG_ENGLISH} "all your clouds in one window"
LangString APPTITLE ${LANG_GERMAN} "Alle deine Clouds by Paker"
LangString T_WELCOME ${LANG_GERMAN} "Alle deine Clouds by Paker"
LangString T_WELCOME_TEXT ${LANG_GERMAN} "Verbinden Sie Ihre Clouds und haben Sie alle Dateien in einem Fenster. Das Programm verbindet sich direkt von diesem Computer aus.$\r$\n$\r$\nTestversion."
LangString T_FINISH ${LANG_GERMAN} "Fertig"
LangString T_FINISH_TEXT ${LANG_GERMAN} "Alle deine Clouds by Paker – fertig."
LangString T_RUN ${LANG_GERMAN} "Alle deine Clouds by Paker starten"
LangString M_X64 ${LANG_GERMAN} "Dieses Programm benötigt Windows 10 oder 11 (64 Bit)."
LangString M_SHORTCUT ${LANG_GERMAN} "alle Clouds in einem Fenster"
LangString APPTITLE ${LANG_FRENCH} "Tous vos Clouds by Paker"
LangString T_WELCOME ${LANG_FRENCH} "Tous vos Clouds by Paker"
LangString T_WELCOME_TEXT ${LANG_FRENCH} "Reliez vos clouds et retrouvez tous vos fichiers dans une fenêtre. Le programme s’y connecte directement depuis cet ordinateur.$\r$\n$\r$\nVersion de test."
LangString T_FINISH ${LANG_FRENCH} "Terminé"
LangString T_FINISH_TEXT ${LANG_FRENCH} "Tous vos Clouds by Paker – terminé."
LangString T_RUN ${LANG_FRENCH} "Lancer Tous vos Clouds by Paker"
LangString M_X64 ${LANG_FRENCH} "Ce programme nécessite Windows 10 ou 11 en 64 bits."
LangString M_SHORTCUT ${LANG_FRENCH} "tous vos clouds dans une fenêtre"
LangString APPTITLE ${LANG_SPANISH} "Todas tus Nubes by Paker"
LangString T_WELCOME ${LANG_SPANISH} "Todas tus Nubes by Paker"
LangString T_WELCOME_TEXT ${LANG_SPANISH} "Conecta tus nubes y ten todos los archivos en una ventana. El programa se conecta directamente desde este equipo.$\r$\n$\r$\nVersión de prueba."
LangString T_FINISH ${LANG_SPANISH} "Listo"
LangString T_FINISH_TEXT ${LANG_SPANISH} "Todas tus Nubes by Paker – listo."
LangString T_RUN ${LANG_SPANISH} "Ejecutar Todas tus Nubes by Paker"
LangString M_X64 ${LANG_SPANISH} "Este programa requiere Windows 10 u 11 de 64 bits."
LangString M_SHORTCUT ${LANG_SPANISH} "todas tus nubes en una ventana"
LangString APPTITLE ${LANG_ITALIAN} "Tutti i tuoi Cloud by Paker"
LangString T_WELCOME ${LANG_ITALIAN} "Tutti i tuoi Cloud by Paker"
LangString T_WELCOME_TEXT ${LANG_ITALIAN} "Collega i tuoi cloud e trova tutti i file in una finestra. Il programma si connette direttamente da questo computer.$\r$\n$\r$\nVersione di prova."
LangString T_FINISH ${LANG_ITALIAN} "Fine"
LangString T_FINISH_TEXT ${LANG_ITALIAN} "Tutti i tuoi Cloud by Paker – fine."
LangString T_RUN ${LANG_ITALIAN} "Avvia Tutti i tuoi Cloud by Paker"
LangString M_X64 ${LANG_ITALIAN} "Questo programma richiede Windows 10 o 11 a 64 bit."
LangString M_SHORTCUT ${LANG_ITALIAN} "tutti i cloud in una finestra"
LangString APPTITLE ${LANG_PORTUGUESEBR} "Todas as suas Nuvens by Paker"
LangString T_WELCOME ${LANG_PORTUGUESEBR} "Todas as suas Nuvens by Paker"
LangString T_WELCOME_TEXT ${LANG_PORTUGUESEBR} "Ligue as suas nuvens e tenha todos os ficheiros numa janela. O programa liga-se diretamente a partir deste computador.$\r$\n$\r$\nVersão de teste."
LangString T_FINISH ${LANG_PORTUGUESEBR} "Concluído"
LangString T_FINISH_TEXT ${LANG_PORTUGUESEBR} "Todas as suas Nuvens by Paker – concluído."
LangString T_RUN ${LANG_PORTUGUESEBR} "Executar Todas as suas Nuvens by Paker"
LangString M_X64 ${LANG_PORTUGUESEBR} "Este programa requer Windows 10 ou 11 de 64 bits."
LangString M_SHORTCUT ${LANG_PORTUGUESEBR} "todas as nuvens numa janela"
LangString APPTITLE ${LANG_DUTCH} "Al je Clouds by Paker"
LangString T_WELCOME ${LANG_DUTCH} "Al je Clouds by Paker"
LangString T_WELCOME_TEXT ${LANG_DUTCH} "Koppel je clouds en heb al je bestanden in één venster. Het programma maakt rechtstreeks verbinding vanaf deze computer.$\r$\n$\r$\nTestversie."
LangString T_FINISH ${LANG_DUTCH} "Klaar"
LangString T_FINISH_TEXT ${LANG_DUTCH} "Al je Clouds by Paker – klaar."
LangString T_RUN ${LANG_DUTCH} "Al je Clouds by Paker starten"
LangString M_X64 ${LANG_DUTCH} "Dit programma vereist 64-bits Windows 10 of 11."
LangString M_SHORTCUT ${LANG_DUTCH} "al je clouds in één venster"
LangString APPTITLE ${LANG_CZECH} "Všechny tvé Cloudy by Paker"
LangString T_WELCOME ${LANG_CZECH} "Všechny tvé Cloudy by Paker"
LangString T_WELCOME_TEXT ${LANG_CZECH} "Připojte své cloudy a mějte všechny soubory v jednom okně. Program se k nim připojuje přímo z tohoto počítače.$\r$\n$\r$\nTestovací verze."
LangString T_FINISH ${LANG_CZECH} "Hotovo"
LangString T_FINISH_TEXT ${LANG_CZECH} "Všechny tvé Cloudy by Paker – hotovo."
LangString T_RUN ${LANG_CZECH} "Spustit Všechny tvé Cloudy by Paker"
LangString M_X64 ${LANG_CZECH} "Tento program vyžaduje 64bitový Windows 10 nebo 11."
LangString M_SHORTCUT ${LANG_CZECH} "všechny cloudy v jednom okně"
LangString APPTITLE ${LANG_SLOVAK} "Všetky tvoje Cloudy by Paker"
LangString T_WELCOME ${LANG_SLOVAK} "Všetky tvoje Cloudy by Paker"
LangString T_WELCOME_TEXT ${LANG_SLOVAK} "Pripojte svoje cloudy a majte všetky súbory v jednom okne. Program sa k nim pripája priamo z tohto počítača.$\r$\n$\r$\nTestovacia verzia."
LangString T_FINISH ${LANG_SLOVAK} "Hotovo"
LangString T_FINISH_TEXT ${LANG_SLOVAK} "Všetky tvoje Cloudy by Paker – hotovo."
LangString T_RUN ${LANG_SLOVAK} "Spustiť Všetky tvoje Cloudy by Paker"
LangString M_X64 ${LANG_SLOVAK} "Tento program vyžaduje 64-bitový Windows 10 alebo 11."
LangString M_SHORTCUT ${LANG_SLOVAK} "všetky cloudy v jednom okne"
LangString APPTITLE ${LANG_UKRAINIAN} "Усі ваші хмари by Paker"
LangString T_WELCOME ${LANG_UKRAINIAN} "Усі ваші хмари by Paker"
LangString T_WELCOME_TEXT ${LANG_UKRAINIAN} "Під’єднайте свої хмари й майте всі файли в одному вікні. Програма з’єднується з ними прямо з цього комп’ютера.$\r$\n$\r$\nТестова версія."
LangString T_FINISH ${LANG_UKRAINIAN} "Готово"
LangString T_FINISH_TEXT ${LANG_UKRAINIAN} "Усі ваші хмари by Paker – готово."
LangString T_RUN ${LANG_UKRAINIAN} "Запустити Усі ваші хмари by Paker"
LangString M_X64 ${LANG_UKRAINIAN} "Для програми потрібна 64-бітна Windows 10 або 11."
LangString M_SHORTCUT ${LANG_UKRAINIAN} "усі хмари в одному вікні"
LangString APPTITLE ${LANG_RUSSIAN} "Все ваши облака by Paker"
LangString T_WELCOME ${LANG_RUSSIAN} "Все ваши облака by Paker"
LangString T_WELCOME_TEXT ${LANG_RUSSIAN} "Подключите свои облака и держите все файлы в одном окне. Программа соединяется с ними прямо с этого компьютера.$\r$\n$\r$\nТестовая версия."
LangString T_FINISH ${LANG_RUSSIAN} "Готово"
LangString T_FINISH_TEXT ${LANG_RUSSIAN} "Все ваши облака by Paker – готово."
LangString T_RUN ${LANG_RUSSIAN} "Запустить Все ваши облака by Paker"
LangString M_X64 ${LANG_RUSSIAN} "Для программы нужна 64-разрядная Windows 10 или 11."
LangString M_SHORTCUT ${LANG_RUSSIAN} "все облака в одном окне"
LangString APPTITLE ${LANG_TURKISH} "Tüm Bulutlarınız by Paker"
LangString T_WELCOME ${LANG_TURKISH} "Tüm Bulutlarınız by Paker"
LangString T_WELCOME_TEXT ${LANG_TURKISH} "Bulutlarınızı bağlayın, tüm dosyalarınız tek pencerede olsun. Program onlara doğrudan bu bilgisayardan bağlanır.$\r$\n$\r$\nTest sürümü."
LangString T_FINISH ${LANG_TURKISH} "Bitti"
LangString T_FINISH_TEXT ${LANG_TURKISH} "Tüm Bulutlarınız by Paker – bitti."
LangString T_RUN ${LANG_TURKISH} "Tüm Bulutlarınız by Paker uygulamasını çalıştır"
LangString M_X64 ${LANG_TURKISH} "Bu program 64 bit Windows 10 veya 11 gerektirir."
LangString M_SHORTCUT ${LANG_TURKISH} "tüm bulutlar tek pencerede"
LangString APPTITLE ${LANG_SIMPCHINESE} "您的所有网盘 by Paker"
LangString T_WELCOME ${LANG_SIMPCHINESE} "您的所有网盘 by Paker"
LangString T_WELCOME_TEXT ${LANG_SIMPCHINESE} "连接您的网盘，在一个窗口中查看所有文件。程序直接从此电脑连接。$\r$\n$\r$\n测试版。"
LangString T_FINISH ${LANG_SIMPCHINESE} "完成"
LangString T_FINISH_TEXT ${LANG_SIMPCHINESE} "您的所有网盘 by Paker – 完成."
LangString T_RUN ${LANG_SIMPCHINESE} "运行 您的所有网盘 by Paker"
LangString M_X64 ${LANG_SIMPCHINESE} "本程序需要 64 位 Windows 10 或 11。"
LangString M_SHORTCUT ${LANG_SIMPCHINESE} "所有网盘集中在一个窗口"
Name "$(APPTITLE)"
BrandingText "$(APPTITLE) ${VERSION}"


; Uruchomienie programu na koncie użytkownika (bez uprawnień administratora) – przez Eksploratora.
Function RunAsUser
  Exec '"$WINDIR\explorer.exe" "$INSTDIR\${EXE}"'
FunctionEnd

Var FinImg
Function FinishImgShow
  InitPluginsDir
  File "/oname=$PLUGINSDIR\fin.bmp" "welcome.bmp"
  ${NSD_SetStretchedImage} $mui.FinishPage.Image "$PLUGINSDIR\fin.bmp" $FinImg
FunctionEnd

Section "Program" SecMain
  SectionIn RO
  SetShellVarContext all
  ; zamknij działającą wersję (aktualizacja)
  !insertmacro PakerZapiszPrace "Clouds by Paker"
  nsExec::Exec 'taskkill /im "${EXE}" /f'
  nsExec::Exec 'taskkill /im "paker-rclone.exe" /f'
  Sleep 400
  ; folder instalacji zawsze kończy się na „Clouds by Paker” – odinstalowanie nie usunie cudzych plików
  ${GetFileName} "$INSTDIR" $0
  ${If} $0 != "Clouds by Paker"
    StrCpy $INSTDIR "$INSTDIR\Clouds by Paker"
  ${EndIf}
  SetOutPath "$INSTDIR"
  File /r /x "*.pdb" "${SRCDIR}\*.*"
  File "license.txt"
  WriteUninstaller "$INSTDIR\Odinstaluj.exe"

  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\${EXE}" "" "$INSTDIR\${EXE}"
  ; skróty w innym języku (ponowna instalacja po zmianie języka)
  Delete "$SMPROGRAMS\Wszystkie Twoje Chmury by Paker.lnk"
  Delete "$DESKTOP\Wszystkie Twoje Chmury by Paker.lnk"
  Delete "$SMPROGRAMS\All Your Clouds by Paker.lnk"
  Delete "$DESKTOP\All Your Clouds by Paker.lnk"
  Delete "$SMPROGRAMS\Alle deine Clouds by Paker.lnk"
  Delete "$DESKTOP\Alle deine Clouds by Paker.lnk"
  Delete "$SMPROGRAMS\Tous vos Clouds by Paker.lnk"
  Delete "$DESKTOP\Tous vos Clouds by Paker.lnk"
  Delete "$SMPROGRAMS\Todas tus Nubes by Paker.lnk"
  Delete "$DESKTOP\Todas tus Nubes by Paker.lnk"
  Delete "$SMPROGRAMS\Tutti i tuoi Cloud by Paker.lnk"
  Delete "$DESKTOP\Tutti i tuoi Cloud by Paker.lnk"
  Delete "$SMPROGRAMS\Todas as suas Nuvens by Paker.lnk"
  Delete "$DESKTOP\Todas as suas Nuvens by Paker.lnk"
  Delete "$SMPROGRAMS\Al je Clouds by Paker.lnk"
  Delete "$DESKTOP\Al je Clouds by Paker.lnk"
  Delete "$SMPROGRAMS\Všechny tvé Cloudy by Paker.lnk"
  Delete "$DESKTOP\Všechny tvé Cloudy by Paker.lnk"
  Delete "$SMPROGRAMS\Všetky tvoje Cloudy by Paker.lnk"
  Delete "$DESKTOP\Všetky tvoje Cloudy by Paker.lnk"
  Delete "$SMPROGRAMS\Усі ваші хмари by Paker.lnk"
  Delete "$DESKTOP\Усі ваші хмари by Paker.lnk"
  Delete "$SMPROGRAMS\Все ваши облака by Paker.lnk"
  Delete "$DESKTOP\Все ваши облака by Paker.lnk"
  Delete "$SMPROGRAMS\Tüm Bulutlarınız by Paker.lnk"
  Delete "$DESKTOP\Tüm Bulutlarınız by Paker.lnk"
  Delete "$SMPROGRAMS\您的所有网盘 by Paker.lnk"
  Delete "$DESKTOP\您的所有网盘 by Paker.lnk"
  CreateShortCut "$SMPROGRAMS\$(APPTITLE).lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0 SW_SHOWNORMAL "" "$(M_SHORTCUT)"
  ${IfNot} ${FileExists} "$DESKTOP\$(APPTITLE).lnk"
    CreateShortCut "$DESKTOP\$(APPTITLE).lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0 SW_SHOWNORMAL "" "$(M_SHORTCUT)"
  ${EndIf}
  WriteRegStr HKLM "${UNINSTKEY}" "DisplayName" "$(APPTITLE)"
  WriteRegStr HKLM "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKLM "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKLM "${UNINSTKEY}" "Publisher" "pakersoft.com"
  WriteRegStr HKLM "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKLM "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Odinstaluj.exe"'
  WriteRegStr HKLM "${UNINSTKEY}" "QuietUninstallString" '"$INSTDIR\Odinstaluj.exe" /S'
  WriteRegDWORD HKLM "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKLM "${UNINSTKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKLM "${UNINSTKEY}" "EstimatedSize" "$0"

  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd

; po cichej aktualizacji z programu (/S /RUN) – uruchom nową wersję na koncie użytkownika
Function .onInstSuccess
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/RUN" $R1
  ${IfNot} ${Errors}
    Exec '"$WINDIR\explorer.exe" "$INSTDIR\${EXE}"'
  ${EndIf}
FunctionEnd

Function .onInit
  Call LangParse
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "$(M_X64)"
    Abort
  ${EndIf}
  SetRegView 64
FunctionEnd

Function un.onInit
  !insertmacro MUI_UNGETLANGUAGE
  SetRegView 64
FunctionEnd

Section "Uninstall"
  SetShellVarContext all
  nsExec::Exec 'taskkill /im "${EXE}" /f'
  nsExec::Exec 'taskkill /im "paker-rclone.exe" /f'
  Sleep 300
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\${EXE}"
  DeleteRegKey HKLM "Software\Paker\Clouds"
  !insertmacro PakerUsunSkroty "$INSTDIR\${EXE}" all
  !include "uninstall-files.nsh"
  Delete "$INSTDIR\license.txt"
  Delete "$INSTDIR\Odinstaluj.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKLM "${UNINSTKEY}"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
