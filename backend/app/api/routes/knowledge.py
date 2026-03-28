from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.api.schemas import (
    KnowledgeCitation,
    KnowledgeIngestIn,
    KnowledgeIngestOut,
    KnowledgeQueryIn,
    KnowledgeQueryOut,
)
from app.domain.rag import extract_text_from_file, ingest_knowledge, query_knowledge, synthesize_answer

router = APIRouter()


@router.post("/knowledge/ingest", response_model=KnowledgeIngestOut)
def ingest_knowledge_source(payload: KnowledgeIngestIn) -> KnowledgeIngestOut:
    chunks_added, total_chunks = ingest_knowledge(
        source_id=payload.source_id,
        title=payload.title,
        raw_text=payload.raw_text,
        url=payload.url,
    )
    return KnowledgeIngestOut(
        source_id=payload.source_id,
        chunks_added=chunks_added,
        total_chunks=total_chunks,
    )


@router.post("/knowledge/query", response_model=KnowledgeQueryOut)
def query_knowledge_sources(payload: KnowledgeQueryIn) -> KnowledgeQueryOut:
    citations = query_knowledge(payload.query, top_k=payload.top_k)
    answer = synthesize_answer(payload.query, citations)
    return KnowledgeQueryOut(
        answer=answer,
        citations=[KnowledgeCitation(**c) for c in citations],
    )


@router.post("/knowledge/ingest-file", response_model=KnowledgeIngestOut)
async def ingest_knowledge_file(
    source_id: str = Form(...),
    title: str = Form(...),
    url: str | None = Form(default=None),
    file: UploadFile = File(...),
) -> KnowledgeIngestOut:
    file_bytes = await file.read()
    try:
        text = extract_text_from_file(file.filename or "uploaded.txt", file_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if len(text.strip()) < 20:
        raise HTTPException(status_code=400, detail="Extracted text is too short for ingestion.")
    chunks_added, total_chunks = ingest_knowledge(
        source_id=source_id,
        title=title,
        raw_text=text,
        url=url,
    )
    return KnowledgeIngestOut(
        source_id=source_id,
        chunks_added=chunks_added,
        total_chunks=total_chunks,
    )
