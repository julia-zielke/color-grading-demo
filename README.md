# Color grading in one click

![Demo](docs/demo.gif)

 TODO (GitHub Pages / Vercel)

A small prototype for two ideas I read about on the website of ElevenLabs Studio. 1. presets that give people the style they want without touching 20 controls and 2. keyboard shortcuts that people coming from Premiere Pro or Final Cut Pro can switch to in one step.

## Proposal

### Problem
Color grading tools show every control at once. Most people don't want to balance exposure, contrast, split toning and grain by hand. They want "warm and filmic", and then maybe a little less of it. People switching from another editor also lose speed, because the key bindings are different.

### What I built
- **One-click prebuilt styles.** Six presets, each bundling up to eight single controls. One 'intensity' slider scales the whole style up or down.
- **Previews that are reliable.** Every preset card shows the same photo rendered through the real grading shader, so a thumbnail always matches what the preset does, even after its values change.
- **Full control underneath.** "Advanced" shows which controls the preset moved. Changing one by hand marks it as manual, and one click returns it to the preset value.
- **Before / After Comparison.** Drag the split line across the video to compare with the original.
- **Shortcut profiles.** Pick "Premiere Pro-style" or "Final Cut Pro-style" once, or rebind single actions. Every key is tagged with its origin, so it's clear which ones match the other editor and which ones are custom made.

### Decisions and trade-offs
- **State model.** The UI stores `preset + intensity + manual overrides` instead of raw values. The preset stays the starting point after manual tweaks, and intensity still works on top of them.
- **Rendering.** One WebGL2 fragment shader with no libraries, so the grade runs in real time on the video frame. The preset previews use the same shader, so there is only one source of truth.
- **Tuning on real footage.** I tuned the presets on an actual clip, not a test pattern. That showed that the white balance control was far too weak: "Warm Film" didn't look warm at all. I fixed the control in the engine instead of pushing preset values to the extreme.
- **Only verified shortcuts.** Playback keys (Space, J/K/L, arrow keys) are checked against Adobe's and Apple's official documentation. Actions that don't exist in those editors keep Default keys and are labeled "Default". Final Cut's Comparison Viewer is a separate viewer, not a split view, so I didn't map it. Cmd+Delete means "Move to Trash" in Final Cut, so it isn't used for reset.
- **A neutral interface.** Grading tools keep their UI grey so it doesn't bias how you see color. Here the image is the only colorful thing. Accent colors only carry meaning: amber means "from the preset / from your old editor", blue means "changed by hand".

### Left out on purpose
Transitions, a timeline and undo/redo buttons. None of them are needed to test the two ideas, and each one would have doubled the scope.

### What I would do next
- Save and share your own presets, including the intensity you like.
- Render preset previews from the user's own clip.

### How I would launch it
A 20-second clip: flat footage, one click on a preset, drag intensity down, then switch the shortcut profile to "Premiere Pro-style" and keep editing with J/K/L. The message: "Your style in one click. Your shortcuts in one step."

## Run locally

```bash
npm install
npm run dev
```

Built with React, TypeScript, Vite and WebGL2. Typeface: Inter.

Footage: ["Serene Lake View with Misty Morning Reflection" by Jozef Papp](https://www.pexels.com/video/serene-lake-view-with-misty-morning-reflection-28957350/), [Pexels License](https://www.pexels.com/license/).

Preset preview photo: ["Solitary Tree in Green Field Under Blue Sky" by hasan yılmaz](https://www.pexels.com/photo/solitary-tree-in-green-field-under-blue-sky-31528266/), [Pexels License](https://www.pexels.com/license/).
