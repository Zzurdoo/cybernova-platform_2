from flask import Flask, jsonify, render_template, session
from flask_sock import Sock
import requests
import uuid
import time
import socket
import threading
import paramiko
import random
import xml.etree.ElementTree as ET
import os
import re

app = Flask(__name__)
app.secret_key = 'super_gizli_ccna_acari_12345'
sock = Sock(app)

# ================= PERFECT CONFIGURATION =================
EVE_IP = "192.168.220.130"
EVE_API_USER = "admin"         
EVE_API_PASS = "eve"           
EVE_SSH_USER = "root"          
EVE_SSH_PASS = "eve"           

LAB_DURATION = 10        # MAINT EXAM DURATION (Seconds)
WARNING_DURATION = 20    # TIMEOUT POP-UP DURATION

TEMPLATE_LAB = "template.unl"  
GOLDEN_FOLDER = "CCNA_Ilk_Imtahan_Cavablari"
# ==========================================================

eve_session = requests.Session()
active_sessions = {}

def ensure_eve_login():
    """Ensures an active session with the EVE-NG API."""
    try:
        r = eve_session.get(f"http://{EVE_IP}/api/status")
        if r.status_code != 200 or r.json().get('status') != 'success':
            eve_session.post(f"http://{EVE_IP}/api/auth/login", json={"username": EVE_API_USER, "password": EVE_API_PASS, "html5": -1})
    except:
        eve_session.post(f"http://{EVE_IP}/api/auth/login", json={"username": EVE_API_USER, "password": EVE_API_PASS, "html5": -1})

def clean_config(config_text):
    """BÜTÜN RİSKLƏRDƏN TƏMİZLƏNMİŞ SADƏ CLENANUP"""
    lines = config_text.splitlines()
    cleaned_lines = []
    
    garbage_keywords = [
        'Building configuration', 'Current configuration', '!', 
        'Last configuration change', 'NVRAM', '--More--',
        'version', 'bytes', 'Total memory', 'uptime', 
        'Time source', 'Hardware is'
    ]

    for line in lines:
        line_stripped = line.strip()
        
        if not line_stripped: continue
        if any(garbage in line for garbage in garbage_keywords): continue
        if line_stripped.startswith('ipv6') or line_stripped.startswith('spanning-tree'): continue
        if line_stripped == 'shutdown': continue
        if line_stripped == 'no ip address': continue
        
        line = re.sub(r'\b\d{2}:\d{2}:\d{2}\b', '', line)
        line = re.sub(r'^[a-zA-Z0-9_-]+[#>]\s*', '', line)
        
        if line_stripped.startswith("banner motd"):
            cleaned_lines.append("banner motd")
            continue
            
        if line.rstrip():
            cleaned_lines.append(line.rstrip())
            
    return "\n".join(cleaned_lines)

def grab_running_config(ip, port):
    """Terminala qoşulur və config çəkir."""
    try:
        t_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        t_sock.settimeout(2.0)
        t_sock.connect((ip, port))
        
        def read_buffer():
            time.sleep(0.5)
            try: return t_sock.recv(65535).decode('utf-8', errors='ignore')
            except: return ""

        t_sock.sendall(b"\r\n\r\n")              
        buf = read_buffer()
        if not buf: buf = read_buffer() 
        
        if "Password:" in buf:
            t_sock.sendall(b"cisco\r\n")
            buf = read_buffer()

        if ">" in buf or ">" in buf[-5:]:
            t_sock.sendall(b"enable\r\n")
            buf = read_buffer()

        if "Password:" in buf:
            t_sock.sendall(b"cisco\r\n")
            buf = read_buffer()

        t_sock.sendall(b"end\r\n")
        time.sleep(0.5)
        t_sock.sendall(b"\r\n") 
        time.sleep(0.5)
        
        try: t_sock.recv(65535) 
        except: pass
        
        t_sock.sendall(b"terminal length 0\r\n") 
        time.sleep(0.5)
        try: t_sock.recv(65535) 
        except: pass

        t_sock.sendall(b"show run\r\n")
        time.sleep(0.5)
        t_sock.sendall(b"show vlan brief\r\n")
        time.sleep(1.0)
        
        output = b""
        end_time = time.time() + 8.0             
        while time.time() < end_time:
            try:
                data = t_sock.recv(16384)
                if not data: 
                    break
                output += data
                
                if b"#" in data[-5:] or b">" in data[-5:]:
                    time.sleep(0.5)
                    try: extra = t_sock.recv(16384); output += extra
                    except: pass
                    break

            except socket.timeout: 
                break
                
        t_sock.close()
        return output.decode('utf-8', errors='replace')
    except Exception as e:
        return ""

