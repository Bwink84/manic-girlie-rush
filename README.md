# Manic Girlie Rush

A 16-bit bookstore cafe game for Android.

- `src/game.html`: the whole game (HTML canvas). `python3 build.py` embeds the font and writes `dist/index.html`.
- `android/`: a full-screen WebView app that runs the game offline.
- Every push to `main` builds a signed APK and attaches it to a new GitHub Release.

To install, open the latest release on your phone and download `ManicGirlieRush.apk`.
