"""Package EmbedPDF's PDFium worker and WASM locally. No runtime CDN."""
import base64, hashlib, io, json, os, pathlib, sys, tarfile, urllib.request
dest = pathlib.Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
url = "https://registry.npmjs.org/@embedpdf/pdfium/-/pdfium-2.15.1.tgz"
digest = "qDH4gEkGSQT0iM+07Hpm3LyvoB7PEFbW3Qyk6+LPkEYLJYfHagkHM1OzYlDq2EDOhJRguykTkzdMOT3/w27x5Q=="
cache = pathlib.Path(os.environ.get("GRADLE_USER_HOME",str(pathlib.Path.home()/".gradle")))/"caches"/"dialysis-pdfium-2.15.1.tgz"
def valid(raw):
    return hashlib.sha512(raw).digest() == base64.b64decode(digest)
if cache.exists() and valid(cache.read_bytes()):
    raw = cache.read_bytes()
else:
    with urllib.request.urlopen(url,timeout=100) as response:
        raw = response.read()
    if not valid(raw):
        raise ValueError("EmbedPDF integrity check failed")
    cache.parent.mkdir(parents=True,exist_ok=True)
    cache.write_bytes(raw)
if not valid(raw):
    raise ValueError("Invalid PDFium archive")
with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
    def get(name):
        return archive.extractfile("package/"+name).read()
    js = get("dist/index.browser.js").decode().replace('import.meta.url','"file:///android_asset/pdf-engine.js"')
    js = js.split("export { DEFAULT_PDFIUM_WASM_URL, init };")[0]
    wasm = base64.b64encode(get("dist/pdfium.wasm")).decode()
    worker = pathlib.Path(__file__).with_name("pdf_worker.js").read_text(encoding="utf8")
    worker = pathlib.Path(__file__).with_name("smart_layout.js").read_text(encoding="utf8")+"\n"+worker
    bundle = js+"\nconst binary='"+wasm+"';\n"+worker
    (dest/"pdf-engine.js").write_text("window.createPdfWorker=()=>{const u=URL.createObjectURL(new Blob(["+json.dumps(bundle)+"],{type:'text/javascript'}));try{return new Worker(u)}finally{URL.revokeObjectURL(u)}}", encoding="utf8")
    (dest/"pdf-notices.txt").write_bytes(get("LICENSE")+b"\n"+get("LICENSE.pdfium"))
