# EcoSort

[Open the live app](https://nishant3026.github.io/EcoSort/)

EcoSort identifies common electronics from a photo, asks you to check the match and suggests how to recycle the item in India. All scanning runs inside your browser.

## Run it

1. Extract the whole ZIP archive. Keep the `app` folder beside `index.html`.
2. Open `index.html` in a current version of Microsoft Edge or Google Chrome. No installation, sign-in, API key or model download is required.
3. Click **Upload photo**, drag in one photo, choose **Use camera**, or scroll to **Try a sample**. Use a JPG, PNG or WebP up to 15 MB. Put one whole item in the centre of the picture.
4. Verify the suggestion before proceeding. **Choose manually** lets you correct the item. **Disposal guide** also works without the scanner.
5. Choose **Find recycling options**. The app starts in New Delhi. Change the city or opt in to **Use my location**. You can search the directory by city, listed area or listed PIN code. A matched neighbourhood or PIN puts relevant stores first in that city.
6. Call first to check which items a branch takes, its hours and any size restrictions. Maps and provider websites open in a new tab and need internet access.

If scanning fails, check that the archive has been extracted and the browser has free memory. Close unused tabs or switch to the manual guide on low-memory devices. Camera and geolocation need browser permissions. They can be restricted for local files. If Python is available, run `python -m http.server 8080 --bind 127.0.0.1` in the project folder and open `http://127.0.0.1:8080` on the same computer. Press Ctrl+C to stop the server. An HTTPS host is appropriate for mobile browser deployments. The hosted version loads the vision model in four parts the first time you scan a photo.

## How it works

| File | Responsibility |
| --- | --- |
| `index.html`, `app/style.css`, `app/icons.js` | Responsive layout, branding and controls |
| `app/main.js` | Camera capture, file selection, sample scans, correction, device and location search |
| `app/recognition.js` | Photo quality, image normalisation, browser worker and vector comparison |
| `app/guide.js` | Device rules, safety advice, sources, programme selection and distance calculation |
| `app/centres.js` | Local directory with a source for each listing |
| `app/ai/` | Vision encoder, description vectors, runtime and licence notices |
| `tools/` | Offline validation, browser tests and optional model bundle builder |

The app uses the pre-trained [OpenAI CLIP ViT-B/32 model](https://github.com/openai/CLIP) via [Xenova’s ONNX conversion](https://huggingface.co/Xenova/clip-vit-base-patch32) and [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). It uses zero-shot classification. It compares images against descriptions without training a new classifier on a labelled e-waste dataset.

The scanner checks minimum dimensions, brightness, contrast, edge detail and extreme framing. It resizes to 224 × 224, normalises RGB channels and runs the quantised encoder in a Web Worker. Each output vector is compared by cosine similarity with precomputed text vectors for 25 device classes and unrelated objects. Low or ambiguous scores trigger a review. The thresholds are heuristics and do not represent calibrated probabilities. The built-in samples are generated illustrations and run through the same model. The camera and uploaded photos use the same preprocessing.

The app never sends the photo to an inference service and does not save it to local storage. The preview exists in the current tab. Start a new scan or reload to clear it. The optional browser location service may use the operating system or network to determine a position. EcoSort uses coordinates locally to calculate approximate straight-line distances within 50 km. External maps receive the destination or search text when opened. The app does not send your precise GPS coordinates to the map link.

## Coverage and safety

The directory is a 21 December 2026 snapshot of 122 public [Croma store listings](https://store.croma.com/) across 37 cities. It includes 28 records for New Delhi, Gurugram, Noida, Greater Noida, Ghaziabad and Faridabad. Ten records marked `area: true` use approximate locality positions. Other coordinates are taken from the store listings and can also be inaccurate. Directions use the address. No store was contacted as part of the build.

[Croma’s collection programme](https://www.croma.com/lp-croma-e-waste) describes general collection at stores. Acceptance for a particular item is unconfirmed. The app omits general bins for loose batteries, power banks, screens, cooling equipment and large appliances. It offers relevant programme contacts from [Xiaomi](https://www.mi.com/in/support/terms/e-wastemanagement/), [Samsung](https://www.samsung.com/in/care-for-clean-india/) and [Ecoreco](https://ecoreco.com/battery-recycling/) where appropriate. Check the item, condition, pickup area and quantity with the provider.

A scan cannot determine chemical composition, damage or safe transport. For swollen, leaking or damaged batteries, use the **Battery safety** link before handling the item. The guidance draws on [battery handling](https://www.epa.gov/recycle/used-lithium-ion-batteries), [fire precautions](https://www.fire.nsw.gov.au/fire-safety/home-fire-safety/battery-and-charging-safety/what-should-i-do-if-my-battery-is-smoking-or-on-fire), [Indian emergency services](https://www.india.gov.in/directory/helpline), [electronics recycling](https://www.epa.gov/recycle/electronics-donation-and-recycling) and [refrigerant recovery](https://www.epa.gov/section608/appliance-disposal). Handling groups are practical categories, not legal classifications.

## Testing

- Run `node tools/check.cjs` for offline checks of model integrity, labels, directory records, image-quality rules, category routing and distances. No npm modules are needed.
- For optional UI tests, make Playwright available to Node and install Microsoft Edge. Run `node tools/browser_test.cjs`. The suite uses an isolated, headless profile, simulated camera and location, six example scans, manual correction, location denial, invalid images and a range of viewport sizes. It checks for unexpected HTTP requests.
- Run `node tools/browser_test.cjs path/to/test-images` to also print matches for a folder of JPG, PNG or WebP files. See `TEST_RESULTS.md` for observations and limitations.

## Maintenance

Edit public listings in `app/centres.js` with a source URL and confirmed contact details. Mark approximate locations. Recheck programme rules and branch contacts before deploying. Update item instructions in `app/guide.js`. Adding a recognised device requires both a matching item ID and prompt descriptions in `tools/build_ai.py`.

### Optional model rebuild

The ready-to-run bundles are included. To reproduce or change them, use a separate build directory and Python 3.11 with NumPy, onnxruntime 1.22.1 and tokenizers 0.21.4.

1. From [this model revision](https://huggingface.co/Xenova/clip-vit-base-patch32/tree/6b7c523703ae26e39be4b03774966f8571c7f523), save `onnx/vision_model_quantized.onnx`, `onnx/text_model_quantized.onnx` and `tokenizer.json` in `CACHE/models`. Rename the two ONNX files to `vision.onnx` and `text.onnx`.
2. Extract the [onnxruntime-web 1.17.3 package](https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.17.3.tgz) under `CACHE` so that `CACHE/package/dist` contains `ort.wasm.min.js` and `ort-wasm-simd.wasm`.
3. Run `python tools/build_ai.py CACHE`. The script verifies model file hashes, averages normalised text embeddings and regenerates the local browser bundles. The text encoder is only used at build time.
4. Rerun both test suites. Use new photos for an independent evaluation. Review class errors and check the suggested service with the relevant provider.

Model and runtime licence notices are in `app/ai`. DM Sans is bundled under the [SIL Open Font License](app/assets/OFL.txt). Device artwork and the six sample illustrations were generated for this project.

