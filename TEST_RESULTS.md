# EcoSort development checks

Tested locally on Windows with headless Microsoft Edge on 21 December 2026. The app was opened directly from disk. No app-initiated external HTTP requests occurred during local scanning and directory tests.

## Photo recognition

These are observations from a small development set. The text prompts were adjusted after inspecting results, including a separate bottle description and a photo-printer description. There was no independent validation set. These numbers should not be advertised as production accuracy.

Images come from [Eli Schwartz’s ImageNet sample collection](https://github.com/EliSchwartz/imagenet-sample-images). The test photographs are not included in the release. Each row names the original image identifier. The final app returned the following suggestions before any manual correction.

| Sample file stem | First | Second | Third |
| --- | --- | --- | --- |
| n02992529_cellular_telephone | Phone | Mouse | Storage drive |
| n03085013_computer_keyboard | Keyboard | Mouse | Laptop |
| n03642806_laptop | Laptop | Tablet | Mouse |
| n03761084_microwave | Microwave | Remote | Speaker |
| n03782006_monitor | Laptop | Display | Microwave |
| n03793489_mouse | Laptop | Mouse | Desktop |
| n04004767_printer | Laptop | Storage drive | Desktop |
| n04070727_refrigerator | Fridge | Microwave | Air conditioner |
| n04074963_remote_control | Remote | Charger | Power bank |
| n04554684_washer | Washer | Fridge | Microwave |
| n02099601_golden_retriever | No clear match | — | — |
| n04557648_water_bottle | No clear match | — | — |
| n07742313_Granny_Smith | No clear match | — | — |

The expected device ranked first in 7 of 10 photos and in the first three in 9 of 10. The monitor was small in the frame and the mouse shared a scene with several other devices. A compact photo printer with a screen required manual selection. All three unrelated photos were rejected after prompt adjustment. The six built-in product illustrations also ranked correctly first. They are demonstration assets and do not count as real-photo evaluation.

## Functional results

| Check | Observation |
| --- | --- |
| Local model bundle and rules | Model and runtime hashes matched. All 25 device IDs have descriptions, instructions and a recycling route. |
| Quality and error handling | The tests detected a corrupt JPEG, a dark portrait, an undersized image and uniform bright or low-detail pixel arrays. |
| Guided flow | Sample scanning, real file selection, manual correction, guide lookup and category-based routing worked. |
| Camera and geolocation | Simulated camera produced a scan. A test position in Connaught Place placed Odeon CP first. Simulated location denial offered manual city selection. |
| Directory | All 122 records had the expected address, coordinate, phone and link formats. Six specialist device types excluded general store-bin recommendations. |
| Layout | Tested home, guide and centre views at sizes from 320 to 1440 CSS pixels. There was no horizontal overflow at the tested widths. |

## Before a field deployment

Use a new set of consented photos from real households, including older devices, clutter and multiple viewing angles. Keep those images separate from prompt development. Measure the first-choice and top-three match rates by class, false suggestions on unrelated objects and how often users correct the scanner. Have trained staff review guidance and confirm collection rules for each provider. Record the date and type of acceptance, and compare time to find a suitable provider with manual searching. Physical phone cameras, real GPS accuracy, store availability, and household task-completion times have not been evaluated.

