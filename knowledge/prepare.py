"""Build a private offline document pack. No patient data or network required."""
import argparse, base64, hashlib, json, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from docling.document_converter import DocumentConverter
from docling.datamodel.base_models import InputFormat


def build(path):
    raw = path.read_bytes()
    doc = DocumentConverter(allowed_formats=[InputFormat.DOCX]).convert(path).document
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("word/document.xml"))
    paragraphs = ["".join(t.text or "" for t in p.findall(".//{*}t"))
                  for p in root.findall(".//{*}p")]
    # Keep source offsets even for empty paragraphs. Never substitute converted
    # text for the original. Tables are additionally indexed as complete rows.
    tables = []
    for table in doc.tables:
        rows = {}
        for cell in table.data.table_cells:
            rows.setdefault(cell.start_row_offset_idx, []).append(cell.text)
        tables.append([" | ".join(cells) for cells in rows.values()])
    if len(tables) != len(root.findall(".//{*}tbl")):
        raise ValueError("Table count mismatch. Inspect document before import.")
    return dict(version=1, source=path.name, sha256=hashlib.sha256(raw).hexdigest(),
                docx=base64.b64encode(raw).decode(), paragraphs=paragraphs, tables=tables,
                headings=[t.text for t in doc.texts if t.label in ("section_header", "title")])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    data = build(args.source)
    text = json.dumps(data, ensure_ascii=False)
    if len(text.encode()) > 3000000:
        raise ValueError("Exceeds mobile import limit")
    with args.output.open("x", encoding="utf8") as handle:
        handle.write(text)
    print(len(data["paragraphs"]), len(data["tables"]), data["sha256"])
