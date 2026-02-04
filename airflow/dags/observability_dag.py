from datetime import datetime
from airflow import DAG
from airflow.operators.bash import BashOperator
from airflow.operators.python import PythonOperator
from sqlalchemy import create_engine
import pandas as pd
import re

# DB
DB_URL = "postgresql://airflow:airflow@postgres/airflow"

def parse_and_store_stats():
    engine = create_engine(DB_URL)
    devices = ['sw1', 'sw2']
    
    for dev in devices:
        try:
            # Read the text file created by Ansible
            with open(f"/tmp/{dev}_stats.txt", 'r') as f:
                lines = f.readlines()
            
            for line in lines:
                if 'eth0:' in line:
                    parts = re.split(r'\s+', line.strip())
                    rx_bytes = int(parts[1])
                    tx_bytes = int(parts[9])
                    
                    df = pd.DataFrame([{
                        'device': dev,
                        'interface': 'eth0',
                        'rx_bytes': rx_bytes,
                        'tx_bytes': tx_bytes,
                        'timestamp': datetime.utcnow()
                    }])
                    df.to_sql('interface_metrics', engine, if_exists='append', index=False)
                    print(f"Stored stats for {dev}: RX={rx_bytes}, TX={tx_bytes}")
        except Exception as e:
            print(f"Skipping {dev}: {e}")

default_args = {
    'owner': 'network_team',
    'start_date': datetime(2024, 1, 1),
    'retries': 0
}

with DAG('network_observability', 
         default_args=default_args, 
         schedule_interval='*/1 * * * *', # Runs every minute
         catchup=False) as dag:

    # Fetch
    fetch_stats = BashOperator(
        task_id='fetch_device_stats',
        bash_command="ansible-playbook /opt/airflow/playbooks/fetch_stats.yml -i /opt/airflow/inventory/hosts.ini"
    )

    # Store
    ingest_db = PythonOperator(
        task_id='ingest_to_db',
        python_callable=parse_and_store_stats
    )

    fetch_stats >> ingest_db