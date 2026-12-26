# CK APP PRODUCTION

Bron (source) voor Flare Store, AltStore en SideStore. Voeg deze link één keer toe als bron/repository:

    https://cihangir32.github.io/ck-app-production/apps.json

Daarna zie je in de store elke nieuwe versie van KTS, Aramat, GymMaat, Magister Takibi, Kartalmat en Shtax Ball en update je met één tik.

## Hoe een versie erin komt

De bouw-/Telegram-scripts van de apps roepen na een gelukte Telegram-verzending `publish.mjs` aan:

    node publish.mjs --app KTS --ipa <pad naar IPA> --version 1.5 --notes-file <wat is er nieuw>

Dat zet de IPA als GitHub Release `<App>-<versie>` (bestand `<App>-<versie>.ipa`) en zet de versie
bovenaan in `apps.json`. De versie is altijd de versie die in de app zelf staat: anders blijft de
store een update aanbieden. Test van het script: `node publish.test.mjs`.

Deze repo is openbaar: iedereen met de link kan de IPA's downloaden.
