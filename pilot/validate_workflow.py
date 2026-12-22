"""Structural validation of the ComfyUI API workflow used by the Colab pilot.

Starts nothing itself: expects a ComfyUI server on 127.0.0.1:8188.
Submits the workflow to /prompt and reports the validation result, so node
names / input names / enum values are proven correct before the notebook runs.
The model files are not downloaded: validation only needs the filenames to
exist, so empty placeholder files are enough.

Setup to re-run (install artifacts are gitignored, ~2 GB):

    git clone --depth 1 https://github.com/comfyanonymous/ComfyUI.git pilot/ComfyUI
    uv venv --python 3.12 pilot/.venv
    VIRTUAL_ENV=$PWD/pilot/.venv uv pip install -r pilot/ComfyUI/requirements.txt
    mkdir -p pilot/ComfyUI/models/diffusion_models pilot/ComfyUI/models/text_encoders pilot/ComfyUI/models/vae pilot/ComfyUI/models/checkpoints
    touch pilot/ComfyUI/models/diffusion_models/wan2.2_ti2v_5B_fp16.safetensors pilot/ComfyUI/models/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors pilot/ComfyUI/models/vae/wan2.2_vae.safetensors pilot/ComfyUI/models/checkpoints/sd_xl_base_1.0.safetensors
    (cd pilot/ComfyUI && ../.venv/bin/python main.py --cpu --port 8188 &)
    pilot/.venv/bin/python pilot/validate_workflow.py
"""

from __future__ import annotations

import json
import shutil
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SERVER = "http://127.0.0.1:8188"

UNET = "wan2.2_ti2v_5B_fp16.safetensors"
CLIP = "umt5_xxl_fp8_e4m3fn_scaled.safetensors"
VAE = "wan2.2_vae.safetensors"
SDXL = "sd_xl_base_1.0.safetensors"


def build_workflow(image: str, positive_prompt: str, length: int = 49) -> dict:
    return {
        "1": {
            "class_type": "UNETLoader",
            "inputs": {"unet_name": UNET, "weight_dtype": "default"},
        },
        "2": {
            "class_type": "CLIPLoader",
            "inputs": {"clip_name": CLIP, "type": "wan", "device": "default"},
        },
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": VAE}},
        "4": {"class_type": "LoadImage", "inputs": {"image": image}},
        "5": {
            "class_type": "CLIPTextEncode",
            "inputs": {"text": positive_prompt, "clip": ["2", 0]},
        },
        "6": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": "blurry, low quality, distorted anatomy, watermark, text, subtitle",
                "clip": ["2", 0],
            },
        },
        "7": {
            "class_type": "Wan22ImageToVideoLatent",
            "inputs": {
                "vae": ["3", 0],
                "width": 1280,
                "height": 704,
                "length": length,
                "batch_size": 1,
                "start_image": ["4", 0],
            },
        },
        "8": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["1", 0],
                "seed": 42,
                "steps": 20,
                "cfg": 5.0,
                "sampler_name": "euler",
                "scheduler": "simple",
                "positive": ["5", 0],
                "negative": ["6", 0],
                "latent_image": ["7", 0],
                "denoise": 1.0,
            },
        },
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {
            "class_type": "CreateVideo",
            "inputs": {"images": ["9", 0], "fps": 24, "codec": "h264"},
        },
        "11": {
            "class_type": "SaveVideo",
            "inputs": {
                "video": ["10", 0],
                "filename_prefix": "picturebook/page-01",
                "format": "mp4",
            },
        },
    }


def build_image_workflow(image_name: str, prompt: str) -> dict:
    """Illustration half: one page image from the storyboard's imagePrompt."""
    return {
        "1": {
            "class_type": "CheckpointLoaderSimple",
            "inputs": {"ckpt_name": SDXL},
        },
        "2": {
            "class_type": "CLIPTextEncode",
            "inputs": {"text": prompt, "clip": ["1", 1]},
        },
        "3": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": "low quality, blurry, watermark, text, signature",
                "clip": ["1", 1],
            },
        },
        "4": {
            "class_type": "EmptyLatentImage",
            "inputs": {"width": 1280, "height": 720, "batch_size": 1},
        },
        "5": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["1", 0],
                "seed": 42,
                "steps": 25,
                "cfg": 7.0,
                "sampler_name": "euler",
                "scheduler": "karras",
                "positive": ["2", 0],
                "negative": ["3", 0],
                "latent_image": ["4", 0],
                "denoise": 1.0,
            },
        },
        "6": {
            "class_type": "VAEDecode",
            "inputs": {"samples": ["5", 0], "vae": ["1", 2]},
        },
        "7": {
            "class_type": "SaveImage",
            "inputs": {"images": ["6", 0], "filename_prefix": image_name},
        },
    }


def post(payload: dict) -> dict:
    req = urllib.request.Request(
        f"{SERVER}/prompt",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return json.load(resp)
    except urllib.error.HTTPError as exc:
        return json.load(exc)


def main() -> None:
    # LoadImage validates against the input folder, drop a real page in.
    sample = ROOT / "out" / "pages" / "page-01.png"
    target = ROOT / "ComfyUI" / "input" / "page-01.png"
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(sample, target)

    workflow = build_workflow(
        image="page-01.png",
        positive_prompt="warm paper texture, medium blue ink linework, rain falls, slow zoom in",
    )
    (ROOT / "workflow_api.json").write_text(
        json.dumps(workflow, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print("wrote pilot/workflow_api.json")

    result = post({"prompt": workflow})
    print("video workflow:", json.dumps(result, ensure_ascii=False))

    image_workflow = build_image_workflow(
        image_name="picturebook/page-01",
        prompt="warm paper texture, medium blue ink linework, a school gate under clouds",
    )
    (ROOT / "workflow_image_api.json").write_text(
        json.dumps(image_workflow, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print("wrote pilot/workflow_image_api.json")

    result = post({"prompt": image_workflow})
    print("image workflow:", json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
