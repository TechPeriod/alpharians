# Google Play Store Release Guide - Alpha Faith

To release **Alpha Faith** on the Google Play Store, follow these steps:

## 1. Prerequisites
- **Google Play Console Account**: You need a developer account ($25 one-time fee).
- **App Icons & Graphics**:
    - **App Icon**: 512x512px (PNG/WebP, up to 1MB).
    - **Feature Graphic**: 1024x500px.
    - **Screenshots**: At least 2-8 for Phone, 7" Tablet, and 10" Tablet.
- **Privacy Policy**: A public URL (I can help you set one up via GitHub Pages or Firebase Hosting).

## 2. Generate Signed App Bundle (AAB)
I have initialized Capacitor and prepared the Android project. To build the production AAB:
1. Run `npm run build` to ensure the latest web code is in `dist/`.
2. Run `npx cap sync` to copy assets to the Android folder.
3. Open the `android` folder in **Android Studio**.
4. Go to **Build > Generate Signed Bundle / APK**.
5. Select **Android App Bundle** and follow the wizard to create/use a Keystore.
6. The final `.aab` file will be in `android/app/release/`.

## 3. Create a Release in Play Console
1. Log into [Google Play Console](https://play.google.com/console).
2. Create a new App.
3. Set up **Internal Testing** or **Production**.
4. Upload the `.aab` file.
5. Complete the **Content Rating**, **App Content** (privacy, ads, etc.), and **Store Listing** sections.

## 4. Current Status
- **Capacitor Init**: Done (`com.alphafaith.app`)
- **Android Support**: Added.
- **Debug APK Build**: In progress (check `android/app/build/outputs/apk/debug/`).

Let me know if you want me to change the **Package ID** (`com.alphafaith.app`) or help with the **Privacy Policy** text!
