# repros

Minimal reproductions for library issues, one per branch.

| Branch | Library | Bug |
| --- | --- | --- |
| `rn-screens-fade-pop-blank-frame` | react-native-screens 4.31.0 (Android) | On a `fade` pop the returning screen starts at alpha 0, so if it is slow to draw after its re-attach, one frame shows the window background. |
