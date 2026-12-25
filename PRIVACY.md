# Prywatność – Wszystkie Twoje Chmury by Paker

PakerSoft nie ma dostępu do Twoich plików ani kont i nie prowadzi serwera, przez który by przechodziły. Program łączy się z chmurami prosto z Twojego komputera.

- **Logowanie** do OneDrive, Dropbox, pCloud i Google odbywa się na stronie dostawcy, w Twojej przeglądarce. Program nie widzi tam hasła, dostaje tylko zgodę na dostęp. Możesz ją cofnąć w ustawieniach konta u dostawcy.
- **Nazwa rclone:** na stronach OneDrive, Dropbox i pCloud zgoda jest wystawiona na nazwę „rclone”. To otwarty silnik, którego używa program.
- **Dysk Google:** zgoda jest wystawiona na nazwę „PakerSoft”. Program używa jej tylko do tego, co robisz w jego oknie: pokazywania, szukania, kopiowania, zmiany nazw i usuwania plików na Dysku. Danych z Google nie wysyła do PakerSoft ani nikomu innemu, nie używa ich do reklam ani do uczenia modeli. Korzystanie z danych z interfejsów Google odbywa się zgodnie z [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), w tym z zasadami Limited Use. Zgodę cofniesz na myaccount.google.com/permissions.
- **Hasła i zgody** (także hasło do MEGA, serwera i sejfu) są w zaszyfrowanym pliku na Twoim komputerze. Klucz do niego chroni system (Windows DPAPI, na Linuksie portfel kluczy). Gdy system go nie ma, chmury trzeba połączyć po każdym uruchomieniu.
- **Bez szyfrowania** na dysku są tylko nazwy połączonych chmur i ścieżki wskazanych folderów.
- **Kopiowanie między chmurami** przechodzi przez Twój komputer.
- **Inne połączenia:** sprawdzenie nowej wersji (GitHub), dolny pasek i dane programu do logowania Google (pakersoft.com).

Odłączenie chmury usuwa jej dane logowania z programu. Pliki w chmurze zostają.

---

# Privacy – All Your Clouds by Paker

PakerSoft has no access to your files or accounts and runs no server for them. The program connects to your clouds directly from your computer. You sign in on the provider’s own page; the consent for OneDrive, Dropbox and pCloud is issued to “rclone”, the open engine used by the program. For Google Drive the consent is issued to “PakerSoft” and used only for what you do in the program window: showing, searching, copying, renaming and deleting files. Google user data is never sent to PakerSoft or anyone else and is not used for ads or for training models. The use of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements. Passwords and access tokens are kept in an encrypted file; its key is protected by the system. Cloud names and local folder paths are stored unencrypted. Copies between clouds pass through your computer. Other connections: update check (GitHub), the bottom bar and the program’s Google sign-in identifier (pakersoft.com).

Kontakt / contact: pakersoft@gmail.com
