from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from ai_service.app.schemas.schemas import JobSubmitRequest
from ai_service.job_queue.services.job_service import JobService
from ai_service.job_queue.services.webhook_deliverer import WebhookDeliverer
from ai_service.job_queue.core.events import new_job_event
import json

router = APIRouter(prefix="/job", tags=["Jobs"])

def get_job_service():
    deliverer = WebhookDeliverer()
    return JobService(deliverer)


@router.post("")
async def submit_job(request: JobSubmitRequest, service: JobService = Depends(get_job_service)):
    job_id = service.submit_job(
        task_id=request.task_id,
        task_type=request.task_type,
        webhook_url=request.webhook_url,
        payload=request.payload
    )
    new_job_event.set()
    return {"job_id": job_id, "status": "pending"}


@router.post("/upload")
async def submit_upload_job(
    task_id: int = Form(...),
    task_type: str = Form(...),
    webhook_url: str = Form(...),
    payload: str = Form(...),
    file: UploadFile = File(...),
    service: JobService = Depends(get_job_service)
):
    if task_type != "kb_index":
        raise HTTPException(status_code=400, detail="Upload jobs only support kb_index")
    try:
        payload_dict = json.loads(payload)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")
    job_id = service.submit_upload_job(
        task_id=task_id,
        webhook_url=webhook_url,
        file=file,
        payload=payload_dict
    )
    new_job_event.set()
    return {"job_id": job_id, "status": "pending"}