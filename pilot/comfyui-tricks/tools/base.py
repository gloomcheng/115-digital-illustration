from common import *
def core(text="",seed=20251216,w=1024,h=1024,denoise=1.0,latent=None,n=1,prefix="class/demo"):
    return {
 "30":{"class_type":"CLIPLoader","inputs":{"clip_name":"qwen_3_4b.safetensors","type":"lumina2","device":"default"}},
 "29":{"class_type":"VAELoader","inputs":{"vae_name":"ae.safetensors"}},
 "28":{"class_type":"UNETLoader","inputs":{"unet_name":"z_image_turbo_bf16.safetensors","weight_dtype":"default"}},
 "11":{"class_type":"ModelSamplingAuraFlow","inputs":{"model":["28",0],"shift":3}},
 "27":{"class_type":"CLIPTextEncode","inputs":{"clip":["30",0],"text":text}},
 "33":{"class_type":"ConditioningZeroOut","inputs":{"conditioning":["27",0]}},
 "13":{"class_type":"EmptySD3LatentImage","inputs":{"width":w,"height":h,"batch_size":n}},
 "3":{"class_type":"KSampler","inputs":{"model":["11",0],"seed":seed,"steps":8,"cfg":1,"sampler_name":"res_multistep","scheduler":"simple","positive":["27",0],"negative":["33",0],"latent_image":latent or ["13",0],"denoise":denoise}},
 "8":{"class_type":"VAEDecode","inputs":{"samples":["3",0],"vae":["29",0]}},
 "9":{"class_type":"SaveImage","inputs":{"images":["8",0],"filename_prefix":prefix}}}
