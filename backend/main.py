from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import requests
import traceback
import database
import models 
from models import InterfaceMetrics, JobRequest

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()
# CORS Setup
origins = ["http://localhost:3000", "http://localhost:3001"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VLANRequest(BaseModel):
    device: str
    vlan_id: int

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/create-vlan/")
def create_vlan(request: VLANRequest, db: Session = Depends(get_db)):
    print(f"\n[DEBUG] Received Request: {request}")
    try:
        new_job = models.JobRequest(device=request.device, vlan_id=request.vlan_id) 
        db.add(new_job)
        db.commit()
        db.refresh(new_job)
        print(f"[DEBUG] Database save successful. Job ID: {new_job.id}") # Log 2
    except Exception as e:
        print(f"[ERROR] Database Failed: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Database Error: {str(e)}")


    airflow_url = "http://localhost:8080/api/v1/dags/configure_vlan/dagRuns"
    auth = ('admin', 'admin') 
    
    payload = {"conf": {"vlan_id": request.vlan_id}}
    
    print(f"[DEBUG] Attempting to connect to Airflow at: {airflow_url}") 

    try:
        response = requests.post(airflow_url, json=payload, auth=auth)
        
        print(f"[DEBUG] Airflow Status Code: {response.status_code}") 
        print(f"[DEBUG] Airflow Response Text: {response.text}")      

        response.raise_for_status()
        
        return {"status": "Job Submitted", "job_id": new_job.id, "airflow_response": response.json()}

    except requests.exceptions.ConnectionError:
        print("[CRITICAL] Could not connect to Airflow. Is it running on port 8080?")
        raise HTTPException(status_code=500, detail="Connection Refused: Cannot reach Airflow.")
    except requests.exceptions.HTTPError as e:
        print(f"[CRITICAL] Airflow API Error: {response.status_code} - {response.text}")
        raise HTTPException(status_code=500, detail=f"Airflow API Error: {response.text}")
    except Exception as e:
        print(f"[CRITICAL] Unknown Error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/metrics/{device}")
def get_metrics(device: str, db: Session = Depends(get_db)):
    data = db.query(InterfaceMetrics).filter(
        InterfaceMetrics.device == device
    ).order_by(InterfaceMetrics.timestamp.desc()).limit(50).all()
    return data[::-1] 