# WorshipStudioLab resampler distribution

This replaces the registry precompiled runtime of unknown historical source with a new, independently built libsoxr runtime. Original libsoxr copyright and LGPL-2.1-or-later are retained in LICENSE.soxr and COPYING.LESSER. Emscripten and musl runtime notices are retained separately.

Source: https://github.com/chirlu/soxr at 945b592b70470e29f917f4de89b4281fbbd540c0. Source archive SHA256 ae970b44833c7dd2b088d5928b27c7f1796198ff5bc5386b90393aaf33e53d51. Complete unmodified upstream source is downloaded, verified and served beside this file as soxr-source.tar.gz. The complete modifications are emscripten.patch (MIT wrapper source by Guillaume Besson), glue.c and the build flags in rebuild-soxr.mjs. The build recipe also lives in the project tools/ directory.

Build tools: official Emscripten SDK 3.1.74; CMake 3.31.6; scalar float32 constant-rate backend. Reproduce from the GitHub project checkout:

```
# Install/activate the official SDK 3.1.74 and CMake 3.31.6 first.
WLS_EMSDK_ROOT=/path/to/emsdk npm run rebuild:soxr
npm test
npm run build
```

The SDK is local to the requested path; no shell profile is modified. The legacy function-pointer diagnostics are warnings under LLVM20; C pointers in those adapters have the same wasm i32 ABI. Twenty old/new impulse, sine, chirp and deterministic-noise cases, at input lengths 31–220500, matched bit for bit (max error 0). These numerical checks are not a music-recognition accuracy claim.

Built WASM: 129511 bytes, SHA256 6fb3db142de8212a86388508a44b7c2bf68a0df3bff4a37ddc1f5043881c8300. The generated base64 module keeps the binary in a text-only source transport; build materializes it as ../lv-chordia/assets/soxr.wasm. It is not concealed or encrypted. A separate replaceable ES-module loader is served; the WLS adapter maps UTF8ToString to the older bridge name AsciiToString without changing upstream bridge source. Rebuilding updates the identity pins. You may modify/rebuild/relink this library under its license; WLS does not prohibit reverse engineering for debugging library modifications. The source and recipe are provided with the same distribution as the binary. No assertion of legal certification is made.
