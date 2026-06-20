import type { CapacitorConfig } from "@capacitor/cli"
import { KeyboardResize } from "@capacitor/keyboard"

const config: CapacitorConfig = {
  appId: "com.teo.habitflow",
  appName: "HabitFlow",
  webDir: "dist",
  plugins: {
    Keyboard: {
      // Resize the whole WebView when the keyboard opens (rather than letting it
      // overlay the page). The centered create/edit dialog then re-centers in
      // the shrunken viewport, so the focused Title / reminder-time field stays
      // above the keyboard instead of being covered.
      resize: KeyboardResize.Native,
    },
  },
}

export default config