def teardown_lab(session_id):
    """Stops nodes and removes the temporary lab file from the server."""
    sess_data = active_sessions.pop(session_id, None) 
    if not sess_data: return
    lab_name = sess_data.get('lab_name')    
    if lab_name == TEMPLATE_LAB: return 
    
    ensure_eve_login()
    for name, info in sess_data['nodes'].items():
        try: eve_session.get(f"http://{EVE_IP}/api/labs/{lab_name}/nodes/{info['id']}/stop", timeout=5)
        except: pass
    time.sleep(2) 
    
    try:
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(EVE_IP, username=EVE_SSH_USER, password=EVE_SSH_PASS, timeout=10)
        ssh.exec_command(f"rm -f /opt/unetlab/labs/{lab_name}")
        ssh.close()
    except: pass

def auto_cleanup_labs():
    """Background thread to auto-destroy expired lab instances."""
    while True:
        time.sleep(5) 
        now = int(time.time())
        # DIQQET: Burada arxa plan prozesine 60 saniyelik buffer verdik ki, frontend ozu labi bitire bilsin! Yoxsa cawib yoxlama eden vaxt yarida qirir her seyi.
        expired = [sid for sid, data in active_sessions.items() if now >= (data.get('expires_at', now + 999) + 60)]
        for sid in expired:
            print(f"[CLN-UP] Session expired and terminated: {sid}")
            threading.Thread(target=teardown_lab, args=(sid,), daemon=True).start()

t = threading.Thread(target=auto_cleanup_labs, daemon=True)
t.start()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/check_session', methods=['GET'])
def check_session():
    if 'session_id' in session and session['session_id'] in active_sessions:
        now = int(time.time())
        if now >= active_sessions[session['session_id']]['expires_at']: return jsonify({"has_session": False})
        return jsonify({ "has_session": True, "session_id": session['session_id'], "nodes": active_sessions[session['session_id']]['nodes'], "expires_at": active_sessions[session['session_id']]['expires_at'], "current_time": now, "duration": LAB_DURATION, "warning": WARNING_DURATION })
    return jsonify({"has_session": False})

@app.route('/api/start_lab', methods=['POST'])
def start_lab():
    try:
        ensure_eve_login()
        session_id = str(uuid.uuid4())[:8]
        new_lab = f"exam_{session_id}.unl"

        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(EVE_IP, username=EVE_SSH_USER, password=EVE_SSH_PASS)
        
        sftp = ssh.open_sftp()
        with sftp.open(f"/opt/unetlab/labs/{TEMPLATE_LAB}", "r") as f: xml_data = f.read()
        root = ET.fromstring(xml_data); root.set('id', str(uuid.uuid4()))
        
        base_id = random.randint(100, 900)
        n_dict = {} 
        for idx, node in enumerate(root.findall('.//node')):
            n_id = str(base_id + idx); node.set('id', n_id)
            n_dict[node.get('name', f"Node{idx+1}")] = {"id": n_id, "port": None}
                
        with sftp.open(f"/opt/unetlab/labs/{new_lab}", "w") as f: f.write(ET.tostring(root, encoding='unicode'))
        ssh.exec_command(f"/opt/unetlab/wrappers/unl_wrapper -a fixpermissions")[1].channel.recv_exit_status()
        sftp.close(); ssh.close()
        
        for name, info in n_dict.items():
            eve_session.get(f"http://{EVE_IP}/api/labs/{new_lab}/nodes/{info['id']}/start")
            
        max_retries = 10
        for _ in range(max_retries):
            all_ports_ready = True
            for name, info in n_dict.items():
                if not info.get('port'):
                    try:
                        res = eve_session.get(f"http://{EVE_IP}/api/labs/{new_lab}/nodes").json()
                        url_str = res.get('data', {}).get(str(info['id']), {}).get("url", "")
                        if url_str and "telnet://" in url_str:
                            n_dict[name]['port'] = int(url_str.split(":")[-1])
                        else:
                            all_ports_ready = False
                    except:
                        all_ports_ready = False
            
            if all_ports_ready:
                break
            time.sleep(2)  
                
        now = int(time.time()); exp = now + LAB_DURATION + WARNING_DURATION
        active_sessions[session_id] = { "lab_name": new_lab, "nodes": n_dict, "expires_at": exp }
        session['session_id'] = session_id 
        return jsonify({ "success": True, "session_id": session_id, "nodes": n_dict, "expires_at": exp, "current_time": now, "duration": LAB_DURATION, "warning": WARNING_DURATION })
    except Exception as e: 
        return jsonify({"success": False, "error": str(e)})

