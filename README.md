# react-native-screens: a `fade` pop shows the window background for a frame when the returning screen is slow to draw

Android only. With `animation: "fade"`, popping a screen gives the screen that
comes back `rns_fade_in` (alpha 0 to 1 over 150 ms), and the leaving screen
`rns_fade_out` (`utils/FragmentTransactionKt.kt`, the pop branch,
`StackAnimation.FADE`). The returning screen is re-attached at that moment
(screens under an opaque top are detached). If its first draw after the
re-attach is slow, the whole 150 ms passes during that one draw. The frame
just before it has the leaving screen gone and the returning screen still at
alpha 0. Nothing is drawn: you see what is behind the stack for one frame.
That is the root view, or the window background (near-white with the default
light theme).

In a light app nothing shows: the pop is the designed cross-fade. This repro
makes the returning screen slow on purpose: it draws a few tall Skia canvases.
A `TextureView` releases its surface when its screen is detached, and draws it
again in full on the UI thread inside the first draw after the re-attach (about
200 ms here). Any other cause of a slow first draw after a re-attach would do
the same.

## Versions

- react-native-screens 4.31.0
- @react-navigation/native 7.5.4, @react-navigation/native-stack 7.21.3
- react-native 0.89.1, expo 59.0.4, react 19.3.0
- @shopify/react-native-skia 2.14.0 (only to make a screen slow to draw)
- New Architecture (the default), Hermes
- Device: Samsung Galaxy A32 (SM-A325F), Android 13

## Run (release build)

```sh
pnpm install
pnpm expo prebuild --platform android
cd android && ./gradlew assembleRelease
adb install android/app/build/outputs/apk/release/app-release.apk
```

The release build is signed with the debug keystore that the template
generates.

## Steps

`App.js` has two settings:

- `BEHIND`: `"magenta"` (the default) makes the root view magenta and the
  navigation theme's background transparent, so a frame with no screen drawn
  is unmistakable. `"default"` leaves both alone: then the frame should be
  the window's near-white, as users see it (not recorded in this repro).
- `SLOW_SCREEN`: `"Home"` (the default), `"Second"` or `null`.

1. With `SLOW_SCREEN = "Home"`: tap **Open Second**, then press the hardware
   back button.
2. With `SLOW_SCREEN = "Second"`: tap **Open Second**, then **Open Third**,
   then press back (Third to Second).

Record at 60 fps (`adb shell screenrecord`) and step through the frames.

## What to look for

One frame that is entirely magenta (or near-white with `BEHIND = "default"`),
status bar included, between the leaving screen and the returning one. The
pop shows no visible cross-fade at all: the leaving screen stays fully opaque
until that frame.

## Measured on the A32 (60 fps recordings, frames counted by colour)

| Pop | Returning screen | 4.31.0 | With the change below |
| --- | --- | --- | --- |
| Second -> Home | Home light (`null`) | 0 of 10 | |
| Third -> Second | Second light (`null`) | 0 of 10 | |
| Second -> Home | Home slow (`"Home"`) | 10 of 10 (one frame each) | |
| Third -> Second | Second light, Home slow | 0 of 10 | |
| Third -> Second | Second slow (`"Second"`) | 10 of 10 (one frame each) | 0 of 10 |

The first draw of the slow screen after its re-attach took 200 ms (one
`Choreographer#doFrame`, atrace) and 35 ms with the light canvases.

The returning screen does not have to be the first screen in the stack: what
matters is that it is slow to draw right after it is re-attached.

## The change that removes it

Give the returning screen no fade-in on a `fade` pop, as the pop already does
for `slide_from_bottom` and `fade_from_bottom` (`rns_no_animation_*` for the
returning screen). The leaving screen still fades out over it:

```diff
--- a/android/src/main/java/com/swmansion/rnscreens/utils/FragmentTransactionKt.kt
+++ b/android/src/main/java/com/swmansion/rnscreens/utils/FragmentTransactionKt.kt
@@ -71,7 +71,7 @@ internal fun FragmentTransaction.setTweenAnimations(
 
             StackAnimation.FADE ->
                 this.setCustomAnimations(
-                    R.anim.rns_fade_in,
+                    R.anim.rns_no_animation_20,
                     R.anim.rns_fade_out,
                 )
```

The same change as a patch file: `patches/react-native-screens@4.31.0.patch`.
To try it:

```sh
patch -p1 -d node_modules/react-native-screens < patches/react-native-screens@4.31.0.patch
cd android && ./gradlew assembleRelease
```

To undo it, run the same `patch` command with `-R`.

With the change, the frame in question shows the returning screen as far as
it has been drawn yet: here the solid colour without the canvases. That is
better than the window background, but the slow first draw is still there.
In a light app the change also alters the look of every `fade` pop: the
returning screen is opaque at once and the leaving screen fades out over it,
where 4.31.0 cross-fades both.
