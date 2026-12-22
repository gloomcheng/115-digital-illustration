"""Pack the sample art into public/motion-class/samples.js as data URIs.

Data URIs keep the canvas exportable when the page is opened from disk.
Run `bunx biome check --write public/motion-class/samples.js` afterwards.
Usage: python3 build_samples.py <folder with the ComfyUI PNG files>
"""
import base64, json, pathlib, subprocess, sys, tempfile

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parents[2] / "public/motion-class/samples.js"

def uri(name):
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d) / "a.webp"
        subprocess.run(["cwebp", "-quiet", "-q", "86", str(src / f"{name}_00001_.png"), "-o", str(f)], check=True)
        return "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode()

samples = [
    dict(id="bus", name="公車窗邊", src=uri("p1-window"), caption="公車開得很慢，小晴的心跑得很快。", move="in", fx=50, fy=30),
    dict(id="gate", name="老門口", src=uri("p2-gate"), caption="門開著，可是沒有人出來。", move="out", fx=62, fy=60),
    dict(id="lantern", name="燈籠與貓", src=uri("p3-lantern"), caption="原來，你也在等人。", move="in", fx=35, fy=80),
    dict(id="field", name="山坡（角色分層）", src=uri("bg-field"), layer=uri("hero-white"), caption="她對著遠遠的山揮了揮手。", move="left"),
]
out.write_text("window.SAMPLES = " + json.dumps(samples, ensure_ascii=False) + "\n")
print(out, out.stat().st_size)