@app.route('/api/extend_lab', methods=['POST'])
def extend_lab():
    if 'session_id' in session and session['session_id'] in active_sessions:
        now = int(time.time()); exp = now + LAB_DURATION + WARNING_DURATION
        active_sessions[session['session_id']]['expires_at'] = exp
        return jsonify({ "success": True, "expires_at": exp, "current_time": now, "duration": LAB_DURATION, "warning": WARNING_DURATION })
    return jsonify({"success": False})

@sock.route('/ws/<session_id>/<node_name>')
def ws_terminal(ws, session_id, node_name):
    if session_id not in active_sessions or node_name not in active_sessions[session_id]['nodes']: return
    port = active_sessions[session_id]['nodes'][node_name]['port']

    tel_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM); tel_sock.settimeout(2.0) 
    while True:
        try: tel_sock.connect((EVE_IP, port)); tel_sock.settimeout(None); break
        except: time.sleep(0.5)

    running = True
    def receive_from_telnet():
        nonlocal tel_sock, running
        try: tel_sock.sendall(b"\r\n")
        except: pass

        while running:
            try:
                data = tel_sock.recv(1024)
                if not data: break
                ws.send(data.decode('utf-8', errors='replace'))
            except: break
            
    threading.Thread(target=receive_from_telnet, daemon=True).start()
    
    try:
        while True:
            client_data = ws.receive()
            if client_data: tel_sock.sendall(client_data.encode('utf-8'))
    except: running = False
    finally:
        try: tel_sock.close()
        except: pass

@app.route('/api/grade_and_stop_lab', methods=['POST'])
def grade_and_stop_lab():
    ensure_eve_login()
    sid = session.pop('session_id', None)
    if not sid or sid not in active_sessions: return jsonify({"success": False})
    
    sess_data = active_sessions[sid]
    results = {}
    total_found = 0
    total_expected = 0

    base_folder = os.path.join("labs_golden_configs", GOLDEN_FOLDER)
    
    for node_name, info in sess_data['nodes'].items():
        port = info.get('port')
        golden_file = os.path.join(base_folder, f"{node_name}_golden.txt") 
        
        if port and os.path.exists(golden_file):
            with open(golden_file, "r", encoding="utf-8") as f: golden_text = f.read()
            
            raw_run = grab_running_config(EVE_IP, port)
            
            cleaned_run = clean_config(raw_run)
            cleaned_golden = clean_config(golden_text)
            missing_lines = []
            golden_lines = cleaned_golden.split('\n')
            
            node_expected = len(golden_lines)
            node_found = 0
            
            if node_expected > 0:
                student_lines = cleaned_run.lower().split('\n')
                
                for x_line in golden_lines:
                    line_lower = x_line.strip().lower()
                    if not line_lower: continue
                    found = False
                    
                    if line_lower.startswith("banner motd"):
                        if "banner motd" in cleaned_run.lower():
                            found = True
                    elif line_lower.startswith("enable secret") or line_lower.startswith("enable password") or line_lower.startswith("password"):
                        cmd_base = line_lower.split()[0:2] if line_lower.startswith("enable") else [line_lower.split()[0]]
                        base_str = " ".join(cmd_base) + " " 
                        for sl in student_lines:
                            if sl.strip().startswith(base_str):
                                found = True
                                break
                    else:
                        g_words = line_lower.split()
                        expected_str = " ".join(g_words) 
                        for sl in student_lines:
                            sl_words = sl.split()
                            sl_str = " ".join(sl_words) 
                            
                            if expected_str == sl_str: 
                                found = True
                                break

                    if found:
                        node_found += 1
                        total_found += 1
                    else:
                        missing_lines.append(x_line)
                
                total_expected += node_expected
                results[node_name] = {
                    "score": int((node_found / node_expected) * 100),
                    "missing": missing_lines
                }
            else:
                results[node_name] = {"score": 100, "missing": []}
        else:
            results[node_name] = {"status": f"No validation rules or {node_name}_golden.txt parameters found."}

    threading.Thread(target=teardown_lab, args=(sid,), daemon=True).start()
    
    overall_score = 0
    if total_expected > 0:
        overall_score = int((total_found / total_expected) * 100)

    return jsonify({
        "success": True, 
        "overall_score": overall_score,
        "results": results,
        "total_expected": total_expected,
        "expected_folder": GOLDEN_FOLDER
    })

if __name__ == '__main__':
    ensure_eve_login()
    app.run(host='0.0.0.0', port=5000, threaded=True)
