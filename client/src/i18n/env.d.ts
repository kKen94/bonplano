declare namespace NodeJS {
  interface ProcessEnv {
    /** The language of the site being built; scripts/build-site.ts sets it. Expo writes its value into the code. */
    readonly EXPO_PUBLIC_LANGUAGE?: string;
  }
}
