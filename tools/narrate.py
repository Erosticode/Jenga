"""Regenerate the optional offline rule audio. See README.md for setup."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

import soundfile
from kokoro_onnx import Kokoro

project = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("models", type=Path, nargs="?", default=Path.cwd())
parser.add_argument("--language", choices=["en", "fr"], help="Rebuild only this language")
args = parser.parse_args()
models = args.models
engine = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))

# Blend the voice styles before synthesis, keeping French phonemes for both.
french_voice = 0.70 * engine.get_voice_style("ff_siwis") + 0.30 * engine.get_voice_style("af_nicole")
voices = {
    "en": dict(voice="af_heart", lang="en-us", speed=0.96),
    "fr": dict(voice=french_voice, lang="fr-fr", speed=1.0, sentence_pause=0.4),
}

with tempfile.TemporaryDirectory() as work:
    wav = Path(work) / "rule.wav"
    for folder, settings in voices.items():
        if args.language and args.language != folder:
            continue
        # Only the rules array needs to be valid JSON. Don't execute the JS.
        source = (project / folder / "i18n.js").read_text(encoding="utf-8")
        rules, _ = json.JSONDecoder().raw_decode(source.split("rules:", 1)[1].lstrip())
        for number, rule in enumerate(rules, 1):
            # eSpeak can read the French word "dos" as the English acronym DOS.
            if folder == "fr" and " dos" in rule:
                phones = engine.tokenizer.phonemize(rule, settings["lang"]).replace("(en)dˈɒs(fr)", "dˈo")
                audio, rate = engine.create(phones, is_phonemes=True, **settings)
            else:
                audio, rate = engine.create(rule, **settings)
            soundfile.write(wav, audio, rate)
            output = project / folder / f"{number}.mp3"
            subprocess.run([
                "ffmpeg", "-loglevel", "error", "-y", "-i", str(wav),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.15",
                "-ar", str(rate), "-b:a", "80k", str(output)
            ], check=True)
            print(folder, number, f"{len(audio) / rate:.1f}s")
