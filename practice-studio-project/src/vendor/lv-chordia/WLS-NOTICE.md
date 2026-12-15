# WLS distribution boundary

LV-Chordia JS runtime copied unmodified from commit 91f77c5f829cf5839b7a28af84728153eebd7a53 (Music X Lab, MIT).
Pinned ONNX artifacts: openmirlab/lv-chordia-onnx revision 30ca3b290eeed981539a6c8a757da18613972b21. Model and DSP SHA-256 identities live in artifacts.js and the pinned manifest. WLS builds self-hosted copies; no runtime audio upload or external inference API.

ONNX Runtime Web 1.23.2: MIT, see ../ort/LICENSE after build.
Soxr: wasm-audio-resampler 2.0.0 wrapper is MIT; compiled libsoxr is LGPL-2.1-or-later. See COPYING.LESSER and LICENSE.soxr. WLS does not relicense libsoxr as MIT. The build preserves the replaceable `assets/soxr.wasm` and JS loader separately from WLS and the model. Source and rebuild instructions: https://github.com/geekuillaume/wasm-audio-resampler/tree/93a19febc96d03ef98bede78434d3c0989373477 (libsoxr submodule 59f66fdcc7e4761f837dda8819a6f3793086544a). See source/ for the available wrapper glue, patch and build recipe. Exact corresponding libsoxr source retrieval remains unresolved; see source/README.md. Do not treat this pilot as cleared for public binary redistribution.

Original third-party notices retain their source-copy wording. This WLS distribution adds separately served runtime/model binaries; responsibility for preserving notices and corresponding source continues for redistributors.
