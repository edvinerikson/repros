# repros

Minimal reproductions for library issues, one per branch.

| Branch | Library | Bug |
| --- | --- | --- |
| `rn-screens-fade-pop-blank-frame` | react-native-screens 4.31.0 (Android) | On a `fade` pop the returning screen starts at alpha 0, so if it is slow to draw after its re-attach, one frame shows the window background. |
| `rn-android-timers-per-frame` | react-native 0.89.1 (Android) | JS timers are polled once per display frame, so `setInterval(cb, 100)` runs about every 117 ms on a 60 Hz device. |
