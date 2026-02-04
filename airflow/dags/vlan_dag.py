from airflow import DAG
from airflow.operators.bash import BashOperator
from airflow.utils.dates import days_ago

default_args = {
    'owner': 'network_team',
    'start_date': days_ago(1),
}

with DAG(dag_id='configure_vlan', default_args=default_args, schedule_interval=None, catchup=False) as dag:
    
    run_automation = BashOperator(
        task_id='run_ansible',
        bash_command="""
        ansible-playbook /opt/airflow/playbooks/create_vlan.yml \
        -i /opt/airflow/inventory/hosts.ini \
        -e "vlan_id={{ dag_run.conf['vlan_id'] }}"
        """
    )