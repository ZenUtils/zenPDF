import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.zenpdf.app',
  appName: 'ZenPDF',
  webDir: 'dist/public',
  server: {
    androidScheme: 'https',
    // Uncomment for live reload during development (replace with your IP):
    // url: 'http://192.168.1.x:5173',
    // cleartext: true,
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#f3f4f7',
      showSpinner: false,
      androidSpinnerStyle: 'small',
      iosSpinnerStyle: 'small',
      spinnerColor: '#2b6cb0',
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
