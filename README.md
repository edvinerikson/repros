# React Native (Android): JS timers are polled once per frame

Android only. `setTimeout` and `setInterval` are served by
`JavaTimerManager.TimerFrameCallback`, a Choreographer callback that checks the
timer queue once per vsync. A timer fires on the first frame after its target
time. A repeating timer's next target is then counted from that frame, so every
step is rounded up to a whole number of frames: on a 60 Hz display
`setInterval(cb, 100)` runs about every 117 ms.

Issue: https://github.com/react/react-native/issues/61173

The only screen measures the time between `setInterval` callbacks for 100 ms,
16 ms and 1000 ms, and prints the mean, p95 and max of each.

## Versions

- react-native 0.89.1, expo 59.0.4, react 19.3.0
- New Architecture (the default), Hermes

## Run (release build)

```sh
pnpm install
pnpm android
```

The results appear on screen and in `adb logcat` (`ReactNativeJS`).

## Expected

A mean step close to the interval that was asked for.

## Actual (60 Hz device)

About 117 ms for 100 ms, about 27 ms for 16 ms, about 1013 ms for 1000 ms.
