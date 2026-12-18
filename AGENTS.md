## Narration

The game includes MP3s made locally with the open-source [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) model and [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). If a clip cannot play, the game tries the browser’s speech synthesis.

English uses `af_heart` at 0.96× speed. French blends 70% `ff_siwis` and 30% `af_nicole` at 1× speed with French pronunciation. Compare the [current French voice](fr/3.mp3) with the [original Siwis recording](fr/siwis/3.mp3). The original seven recordings are in [fr/siwis](fr/siwis).

### Updating the rules

Edit the `rules` arrays in [en/i18n.js](en/i18n.js) and [fr/i18n.js](fr/i18n.js). Keep the entries in the same order, use JSON double quotes and keep one duration per rule in [translation.js](translation.js). Regenerate the audio after editing the spoken text.

To rebuild the MP3s, install Python and FFmpeg. Put [kokoro-v1.0.onnx](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/kokoro-v1.0.onnx) and [voices-v1.0.bin](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/voices-v1.0.bin) in a separate folder. From the project directory with a Python virtual environment active, run the following commands, replacing the example folder with your model directory.

```sh
python -m pip install kokoro-onnx==0.6.1 soundfile
python tools/narrate.py /path/to/models
```

Add `--language fr` or `--language en` to rebuild only that language. The script leaves the original clips in `fr/siwis` untouched.


## Title screen

The tower, loose blocks and chopsticks were drawn in code over the Moonlit Lagoon scenery. All blocks share the same dimensions and perspective.

### Original jungle illustration

The previous [jungle background](jungle.webp) was generated using the built-in imagegen tool with the following prompt.

Use case: illustration-story. Create the finished full bleed 16:9 horizontal landscape 2048x1152 key illustration for the background of an original cozy two-player tabletop game's opening screen. NO LETTERS OR UI ANYWHERE. Art direction: a lush moonlit tropical forest in deep petrol blue and dark emerald-teal, with a large dramatically lit golden honey wood tumbling-block tower standing on a huge cut tree stump pedestal to the RIGHT. The hero is a fun, tall, very clear slightly precarious wooden block tower with about 11 interlocked layers of smooth beveled rectangular wooden toy bars, exactly three parallel bars per layer, alternating directions like a real stacked tumbling blocks game, in friendly three-quarter perspective, with a few gaps and one prominent middle block sliding out toward the viewer left. A cute SINGLE small painted red heart on the face of just one block. NO writing or brand. A couple of scattered loose game blocks and a pair of slender red tipped wooden chopsticks rest diagonally on the stump near its base. Warm golden orange rim light, tactile wood grain details and deep ink blue shadows. A few brilliantly luminous floating yellow fireflies, small clusters of coral red tropical flowers and large beautiful graphic tropical monstera leaves frame the corners. Far behind on the right, a misty turquoise valley with overlapping jungle cliffs, a small waterfall, palm tree silhouettes and glowing pale golden crescent moon in dusky blue starry sky. Exciting depth and atmosphere, romantic playful cozy night, rich vivid color. High-end stylized digital gouache illustration with gorgeous confident angular brush shapes and textured edges, hand-painted animation background meets vintage adventure travel poster, crisp edges, beautiful designed silhouettes. No photorealism, no plastic 3d render, no black outlines.
Strictly asymmetric composition for game lettering to be added later: the wooden tower is centered at x=73% of frame width, it reaches from y=16% to y=78% of frame height, fully visible. Stump fills lower RIGHT only. Keep the entire LEFT 50% low contrast, dark deep midnight blue-teal atmospheric negative space for text, just subtle shadow silhouettes of layered leaves, a handful of firefly specks and dark foliage framing the outer edges. Let light spread only behind the tower on the right, no bright elements on the left. Keep top right edge quite dark too. One seamless environment edge to edge, no border, no dividers, no vignette frame, no characters, NO text, NO letters, NO titles, NO interface, no logo, no watermark.
