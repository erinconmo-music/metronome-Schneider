# Runtime provenance and replacement

ONNX Runtime MIT license: `ort-LICENSE`, obtained from microsoft/onnxruntime v1.23.2. The build copies it beside the separately served ORT files.

`wrapper/` contains the MIT wrapper's C glue, Emscripten build recipe and libsoxr patch copied from geekuillaume/wasm-audio-resampler commit 93a19febc96d03ef98bede78434d3c0989373477. Its README explains the build. These files have not been executed by WLS. The `deps/soxr` gitlink in that revision is 59f66fdcc7e4761f837dda8819a6f3793086544a, pointing to https://git.code.sf.net/p/soxr/code .

**Unresolved before public binary redistribution:** that exact gitlink could not be fetched from SourceForge ("not our ref") or the chirlu GitHub mirror on 2026-12-14. The complete corresponding libsoxr source and a matching rebuild have therefore NOT been verified. A current libsoxr checkout is not represented as the exact source of this binary. Obtain the correct historical source from the maintainer, or rebuild the runtime from a verifiable compatible source and perform DSP parity tests. WLS preserves LGPL notices but does not claim that notices alone settle redistribution obligations.

The local pilot's build takes the unmodified Soxr WASM from the registry dependency `wasm-audio-resampler@2.0.0`, verifies SHA256 8ba2dbc5fcb132feb603ef0393b9bee4dba8bf7d5ce45ed6da21ec119586b207, and serves it separately as `assets/soxr.wasm`. It is not committed to Git. Replacing it requires updating the build identity check and passing the new digest as `soxrWasmSha256` to createLVChordia, followed by frontend parity tests. Never disable integrity verification to accept an unknown binary.

## Resolved in WorshipStudioLab 3.8.0-pilot.2

The unknown historical registry binary is no longer distributed. A new build from verifiable upstream source, complete source archive, patch, glue and reproducible recipe replace it. See ../../wls-soxr/README.md. This paragraph supersedes the historical blocker above; the older discussion is retained as the audit trail.
