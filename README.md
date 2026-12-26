# Pebblewild for Android
## Build in the cloud
1. Create a GitHub repository. Unzip this project and upload its CONTENTS (package.json at the top level).
2. Check that .github/workflows/build.yml was uploaded (hidden folders are often skipped). If not: Add file > Create new file, type that path, paste the file's text, commit.
3. Actions tab > Build APK > Run workflow (it also runs on each commit). Wait for the green tick.
## Install
1. On your phone, sign in to github.com, open the finished run, and download Pebblewild-apk under Artifacts.
2. Unzip it, tap Pebblewild.apk, allow "Install unknown apps" for that app, then Install.
Each cloud build has a new debug signature: uninstall the old app before installing a newer one.
## Android Studio
Download the Pebblewild-android-studio artifact, unzip, open the `android` folder.
Or locally (Node 22, JDK 21): `npm install && npm run android`, then open `android`.
