import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from app.core.config import settings

KNOWLEDGE_STORE_PATH = settings.data_dir / "knowledge_base.json"


@dataclass(slots=True)
class KnowledgeChunk:
    source_id: str
    title: str
    url: str | None
    chunk_id: str
    text: str


def _tokenize(text: str) -> set[str]:
    return {t for t in re.findall(r"[a-z0-9]+", text.lower()) if len(t) > 2}


def _load_store() -> dict:
    if not KNOWLEDGE_STORE_PATH.exists():
        return {"chunks": []}
    return json.loads(KNOWLEDGE_STORE_PATH.read_text(encoding="utf-8"))


def _save_store(store: dict) -> None:
    KNOWLEDGE_STORE_PATH.write_text(json.dumps(store, indent=2), encoding="utf-8")


def _chunk_text(raw_text: str, chunk_size: int = 550, overlap: int = 80) -> list[str]:
    text = " ".join(raw_text.split())
    if len(text) <= chunk_size:
        return [text]
    chunks: list[str] = []
    i = 0
    while i < len(text):
        chunks.append(text[i : i + chunk_size])
        i += max(chunk_size - overlap, 1)
    return chunks


def ingest_knowledge(source_id: str, title: str, raw_text: str, url: str | None = None) -> tuple[int, int]:
    store = _load_store()
    chunks = _chunk_text(raw_text)
    new_rows = []
    for idx, chunk in enumerate(chunks, start=1):
        new_rows.append(
            {
                "source_id": source_id,
                "title": title,
                "url": url,
                "chunk_id": f"{source_id}-{idx}",
                "text": chunk,
                "tokens": sorted(_tokenize(chunk)),
            }
        )
    store["chunks"] = [row for row in store["chunks"] if row.get("source_id") != source_id]
    store["chunks"].extend(new_rows)
    _save_store(store)
    return len(new_rows), len(store["chunks"])


def query_knowledge(query: str, top_k: int = 5) -> list[dict]:
    store = _load_store()
    query_tokens = _tokenize(query)
    scored: list[tuple[float, dict]] = []
    for row in store["chunks"]:
        row_tokens = set(row.get("tokens", []))
        if not row_tokens:
            continue
        overlap = len(query_tokens & row_tokens)
        union = len(query_tokens | row_tokens) or 1
        score = overlap / union
        if score > 0:
            scored.append((score, row))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [
        {
            "source_id": row["source_id"],
            "title": row["title"],
            "url": row.get("url"),
            "score": round(score, 4),
            "snippet": row["text"][:280].strip(),
        }
        for score, row in scored[:top_k]
    ]


def synthesize_answer(query: str, citations: list[dict]) -> str:
    if not citations:
        return (
            "No supporting plant-care documents were found for this query. "
            "Ingest a trusted source (UC ANR/WUCOLS/extension docs) and try again."
        )
    source_titles = ", ".join({c["title"] for c in citations[:3]})
    return (
        f"Based on the indexed maintenance documents ({source_titles}), prioritize irrigation decisions "
        f"using current moisture and forecast rain. Query received: '{query}'. "
        "Review citations below before applying changes to live automation."
    )


def extract_text_from_file(filename: str, file_bytes: bytes) -> str:
    extension = Path(filename).suffix.lower()
    if extension in {".txt", ".md"}:
        return file_bytes.decode("utf-8", errors="ignore")
    if extension == ".pdf":
        return _extract_pdf_text(file_bytes)
    if extension in {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff", ".tif"}:
        return _extract_image_text(file_bytes)
    raise ValueError(f"Unsupported file type: {extension}")


def _extract_pdf_text(file_bytes: bytes) -> str:
    text_parts: list[str] = []
    try:
        from pypdf import PdfReader

        import io

        reader = PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            extracted = page.extract_text() or ""
            if extracted.strip():
                text_parts.append(extracted.strip())
    except Exception:
        # pypdf extraction failed; we may still recover via OCR.
        text_parts = []

    joined = "\n".join(text_parts).strip()
    if joined:
        return joined
    return _extract_pdf_text_with_ocr(file_bytes)


def _extract_pdf_text_with_ocr(file_bytes: bytes) -> str:
    try:
        from pdf2image import convert_from_bytes
    except Exception as exc:
        raise ValueError("OCR dependency pdf2image is not available.") from exc

    pages = convert_from_bytes(file_bytes)
    page_text: list[str] = []
    for page in pages:
        page_text.append(_ocr_image(page))
    text = "\n".join(t.strip() for t in page_text if t.strip()).strip()
    if not text:
        raise ValueError("No extractable text found in PDF.")
    return text


def _extract_image_text(file_bytes: bytes) -> str:
    try:
        from PIL import Image
    except Exception as exc:
        raise ValueError("OCR dependency Pillow is not available.") from exc
    import io

    image = Image.open(io.BytesIO(file_bytes))
    text = _ocr_image(image).strip()
    if not text:
        raise ValueError("No extractable text found in image.")
    return text


def _ocr_image(image: Any) -> str:
    try:
        import pytesseract
    except Exception as exc:
        raise ValueError("OCR dependency pytesseract is not available.") from exc
    return pytesseract.image_to_string(image)
