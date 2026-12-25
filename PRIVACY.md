# Prywatność – Wszystkie Twoje Chmury by Paker

PakerSoft nie ma dostępu do Twoich plików ani kont i nie prowadzi serwera, przez który by przechodziły. Program łączy się z chmurami prosto z Twojego komputera.

- **Logowanie** do OneDrive, Dropbox, pCloud i Google odbywa się na stronie dostawcy, w Twojej przeglądarce. Program nie widzi tam hasła, dostaje tylko zgodę na dostęp. Możesz ją cofnąć w ustawieniach konta u dostawcy.
- **Nazwa rclone:** na stronach OneDrive, Dropbox i pCloud zgoda jest wystawiona na nazwę „rclone”. To otwarty silnik, którego używa program.
- **Hasła i zgody** (także hasło do MEGA, serwera i sejfu) są w zaszyfrowanym pliku na Twoim komputerze. Klucz do niego chroni system (Windows DPAPI, na Linuksie portfel kluczy). Gdy system go nie ma, chmury trzeba połączyć po każdym uruchomieniu.
- **Bez szyfrowania** na dysku są tylko nazwy połączonych chmur i ścieżki wskazanych folderów.
- **Kopiowanie między chmurami** przechodzi przez Twój komputer.
- **Inne połączenia:** sprawdzenie nowej wersji (GitHub) i dolny pasek (pakersoft.com).

Odłączenie chmury usuwa jej dane logowania z programu. Pliki w chmurze zostają.

---

# Privacy – All Your Clouds by Paker

PakerSoft has no access to your files or accounts and runs no server for them. The program connects to your clouds directly from your computer. You sign in on the provider’s own page; the consent for OneDrive, Dropbox and pCloud is issued to “rclone”, the open engine used by the program. Passwords and access tokens are kept in an encrypted file; its key is protected by the system. Cloud names and local folder paths are stored unencrypted. Copies between clouds pass through your computer. Other connections: update check (GitHub) and the bottom bar (pakersoft.com).

Kontakt / contact: pakersoft@gmail.com
