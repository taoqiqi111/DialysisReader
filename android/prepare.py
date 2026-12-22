"""Extract only the official RapidOCR recognition weights and notices at build time."""
import hashlib, json, pathlib, urllib.request, zipfile, io
version = '1.4.4'
digest = '971d7d5f223a7a808662229df1ef69893809d8457d834e6373d3854bc1782cbf'
out = pathlib.Path(__file__).resolve().parent/'src/main/assets'
with urllib.request.urlopen('https://pypi.org/pypi/rapidocr-onnxruntime/'+version+'/json',timeout=45) as f:
    url = next(a['url'] for a in json.load(f)['urls'] if a['digests']['sha256']==digest)
with urllib.request.urlopen(url,timeout=90) as f:
    data = f.read()
if hashlib.sha256(data).hexdigest()!=digest:
    raise ValueError('RapidOCR package checksum mismatch')
with zipfile.ZipFile(io.BytesIO(data)) as z:
    model, = [p for p in z.namelist() if p.endswith('ch_PP-OCRv4_rec_infer.onnx')]
    weights=z.read(model)
    if b'character' not in weights:
        raise ValueError('Missing embedded OCR dictionary')
    (out/'rapid.onnx').write_bytes(weights)
    for p in z.namelist():
        if 'LICENSE' in p.upper():
            (out/'rapid-license.txt').write_bytes(z.read(p))
    print(model, len(weights))
