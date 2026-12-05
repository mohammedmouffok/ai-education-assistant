// Stateful virtual Linux & module toolchain simulator for the Labs terminal.

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sanitizeUser(name) {
  const clean = (name || "student").toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean || "student";
}

function moduleSlug(moduleName) {
  const map = {
    Datacom: "datacom",
    Security: "sec",
    "Cloud service": "cloud",
    Computing: "compute",
    Docker: "docker",
    DevOps: "devops",
    "Linux administration": "linux",
  };
  return map[moduleName] || "lab";
}

function parseArgs(line) {
  const tokens = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

// ---------------- Virtual Filesystem Helpers ----------------

export function resolvePath(cwd, target, home) {
  if (!target || target === "~") return home;
  let path = target.startsWith("~/")
    ? `${home}/${target.slice(2)}`
    : target.startsWith("/")
      ? target
      : `${cwd}/${target}`;

  const parts = path.split("/").filter(Boolean);
  const stack = [];
  for (const part of parts) {
    if (part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return "/" + stack.join("/");
}

function getNode(fs, absPath) {
  if (absPath === "/") return fs["/"];
  const parts = absPath.split("/").filter(Boolean);
  let node = fs["/"];
  for (const part of parts) {
    if (!node || node.type !== "dir" || !node.children[part]) return null;
    node = node.children[part];
  }
  return node;
}

function getParentAndName(fs, absPath) {
  const parts = absPath.split("/").filter(Boolean);
  if (parts.length === 0) return { parent: null, name: "" };
  const name = parts.pop();
  const parentPath = "/" + parts.join("/");
  return { parent: getNode(fs, parentPath), name, parentPath };
}

function dir(children = {}, perms = "drwxr-xr-x") {
  return { type: "dir", perms, children };
}

function file(content = "", perms = "-rw-r--r--") {
  return { type: "file", perms, content };
}

function formatCwd(cwd, home) {
  if (cwd === home) return "~";
  if (cwd.startsWith(home + "/")) return "~" + cwd.slice(home.length);
  return cwd;
}

// ---------------- Real IPv4 CIDR Calculator ----------------

function computeSubnet(cidr) {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(cidr);
  if (!match) return null;
  const octets = match.slice(1, 5).map(Number);
  const prefix = Number(match[5]);
  if (octets.some((o) => o > 255) || prefix < 0 || prefix > 32) return null;

  const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? total : Math.max(0, total - 2);

  const toIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  const firstHost = prefix >= 31 ? toIp(netInt) : toIp((netInt + 1) >>> 0);
  const lastHost = prefix >= 31 ? toIp(bcastInt) : toIp((bcastInt - 1) >>> 0);

  return [
    `CIDR Block     : ${cidr}`,
    `Subnet Mask    : ${toIp(maskInt)}`,
    `Network ID     : ${toIp(netInt)}`,
    `Broadcast IP   : ${toIp(bcastInt)}`,
    `Usable Range   : ${firstHost} - ${lastHost}`,
    `Usable Hosts   : ${usable}`,
  ].join("\n");
}

// ---------------- Module Seeds & Guided Labs ----------------

function createBaseFs(user, extraHome = {}, extraEtc = {}, extraVar = {}) {
  return {
    "/": dir({
      home: dir({
        [user]: dir({
          "README.txt": file(
            "Welcome to your Learnwise virtual lab machine.\nType `help` to list available commands, or follow the active lab steps.\n"
          ),
          ...extraHome,
        }),
      }),
      etc: dir({
        hosts: file("127.0.0.1\tlocalhost\n10.0.1.1\tgateway.lab\n10.0.1.20\tapp.local\n10.0.2.10\tdb.internal\n"),
        os_release: file('PRETTY_NAME="Ubuntu 24.04.2 LTS (Learnwise Sandbox)"\nVERSION_ID="24.04"\n'),
        ...extraEtc,
      }),
      var: dir({
        log: dir({
          syslog: file(
            "May 12 09:10:02 vm systemd[1]: Started Learnwise Lab Agent.\nMay 12 09:12:41 vm kernel: eth0: Link is Up - 1Gbps/Full\nMay 12 09:14:05 vm sshd[812]: Accepted publickey for student\n"
          ),
          ...extraVar,
        }),
      }),
      tmp: dir({}),
    }),
  };
}

export const MODULE_VM_CONFIG = {
  Datacom: {
    specs: "Ubuntu 24.04 · NetLab Virtual Router",
    quickCommands: ["ip addr", "ping 10.0.1.1", "arp -a", "show vlan", "subnet 192.168.10.0/26"],
    labs: [
      {
        id: "datacom-lab-1",
        title: "IPv4 Subnetting & Interfaces",
        duration: "15 min",
        steps: [
          { text: "Inspect the machine's active network interfaces", hint: "ip addr", match: (cmd) => /^ip\s+(a|addr|address)/.test(cmd) },
          { text: "Calculate host ranges for a /26 subnet", hint: "subnet 192.168.10.0/26", match: (cmd) => /^subnet\s+/.test(cmd) },
          { text: "Check the kernel routing table", hint: "ip route", match: (cmd) => /^ip\s+r(oute)?/.test(cmd) },
        ],
      },
      {
        id: "datacom-lab-2",
        title: "Packet Flow, ARP & DNS Trace",
        duration: "15 min",
        steps: [
          { text: "Test reachability to the default gateway (10.0.1.1)", hint: "ping 10.0.1.1", match: (cmd) => /^ping\s+/.test(cmd) },
          { text: "Inspect the ARP neighbor table", hint: "arp -a", match: (cmd) => /^arp\b/.test(cmd) },
          { text: "Trace the network path to 8.8.8.8", hint: "traceroute 8.8.8.8", match: (cmd) => /^traceroute\s+/.test(cmd) },
        ],
      },
      {
        id: "datacom-lab-3",
        title: "VLAN & Port Inspection",
        duration: "20 min",
        steps: [
          { text: "View configured switch VLANs and trunk ports", hint: "show vlan", match: (cmd) => /^show\s+vlan/.test(cmd) },
          { text: "Read the local topology notes", hint: "cat topology.txt", match: (cmd) => /cat\s+.*topology\.txt/.test(cmd) },
          { text: "List listening TCP/UDP sockets", hint: "ss -tuln", match: (cmd) => /^(ss|netstat)\b/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(
        user,
        {
          "topology.txt": file(
            "=== Campus Network Topology ===\nVLAN 10 (Students) : 192.168.10.0/26  | Ports: Gi0/1 - Gi0/12\nVLAN 20 (Admin)    : 192.168.10.64/26 | Ports: Gi0/13 - Gi0/20\nTrunk Link         : Gi0/24 (802.1Q allowed vlans 10,20)\nDefault Gateway    : 10.0.1.1\n"
          ),
        },
        {
          network: dir({
            interfaces: file(
              "auto eth0\niface eth0 inet static\n  address 10.0.1.15/24\n  gateway 10.0.1.1\n  dns-nameservers 1.1.1.1 8.8.8.8\n"
            ),
          }),
        }
      ),
    }),
  },

  Docker: {
    specs: "Ubuntu 24.04 · Docker Engine 27.5",
    quickCommands: ["ls -la", "cat Dockerfile", "docker ps -a", "docker build -t app:v1 .", "docker compose up -d"],
    labs: [
      {
        id: "dock-lab-1",
        title: "Build & Run a Container Image",
        duration: "15 min",
        steps: [
          { text: "Inspect the multi-stage Dockerfile in your workspace", hint: "cat Dockerfile", match: (cmd) => /cat\s+.*Dockerfile/.test(cmd) },
          { text: "Build an image tagged `app:v1` from the current directory", hint: "docker build -t app:v1 .", match: (cmd) => /^docker\s+build\b/.test(cmd) },
          { text: "Start a detached container from your image", hint: "docker run -d --name web -p 8080:3000 app:v1", match: (cmd) => /^docker\s+run\b/.test(cmd) },
        ],
      },
      {
        id: "dock-lab-2",
        title: "Docker Compose & Volumes",
        duration: "20 min",
        steps: [
          { text: "Inspect `compose.yaml` to see services and volumes", hint: "cat compose.yaml", match: (cmd) => /cat\s+.*compose\.yaml/.test(cmd) },
          { text: "Launch the multi-container stack in the background", hint: "docker compose up -d", match: (cmd) => /^docker\s+compose\s+up\b/.test(cmd) },
          { text: "Verify running containers and persistent volumes", hint: "docker volume ls", match: (cmd) => /^docker\s+volume\s+ls/.test(cmd) },
        ],
      },
      {
        id: "dock-lab-3",
        title: "Debug a Failing Container",
        duration: "15 min",
        steps: [
          { text: "List all containers including stopped ones", hint: "docker ps -a", match: (cmd) => /^docker\s+ps\s+-a/.test(cmd) },
          { text: "Read logs from the exited `api-worker` container", hint: "docker logs api-worker", match: (cmd) => /^docker\s+logs\b/.test(cmd) },
          { text: "Check active Docker networks", hint: "docker network ls", match: (cmd) => /^docker\s+network\s+ls/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(user, {
        Dockerfile: file(
          "FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine AS runner\nWORKDIR /app\nCOPY --from=builder /app/dist ./dist\nEXPOSE 3000\nCMD [\"node\", \"dist/server.js\"]\n"
        ),
        "compose.yaml": file(
          "services:\n  api:\n    image: learnwise/api:latest\n    ports:\n      - \"3000:3000\"\n    depends_on:\n      - db\n  db:\n    image: postgres:16-alpine\n    volumes:\n      - pg_data:/var/lib/postgresql/data\n\nvolumes:\n  pg_data:\n"
        ),
        "server.js": file("console.log('Learnwise API listening on port 3000');\n"),
      }),
      docker: {
        images: [
          { repo: "node", tag: "22-alpine", id: "8a4f2c19e0b1", created: "2 days ago", size: "136MB" },
          { repo: "postgres", tag: "16-alpine", id: "c71e9b44d3a2", created: "5 days ago", size: "242MB" },
          { repo: "nginx", tag: "alpine", id: "3b90f12a7c88", created: "1 week ago", size: "43MB" },
        ],
        containers: [
          { id: "f4a21c908b12", image: "nginx:alpine", cmd: '"nginx -g daemon off"', status: "Up 2 hours", ports: "0.0.0.0:80->80/tcp", name: "edge-proxy", running: true, logs: "10.0.1.4 - GET /health 200 OK\n10.0.1.4 - GET / 200 OK" },
          { id: "a91d7e340c55", image: "node:22-alpine", cmd: '"node worker.js"', status: "Exited (1) 14 minutes ago", ports: "", name: "api-worker", running: false, logs: "[INFO] Booting worker...\n[ERROR] Missing environment variable DATABASE_URL\n[FATAL] Process exited with code 1" },
        ],
        volumes: [{ driver: "local", name: "pg_data" }],
        networks: [
          { id: "4e19a0bc1201", name: "bridge", driver: "bridge", scope: "local" },
          { id: "8b72f31d990a", name: "learnwise_net", driver: "bridge", scope: "local" },
        ],
      },
    }),
  },

  "Cloud service": {
    specs: "Ubuntu 24.04 · Cloud CLI & Terraform",
    quickCommands: ["aws ec2 describe-instances", "aws s3 ls", "terraform plan", "terraform apply", "curl -I https://api.learnwise.cloud"],
    labs: [
      {
        id: "cloud-lab-1",
        title: "Multi-AZ Compute & Load Balancing",
        duration: "15 min",
        steps: [
          { text: "Inspect running EC2 instances across Availability Zones", hint: "aws ec2 describe-instances", match: (cmd) => /^aws\s+ec2\s+describe-instances/.test(cmd) },
          { text: "Preview infrastructure changes with Terraform", hint: "terraform plan", match: (cmd) => /^terraform\s+plan/.test(cmd) },
          { text: "Apply the Terraform plan to provision the standby instance", hint: "terraform apply", match: (cmd) => /^terraform\s+apply/.test(cmd) },
        ],
      },
      {
        id: "cloud-lab-2",
        title: "Object Storage & Lifecycle Rules",
        duration: "15 min",
        steps: [
          { text: "List existing cloud object storage buckets", hint: "aws s3 ls", match: (cmd) => /^aws\s+s3\s+ls/.test(cmd) },
          { text: "Create a new bucket for student lab backups", hint: "aws s3 mb s3://learnwise-backups", match: (cmd) => /^aws\s+s3\s+mb\b/.test(cmd) },
          { text: "Inspect the bucket lifecycle policy JSON", hint: "cat lifecycle.json", match: (cmd) => /cat\s+.*lifecycle\.json/.test(cmd) },
        ],
      },
      {
        id: "cloud-lab-3",
        title: "Serverless API Endpoint Check",
        duration: "15 min",
        steps: [
          { text: "Inspect the API Gateway configuration", hint: "cat api-gateway.yaml", match: (cmd) => /cat\s+.*api-gateway\.yaml/.test(cmd) },
          { text: "Probe the live endpoint headers with curl", hint: "curl -I https://api.learnwise.cloud", match: (cmd) => /^curl\b/.test(cmd) },
          { text: "Verify current IAM caller identity", hint: "aws sts get-caller-identity", match: (cmd) => /^aws\s+sts\s+get-caller-identity/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(user, {
        "main.tf": file(
          'resource "aws_instance" "web_az2" {\n  ami           = "ami-0c7217cdde317cfec"\n  instance_type = "t3.micro"\n  availability_zone = "eu-west-1b"\n  tags = { Name = "learnwise-web-az2" }\n}\n'
        ),
        "lifecycle.json": file(
          '{\n  "Rules": [\n    {\n      "ID": "ArchiveOldLogs",\n      "Status": "Enabled",\n      "Transitions": [{ "Days": 30, "StorageClass": "GLACIER" }],\n      "Expiration": { "Days": 365 }\n    }\n  ]\n}\n'
        ),
        "api-gateway.yaml": file(
          "service: learnwise-api\nruntime: nodejs22.x\nroutes:\n  - GET /health -> healthHandler\n  - POST /sessions -> createSessionHandler\n"
        ),
      }),
      cloud: {
        buckets: ["2026-04-10 08:15:00 learnwise-assets-prod", "2026-05-01 14:22:10 learnwise-logs-eu"],
        instances: [
          { id: "i-0a91f4b2c8101", name: "learnwise-web-az1", type: "t3.micro", az: "eu-west-1a", state: "running", ip: "10.20.1.14" },
          { id: "i-0b44e8d1a9023", name: "learnwise-db-primary", type: "t3.small", az: "eu-west-1a", state: "running", ip: "10.20.2.50" },
        ],
        tfApplied: false,
      },
    }),
  },

  Security: {
    specs: "Ubuntu 24.04 · SecAudit Sandbox",
    quickCommands: ["ls -la", "cat login.js", "curl -I https://app.local", "nmap localhost", "ufw status"],
    labs: [
      {
        id: "sec-lab-1",
        title: "SQL Injection Code Audit",
        duration: "15 min",
        steps: [
          { text: "Inspect `login.js` to locate the vulnerable query", hint: "cat login.js", match: (cmd) => /cat\s+.*login\.js/.test(cmd) },
          { text: "Search for unsafe SQL string interpolation with grep", hint: "grep SELECT login.js", match: (cmd) => /^grep\b/.test(cmd) },
          { text: "Generate a strong random token with OpenSSL", hint: "openssl rand -hex 16", match: (cmd) => /^openssl\b/.test(cmd) },
        ],
      },
      {
        id: "sec-lab-2",
        title: "HTTP Security Headers & Ports",
        duration: "15 min",
        steps: [
          { text: "Inspect response headers from `https://app.local`", hint: "curl -I https://app.local", match: (cmd) => /^curl\b/.test(cmd) },
          { text: "Scan open ports on localhost using nmap", hint: "nmap localhost", match: (cmd) => /^nmap\b/.test(cmd) },
          { text: "Verify firewall rules with ufw", hint: "ufw status", match: (cmd) => /^ufw\s+status/.test(cmd) },
        ],
      },
      {
        id: "sec-lab-3",
        title: "Least-Privilege IAM & File Integrity",
        duration: "15 min",
        steps: [
          { text: "Review the overly permissive `iam-policy.json`", hint: "cat iam-policy.json", match: (cmd) => /cat\s+.*iam-policy\.json/.test(cmd) },
          { text: "Compute a SHA-256 checksum of `iam-policy.json`", hint: "sha256sum iam-policy.json", match: (cmd) => /^sha256sum\b/.test(cmd) },
          { text: "Lock down permissions on `secrets.env` to 600", hint: "chmod 600 secrets.env", match: (cmd) => /^chmod\s+600\b/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(user, {
        "login.js": file(
          "// VULNERABLE: concatenates user input directly into SQL\nconst query = `SELECT * FROM users WHERE email = '${req.body.email}'`;\n// FIX: db.query('SELECT * FROM users WHERE email = $1', [req.body.email]);\n"
        ),
        "iam-policy.json": file(
          '{\n  "Version": "2012-10-17",\n  "Statement": [\n    {\n      "Effect": "Allow",\n      "Action": "*",\n      "Resource": "*"\n    }\n  ]\n}\n'
        ),
        "secrets.env": file("JWT_SECRET=change-me-in-production\nDB_PASS=supersecret\n", "-rw-r--r--"),
      }),
    }),
  },

  DevOps: {
    specs: "Ubuntu 24.04 · Git, K8s & CI Runner",
    quickCommands: ["git status", "kubectl get pods", "kubectl logs web-7d9f8c-x2k9p", "kubectl rollout undo deployment/web", "cat ci.yml"],
    labs: [
      {
        id: "devops-lab-1",
        title: "CI Pipeline & Git Inspection",
        duration: "15 min",
        steps: [
          { text: "Check repository status and recent commits", hint: "git log", match: (cmd) => /^git\s+(status|log)/.test(cmd) },
          { text: "Inspect the GitHub Actions workflow file `ci.yml`", hint: "cat ci.yml", match: (cmd) => /cat\s+.*ci\.yml/.test(cmd) },
          { text: "Preview infrastructure drift with Terraform", hint: "terraform plan", match: (cmd) => /^terraform\s+plan/.test(cmd) },
        ],
      },
      {
        id: "devops-lab-2",
        title: "Kubernetes Rollout & Rollback",
        duration: "20 min",
        steps: [
          { text: "List active pods in the cluster", hint: "kubectl get pods", match: (cmd) => /^kubectl\s+get\s+pods/.test(cmd) },
          { text: "Check logs from the failing canary pod", hint: "kubectl logs web-7d9f8c-x2k9p", match: (cmd) => /^kubectl\s+logs\b/.test(cmd) },
          { text: "Roll back the deployment to the previous healthy revision", hint: "kubectl rollout undo deployment/web", match: (cmd) => /^kubectl\s+rollout\s+undo/.test(cmd) },
        ],
      },
      {
        id: "devops-lab-3",
        title: "Structured Logs & Observability",
        duration: "15 min",
        steps: [
          { text: "Filter error entries in `app.log` using grep", hint: "grep ERROR app.log", match: (cmd) => /^grep\b/.test(cmd) },
          { text: "Inspect Kubernetes services and cluster endpoints", hint: "kubectl get svc", match: (cmd) => /^kubectl\s+get\s+svc/.test(cmd) },
          { text: "Verify the live endpoint returns HTTP 200", hint: "curl -I https://api.learnwise.cloud", match: (cmd) => /^curl\b/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(user, {
        "ci.yml": file(
          "name: CI\non: [push, pull_request]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm test\n      - run: npm run build\n"
        ),
        "app.log": file(
          '{"level":"INFO","reqId":"a10","latencyMs":24,"path":"/api/health"}\n{"level":"ERROR","reqId":"a11","latencyMs":812,"path":"/api/checkout","msg":"DB timeout"}\n{"level":"INFO","reqId":"a12","latencyMs":19,"path":"/api/health"}\n'
        ),
      }),
      k8s: {
        rolledBack: false,
      },
    }),
  },

  "Linux administration": {
    specs: "Ubuntu 24.04 LTS · Admin Shell",
    quickCommands: ["systemctl status nginx", "journalctl -u nginx", "df -h", "ps aux", "chmod 750 deploy.sh"],
    labs: [
      {
        id: "linux-lab-1",
        title: "Users, Groups & Permissions",
        duration: "15 min",
        steps: [
          { text: "List files with detailed permission flags", hint: "ls -la", match: (cmd) => /^ls\s+.*l/.test(cmd) },
          { text: "Create a new `devops` group", hint: "groupadd devops", match: (cmd) => /^groupadd\b/.test(cmd) },
          { text: "Update `deploy.sh` permissions to `750`", hint: "chmod 750 deploy.sh", match: (cmd) => /^chmod\s+750\b/.test(cmd) },
        ],
      },
      {
        id: "linux-lab-2",
        title: "Systemd Services & Journal Logs",
        duration: "15 min",
        steps: [
          { text: "Check the status of the `nginx` systemd service", hint: "systemctl status nginx", match: (cmd) => /^systemctl\s+status\b/.test(cmd) },
          { text: "Start the stopped `worker` service", hint: "systemctl start worker", match: (cmd) => /^systemctl\s+(start|restart)\b/.test(cmd) },
          { text: "Inspect recent journal entries for nginx", hint: "journalctl -u nginx", match: (cmd) => /^journalctl\b/.test(cmd) },
        ],
      },
      {
        id: "linux-lab-3",
        title: "Disk, Memory & Process Monitoring",
        duration: "15 min",
        steps: [
          { text: "Check mounted filesystem disk space", hint: "df -h", match: (cmd) => /^df\b/.test(cmd) },
          { text: "Inspect memory usage in human-readable units", hint: "free -h", match: (cmd) => /^free\b/.test(cmd) },
          { text: "List running system processes", hint: "ps aux", match: (cmd) => /^ps\b/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(user, {
        "deploy.sh": file("#!/usr/bin/env bash\nset -e\necho 'Deploying Learnwise release...'\n", "-rw-r--r--"),
        "notes.txt": file("Checklist:\n- Audit /var/log disk usage\n- Restart worker.service after config update\n"),
      }),
      services: {
        nginx: { active: true, enabled: true, pid: 1042, memory: "18.4M" },
        worker: { active: false, enabled: false, pid: null, memory: "0B" },
        ssh: { active: true, enabled: true, pid: 812, memory: "6.2M" },
      },
      groups: [user, "sudo", "adm"],
    }),
  },

  Computing: {
    specs: "Ubuntu 24.04 · Python 3.12 & SysTools",
    quickCommands: ["ls -la", "python3 search.py", "python3 threads.py", "lscpu", "free -h"],
    labs: [
      {
        id: "comp-lab-1",
        title: "Binary Search Complexity",
        duration: "15 min",
        steps: [
          { text: "Read `search.py` to inspect the binary search implementation", hint: "cat search.py", match: (cmd) => /cat\s+.*search\.py/.test(cmd) },
          { text: "Run the benchmark script with Python", hint: "python3 search.py", match: (cmd) => /^python3?\s+.*search\.py/.test(cmd) },
          { text: "Inspect CPU architecture and cache sizes", hint: "lscpu", match: (cmd) => /^lscpu\b/.test(cmd) },
        ],
      },
      {
        id: "comp-lab-2",
        title: "Threads, Locks & Memory",
        duration: "15 min",
        steps: [
          { text: "Run the thread safety demo (`threads.py`)", hint: "python3 threads.py", match: (cmd) => /^python3?\s+.*threads\.py/.test(cmd) },
          { text: "Inspect RAM & swap usage", hint: "free -h", match: (cmd) => /^free\b/.test(cmd) },
          { text: "View active processes and CPU load", hint: "ps aux", match: (cmd) => /^ps\b/.test(cmd) },
        ],
      },
      {
        id: "comp-lab-3",
        title: "Hash Table Collision Trace",
        duration: "15 min",
        steps: [
          { text: "Inspect `hashmap.py`", hint: "cat hashmap.py", match: (cmd) => /cat\s+.*hashmap\.py/.test(cmd) },
          { text: "Run `hashmap.py` to see bucket chaining in action", hint: "python3 hashmap.py", match: (cmd) => /^python3?\s+.*hashmap\.py/.test(cmd) },
          { text: "Count the lines of code in `hashmap.py`", hint: "wc -l hashmap.py", match: (cmd) => /^wc\b/.test(cmd) },
        ],
      },
    ],
    seed: (user) => ({
      fs: createBaseFs(user, {
        "search.py": file(
          "def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    steps = 0\n    while lo <= hi:\n        steps += 1\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid, steps\n        if arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1, steps\n"
        ),
        "threads.py": file(
          "import threading\ncounter = 0\nlock = threading.Lock()\n# Without lock: race condition causes lost increments\n# With lock: final counter is guaranteed 200000\n"
        ),
        "hashmap.py": file(
          "buckets = [[] for _ in range(8)]\nfor key in ['tcp', 'udp', 'dns', 'arp', 'tls', 'ssh']:\n    idx = sum(ord(c) for c in key) % 8\n    buckets[idx].append(key)\n"
        ),
      }),
    }),
  },
};

export function getModuleVmConfig(moduleName) {
  return (
    MODULE_VM_CONFIG[moduleName] || {
      specs: "Ubuntu 24.04 LTS · Learnwise Sandbox",
      quickCommands: ["help", "ls -la", "uname -a", "df -h"],
      labs: [
        {
          id: "gen-lab-1",
          title: `${moduleName} Interactive Shell`,
          duration: "15 min",
          steps: [
            { text: "List the files in your home directory", hint: "ls -la", match: (cmd) => /^ls\b/.test(cmd) },
            { text: "Read README.txt", hint: "cat README.txt", match: (cmd) => /^cat\b/.test(cmd) },
            { text: "Check system information", hint: "uname -a", match: (cmd) => /^uname\b/.test(cmd) },
          ],
        },
      ],
      seed: (user) => ({ fs: createBaseFs(user) }),
    }
  );
}

export function createVmState(moduleName, studentName) {
  const user = sanitizeUser(studentName);
  const host = `learnwise-${moduleSlug(moduleName)}`;
  const home = `/home/${user}`;
  const config = getModuleVmConfig(moduleName);
  const seeded = config.seed(user);

  return {
    moduleName,
    user,
    host,
    home,
    cwd: home,
    fs: seeded.fs,
    docker: seeded.docker || { images: [], containers: [], volumes: [], networks: [] },
    cloud: seeded.cloud || { buckets: [], instances: [], tfApplied: false },
    k8s: seeded.k8s || { rolledBack: false },
    services: seeded.services || {
      nginx: { active: true, enabled: true, pid: 1042, memory: "18.4M" },
      ssh: { active: true, enabled: true, pid: 812, memory: "6.2M" },
    },
    groups: seeded.groups || [user, "sudo"],
    history: [],
  };
}

export function getPromptLabel(vm) {
  return `${vm.user}@${vm.host}:${formatCwd(vm.cwd, vm.home)}$`;
}

// ---------------- Command Execution Engine ----------------

function runSingleCommand(vm, rawCmd, stdin = "") {
  const tokens = parseArgs(rawCmd);
  if (tokens.length === 0) return { output: "", tone: "normal" };

  const [cmd, ...args] = tokens;
  const sub = args[0] || "";

  switch (cmd) {
    case "help": {
      const config = getModuleVmConfig(vm.moduleName);
      return {
        output: [
          `Core Linux shell:`,
          `  ls [-la]   cd <dir>   pwd   cat <file>   mkdir <dir>   touch <file>`,
          `  rm <file>  echo "txt" > file   grep <pat> <file>   wc -l <file>`,
          `  chmod <mode> <file>   whoami   uname -a   df -h   free -h   ps aux   clear`,
          ``,
          `${vm.moduleName} quick commands:`,
          `  ${config.quickCommands.join("   |   ")}`,
        ].join("\n"),
        tone: "info",
      };
    }

    case "clear":
      return { clear: true, output: "" };

    case "pwd":
      return { output: vm.cwd };

    case "whoami":
      return { output: vm.user };

    case "hostname":
      return { output: vm.host };

    case "id":
      return {
        output: `uid=1000(${vm.user}) gid=1000(${vm.user}) groups=${vm.groups.map((g, i) => `${1000 + i}(${g})`).join(",")}`,
      };

    case "uname":
      return {
        output:
          args.includes("-a")
            ? `Linux ${vm.host} 6.8.0-49-generic #49-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`
            : "Linux",
      };

    case "uptime":
      return { output: " 13:04:12 up 2:18,  1 user,  load average: 0.14, 0.11, 0.08" };

    case "date":
      return { output: new Date().toUTCString() };

    case "env":
      return {
        output: [
          `USER=${vm.user}`,
          `HOME=${vm.home}`,
          `PWD=${vm.cwd}`,
          `SHELL=/bin/bash`,
          `LEARNWISE_MODULE=${vm.moduleName}`,
        ].join("\n"),
      };

    case "history":
      return {
        output: vm.history.map((h, i) => `  ${String(i + 1).padStart(2, " ")}  ${h}`).join("\n"),
      };

    case "ls": {
      const flags = args.filter((a) => a.startsWith("-")).join("");
      const showLong = flags.includes("l");
      const showAll = flags.includes("a");
      const targetArg = args.find((a) => !a.startsWith("-"));
      const targetPath = resolvePath(vm.cwd, targetArg || ".", vm.home);
      const node = getNode(vm.fs, targetPath);

      if (!node) {
        return { output: `ls: cannot access '${targetArg}': No such file or directory`, tone: "error" };
      }
      if (node.type === "file") {
        return { output: showLong ? `${node.perms} 1 ${vm.user} ${vm.user} ${node.content.length} May 12 13:00 ${targetArg}` : targetArg };
      }

      const names = Object.keys(node.children).sort();
      const entries = showAll ? [".", "..", ...names] : names;
      if (!showLong) {
        return {
          output: entries
            .map((name) => {
              if (name === "." || name === "..") return `${name}/`;
              return node.children[name].type === "dir" ? `${name}/` : name;
            })
            .join("   "),
        };
      }

      const lines = [`total ${entries.length * 4}`];
      for (const name of entries) {
        if (name === "." || name === "..") {
          lines.push(`drwxr-xr-x 2 ${vm.user} ${vm.user}  4096 May 12 13:00 ${name}`);
        } else {
          const child = node.children[name];
          const size = child.type === "dir" ? 4096 : child.content.length;
          const suffix = child.type === "dir" ? "/" : "";
          lines.push(`${child.perms} 1 ${vm.user} ${vm.user} ${String(size).padStart(5, " ")} May 12 13:00 ${name}${suffix}`);
        }
      }
      return { output: lines.join("\n") };
    }

    case "cd": {
      const target = resolvePath(vm.cwd, args[0] || "~", vm.home);
      const node = getNode(vm.fs, target);
      if (!node) return { output: `bash: cd: ${args[0]}: No such file or directory`, tone: "error" };
      if (node.type !== "dir") return { output: `bash: cd: ${args[0]}: Not a directory`, tone: "error" };
      vm.cwd = target;
      return { output: "" };
    }

    case "cat": {
      if (!args[0] && stdin) return { output: stdin };
      if (!args[0]) return { output: "cat: missing file operand", tone: "error" };
      const target = resolvePath(vm.cwd, args[0], vm.home);
      const node = getNode(vm.fs, target);
      if (!node) return { output: `cat: ${args[0]}: No such file or directory`, tone: "error" };
      if (node.type === "dir") return { output: `cat: ${args[0]}: Is a directory`, tone: "error" };
      return { output: node.content.replace(/\n$/, "") };
    }

    case "head":
    case "tail": {
      let n = 10;
      const nIdx = args.indexOf("-n");
      if (nIdx !== -1 && args[nIdx + 1]) n = Math.max(1, Number(args[nIdx + 1]) || 10);
      const fileArg = args.find((a, i) => !a.startsWith("-") && i !== nIdx + 1);
      let text = stdin;
      if (fileArg) {
        const node = getNode(vm.fs, resolvePath(vm.cwd, fileArg, vm.home));
        if (!node || node.type !== "file") return { output: `${cmd}: cannot open '${fileArg}'`, tone: "error" };
        text = node.content;
      }
      const lines = text.replace(/\n$/, "").split("\n");
      return { output: (cmd === "head" ? lines.slice(0, n) : lines.slice(-n)).join("\n") };
    }

    case "mkdir": {
      const dirArg = args.find((a) => !a.startsWith("-"));
      if (!dirArg) return { output: "mkdir: missing operand", tone: "error" };
      const target = resolvePath(vm.cwd, dirArg, vm.home);
      const { parent, name } = getParentAndName(vm.fs, target);
      if (!parent || parent.type !== "dir") return { output: `mkdir: cannot create directory '${dirArg}': No such file or directory`, tone: "error" };
      if (parent.children[name]) return { output: `mkdir: cannot create directory '${dirArg}': File exists`, tone: "error" };
      parent.children[name] = dir();
      return { output: "" };
    }

    case "touch": {
      if (!args[0]) return { output: "touch: missing file operand", tone: "error" };
      const target = resolvePath(vm.cwd, args[0], vm.home);
      const { parent, name } = getParentAndName(vm.fs, target);
      if (!parent || parent.type !== "dir") return { output: `touch: cannot touch '${args[0]}': No such file or directory`, tone: "error" };
      if (!parent.children[name]) parent.children[name] = file("");
      return { output: "" };
    }

    case "rm": {
      const targetArg = args.find((a) => !a.startsWith("-"));
      if (!targetArg) return { output: "rm: missing operand", tone: "error" };
      const recursive = args.some((a) => a.startsWith("-") && (a.includes("r") || a.includes("R")));
      const target = resolvePath(vm.cwd, targetArg, vm.home);
      const { parent, name } = getParentAndName(vm.fs, target);
      if (!parent || !parent.children[name]) return { output: `rm: cannot remove '${targetArg}': No such file or directory`, tone: "error" };
      if (parent.children[name].type === "dir" && !recursive) {
        return { output: `rm: cannot remove '${targetArg}': Is a directory (use -r)`, tone: "error" };
      }
      delete parent.children[name];
      return { output: "" };
    }

    case "echo":
      return { output: args.join(" ") };

    case "grep": {
      const pattern = args.find((a) => !a.startsWith("-"));
      const fileArg = args.filter((a) => !a.startsWith("-"))[1];
      if (!pattern) return { output: "usage: grep <pattern> [file]", tone: "error" };
      let text = stdin;
      if (fileArg) {
        const node = getNode(vm.fs, resolvePath(vm.cwd, fileArg, vm.home));
        if (!node || node.type !== "file") return { output: `grep: ${fileArg}: No such file or directory`, tone: "error" };
        text = node.content;
      }
      const ignoreCase = args.includes("-i");
      const re = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ignoreCase ? "i" : "");
      const matched = text.split("\n").filter((line) => line && re.test(line));
      return { output: matched.join("\n") };
    }

    case "wc": {
      const fileArg = args.find((a) => !a.startsWith("-"));
      let text = stdin;
      if (fileArg) {
        const node = getNode(vm.fs, resolvePath(vm.cwd, fileArg, vm.home));
        if (!node || node.type !== "file") return { output: `wc: ${fileArg}: No such file or directory`, tone: "error" };
        text = node.content;
      }
      const lines = text ? text.replace(/\n$/, "").split("\n").length : 0;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const bytes = text.length;
      if (args.includes("-l")) return { output: `${lines}${fileArg ? " " + fileArg : ""}` };
      return { output: ` ${lines}  ${words} ${bytes}${fileArg ? " " + fileArg : ""}` };
    }

    case "chmod": {
      const [mode, fileArg] = args;
      if (!mode || !fileArg) return { output: "usage: chmod <mode> <file>", tone: "error" };
      const node = getNode(vm.fs, resolvePath(vm.cwd, fileArg, vm.home));
      if (!node) return { output: `chmod: cannot access '${fileArg}': No such file or directory`, tone: "error" };
      const mapOctal = (d) =>
        `${Number(d) & 4 ? "r" : "-"}${Number(d) & 2 ? "w" : "-"}${Number(d) & 1 ? "x" : "-"}`;
      if (/^[0-7]{3,4}$/.test(mode)) {
        const m = mode.slice(-3);
        node.perms = `${node.type === "dir" ? "d" : "-"}${mapOctal(m[0])}${mapOctal(m[1])}${mapOctal(m[2])}`;
      }
      return { output: `mode of '${fileArg}' changed to ${mode} (${node.perms})`, tone: "success" };
    }

    case "groupadd": {
      if (!args[0]) return { output: "usage: groupadd <group_name>", tone: "error" };
      if (!vm.groups.includes(args[0])) vm.groups.push(args[0]);
      return { output: `Group '${args[0]}' created (gid=${1000 + vm.groups.length}).`, tone: "success" };
    }

    case "df":
      return {
        output: [
          "Filesystem      Size  Used Avail Use% Mounted on",
          "/dev/vda1        32G  7.4G   23G  25% /",
          "tmpfs           2.0G     0  2.0G   0% /dev/shm",
          "/dev/vdb1        16G  2.1G   14G  14% /var/lib/docker",
        ].join("\n"),
      };

    case "du":
      return {
        output: ["4.0K\t./README.txt", "12K\t./", "48M\t/var/log"].join("\n"),
      };

    case "free":
      return {
        output: [
          "               total        used        free      shared  buff/cache   available",
          "Mem:           3.8Gi       742Mi       2.1Gi        16Mi       980Mi       2.9Gi",
          "Swap:          1.0Gi          0B       1.0Gi",
        ].join("\n"),
      };

    case "lscpu":
      return {
        output: [
          "Architecture:        x86_64",
          "CPU(s):              2",
          "Model name:          Learnwise Virtual CPU @ 2.80GHz",
          "L1d cache:           64 KiB",
          "L2 cache:            1 MiB",
          "L3 cache:            16 MiB",
        ].join("\n"),
      };

    case "ps":
      return {
        output: [
          "USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND",
          "root         1  0.0  0.2 168420 11200 ?        Ss   10:45   0:01 /sbin/init",
          "root       812  0.0  0.1  15420  6200 ?        Ss   10:45   0:00 sshd: /usr/sbin/sshd",
          "www-data  1042  0.1  0.4  55312 18400 ?        S    10:45   0:02 nginx: worker process",
          `${vm.user.padEnd(9, " ")} 1408  0.0  0.1  10240  4120 pts/0    Ss   12:55   0:00 -bash`,
        ].join("\n"),
      };

    case "top":
      return {
        output: [
          "top - 13:04:18 up 2:18,  1 user,  load average: 0.14, 0.11, 0.08",
          "Tasks:  42 total,   1 running,  41 sleeping,   0 stopped,   0 zombie",
          "%Cpu(s):  2.1 us,  0.8 sy,  0.0 ni, 97.0 id,  0.1 wa",
          "MiB Mem :   3920.0 total,   2180.4 free,    742.2 used,    997.4 buff/cache",
        ].join("\n"),
      };

    // ---------------- Datacom / Networking ----------------
    case "ip":
      if (sub === "a" || sub === "addr" || sub === "address") {
        return {
          output: [
            "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN",
            "    inet 127.0.0.1/8 scope host lo",
            "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP",
            "    link/ether 52:54:00:a1:2c:09 brd ff:ff:ff:ff:ff:ff",
            "    inet 10.0.1.15/24 brd 10.0.1.255 scope global eth0",
          ].join("\n"),
        };
      }
      if (sub === "r" || sub === "route") {
        return {
          output: [
            "default via 10.0.1.1 dev eth0 proto static",
            "10.0.1.0/24 dev eth0 proto kernel scope link src 10.0.1.15",
            "172.17.0.0/16 dev docker0 proto kernel scope link src 172.17.0.1",
          ].join("\n"),
        };
      }
      return { output: "Usage: ip [addr | route]", tone: "info" };

    case "ping": {
      const host = args.find((a) => !a.startsWith("-"));
      if (!host) return { output: "usage: ping <host>", tone: "error" };
      const ip = host === "localhost" ? "127.0.0.1" : /^\d+\./.test(host) ? host : "10.0.1.1";
      return {
        output: [
          `PING ${host} (${ip}) 56(84) bytes of data.`,
          `64 bytes from ${ip}: icmp_seq=1 ttl=64 time=0.84 ms`,
          `64 bytes from ${ip}: icmp_seq=2 ttl=64 time=0.79 ms`,
          `64 bytes from ${ip}: icmp_seq=3 ttl=64 time=0.82 ms`,
          `64 bytes from ${ip}: icmp_seq=4 ttl=64 time=0.77 ms`,
          `--- ${host} ping statistics ---`,
          `4 packets transmitted, 4 received, 0% packet loss, rtt avg = 0.805 ms`,
        ].join("\n"),
        tone: "success",
      };
    }

    case "traceroute": {
      const host = args[0] || "8.8.8.8";
      return {
        output: [
          `traceroute to ${host}, 30 hops max, 60 byte packets`,
          ` 1  gateway.lab (10.0.1.1)  0.812 ms  0.744 ms  0.710 ms`,
          ` 2  core-rtr-01.campus (172.16.0.1)  2.140 ms  2.091 ms  2.033 ms`,
          ` 3  isp-edge.net (198.51.100.1)  8.420 ms  8.311 ms  8.295 ms`,
          ` 4  ${host}  14.210 ms  14.104 ms  13.988 ms`,
        ].join("\n"),
      };
    }

    case "arp":
      return {
        output: [
          "gateway.lab (10.0.1.1) at 52:54:00:00:00:01 [ether] on eth0",
          "app.local (10.0.1.20) at 52:54:00:1a:9b:20 [ether] on eth0",
          "switch-01.lab (10.0.1.2) at 52:54:00:00:00:02 [ether] on eth0",
        ].join("\n"),
      };

    case "nslookup":
    case "dig": {
      const domain = args[0] || "app.local";
      return {
        output: [`Server:\t\t1.1.1.1`, `Address:\t1.1.1.1#53`, ``, `Name:\t${domain}`, `Address: 10.0.1.20`].join("\n"),
      };
    }

    case "ss":
    case "netstat":
      return {
        output: [
          "Netid  State   Local Address:Port   Peer Address:Port   Process",
          "tcp    LISTEN  0.0.0.0:22           0.0.0.0:*           sshd",
          "tcp    LISTEN  0.0.0.0:80           0.0.0.0:*           nginx",
          "tcp    LISTEN  127.0.0.1:5432       0.0.0.0:*           postgres",
        ].join("\n"),
      };

    case "show":
      if (sub === "vlan") {
        return {
          output: [
            "VLAN  Name       Status    Ports",
            "----  ---------  --------  -----------------------",
            "1     default    active    Gi0/21-23",
            "10    Students   active    Gi0/1-12",
            "20    Admin      active    Gi0/13-20",
            "Trunk: Gi0/24 (802.1Q, allowed VLANs: 10,20)",
          ].join("\n"),
        };
      }
      return { output: "Try: show vlan", tone: "info" };

    case "subnet": {
      if (!args[0]) return { output: "usage: subnet <ip/prefix>  (e.g. subnet 192.168.10.0/26)", tone: "info" };
      const res = computeSubnet(args[0]);
      if (!res) return { output: `subnet: invalid CIDR '${args[0]}'`, tone: "error" };
      return { output: res, tone: "success" };
    }

    // ---------------- Docker ----------------
    case "docker": {
      if (sub === "--version" || sub === "-v") {
        return { output: "Docker version 27.5.1, build 9f9e405" };
      }
      if (sub === "images") {
        const rows = ["REPOSITORY       TAG         IMAGE ID       CREATED       SIZE"];
        for (const img of vm.docker.images) {
          rows.push(
            `${img.repo.padEnd(16)} ${img.tag.padEnd(11)} ${img.id.padEnd(14)} ${img.created.padEnd(13)} ${img.size}`
          );
        }
        return { output: rows.join("\n") };
      }
      if (sub === "ps") {
        const showAll = args.includes("-a") || args.includes("--all");
        const list = showAll ? vm.docker.containers : vm.docker.containers.filter((c) => c.running);
        const rows = ["CONTAINER ID   IMAGE            STATUS                      NAMES"];
        for (const c of list) {
          rows.push(`${c.id.slice(0, 12).padEnd(14)} ${c.image.padEnd(16)} ${c.status.padEnd(27)} ${c.name}`);
        }
        return { output: rows.join("\n") };
      }
      if (sub === "build") {
        const tIdx = args.indexOf("-t");
        const tagSpec = tIdx !== -1 && args[tIdx + 1] ? args[tIdx + 1] : "learnwise-app:latest";
        const [repo, tag = "latest"] = tagSpec.split(":");
        const id = Math.random().toString(16).slice(2, 14);
        vm.docker.images = [{ repo, tag, id, created: "Just now", size: "148MB" }, ...vm.docker.images.filter((i) => !(i.repo === repo && i.tag === tag))];
        return {
          output: [
            `[+] Building 2.4s (9/9) FINISHED`,
            ` => [builder 1/4] FROM docker.io/library/node:22-alpine`,
            ` => [builder 2/4] WORKDIR /app`,
            ` => [builder 3/4] RUN npm ci`,
            ` => [builder 4/4] RUN npm run build`,
            ` => [runner  1/2] COPY --from=builder /app/dist ./dist`,
            ` => naming to docker.io/library/${repo}:${tag}   done`,
          ].join("\n"),
          tone: "success",
        };
      }
      if (sub === "run") {
        const nameIdx = args.indexOf("--name");
        const pIdx = args.indexOf("-p");
        const image = args[args.length - 1] || "app:v1";
        const name = nameIdx !== -1 && args[nameIdx + 1] ? args[nameIdx + 1] : `ctr-${Math.random().toString(16).slice(2, 6)}`;
        const port = pIdx !== -1 && args[pIdx + 1] ? `0.0.0.0:${args[pIdx + 1]}/tcp` : "";
        const id = Math.random().toString(16).slice(2, 14);
        vm.docker.containers.unshift({
          id,
          image,
          cmd: '"node dist/server.js"',
          status: "Up 2 seconds",
          ports: port,
          name,
          running: true,
          logs: `[INFO] Container ${name} (${image}) started successfully.\n[INFO] Ready to accept requests.`,
        });
        return { output: `${id}\nContainer '${name}' is now running.`, tone: "success" };
      }
      if (sub === "stop" || sub === "start") {
        const target = args[1];
        const ctr = vm.docker.containers.find((c) => c.name === target || c.id.startsWith(target || "___"));
        if (!ctr) return { output: `Error response from daemon: No such container: ${target || ""}`, tone: "error" };
        ctr.running = sub === "start";
        ctr.status = ctr.running ? "Up 1 second" : "Exited (0) Just now";
        return { output: ctr.name, tone: "success" };
      }
      if (sub === "rm") {
        const target = args.find((a, i) => i > 0 && !a.startsWith("-"));
        const idx = vm.docker.containers.findIndex((c) => c.name === target || c.id.startsWith(target || "___"));
        if (idx === -1) return { output: `Error: No such container: ${target || ""}`, tone: "error" };
        const [removed] = vm.docker.containers.splice(idx, 1);
        return { output: removed.name };
      }
      if (sub === "logs") {
        const target = args[1];
        const ctr = vm.docker.containers.find((c) => c.name === target || c.id.startsWith(target || "___"));
        if (!ctr) return { output: `Error: No such container: ${target || ""}`, tone: "error" };
        return { output: ctr.logs };
      }
      if (sub === "volume" && args[1] === "ls") {
        const rows = ["DRIVER    VOLUME NAME", ...vm.docker.volumes.map((v) => `${v.driver.padEnd(9)} ${v.name}`)];
        return { output: rows.join("\n") };
      }
      if (sub === "network" && args[1] === "ls") {
        const rows = [
          "NETWORK ID     NAME            DRIVER    SCOPE",
          ...vm.docker.networks.map((n) => `${n.id.padEnd(14)} ${n.name.padEnd(15)} ${n.driver.padEnd(9)} ${n.scope}`),
        ];
        return { output: rows.join("\n") };
      }
      if (sub === "compose") {
        const action = args[1];
        if (action === "up") {
          if (!vm.docker.containers.some((c) => c.name === "learnwise-db")) {
            vm.docker.containers.unshift(
              { id: "e301ab92c110", image: "postgres:16-alpine", cmd: '"postgres"', status: "Up 3 seconds", ports: "5432/tcp", name: "learnwise-db", running: true, logs: "database system is ready to accept connections" },
              { id: "d920fe18a441", image: "learnwise/api:latest", cmd: '"node server.js"', status: "Up 2 seconds", ports: "0.0.0.0:3000->3000/tcp", name: "learnwise-api", running: true, logs: "API connected to postgres on port 5432" }
            );
          }
          return {
            output: [
              `[+] Running 3/3`,
              ` ✔ Network learnwise_net   Created`,
              ` ✔ Container learnwise-db  Started`,
              ` ✔ Container learnwise-api Started`,
            ].join("\n"),
            tone: "success",
          };
        }
        if (action === "down") {
          vm.docker.containers = vm.docker.containers.filter((c) => !c.name.startsWith("learnwise-"));
          return { output: "[+] Running 2/2\n ✔ Container learnwise-api Removed\n ✔ Container learnwise-db  Removed" };
        }
        if (action === "ps") {
          return runSingleCommand(vm, "docker ps");
        }
      }
      return {
        output: "Docker commands: ps [-a], images, build -t <tag> ., run -d --name <name> <img|tag>, stop, start, rm, logs <name>, volume ls, network ls, compose up -d / down",
        tone: "info",
      };
    }

    // ---------------- Cloud & Terraform ----------------
    case "aws": {
      if (sub === "s3" && args[1] === "ls") {
        return { output: vm.cloud.buckets.join("\n") };
      }
      if (sub === "s3" && args[1] === "mb" && args[2]) {
        const bucket = args[2].replace(/^s3:\/\//, "");
        vm.cloud.buckets.push(`2026-12-05 13:05:00 ${bucket}`);
        return { output: `make_bucket: ${bucket}`, tone: "success" };
      }
      if (sub === "ec2" && args[1] === "describe-instances") {
        const rows = ["INSTANCE ID        NAME                  TYPE       AZ          STATE     PRIVATE IP"];
        for (const inst of vm.cloud.instances) {
          rows.push(
            `${inst.id.padEnd(18)} ${inst.name.padEnd(21)} ${inst.type.padEnd(10)} ${inst.az.padEnd(11)} ${inst.state.padEnd(9)} ${inst.ip}`
          );
        }
        return { output: rows.join("\n") };
      }
      if (sub === "sts" && args[1] === "get-caller-identity") {
        return {
          output: JSON.stringify(
            { UserId: `AIDA${vm.user.toUpperCase()}LAB`, Account: "482910482910", Arn: `arn:aws:iam::482910482910:user/${vm.user}` },
            null,
            2
          ),
        };
      }
      return { output: "AWS CLI commands: aws s3 ls | aws s3 mb s3://<name> | aws ec2 describe-instances | aws sts get-caller-identity", tone: "info" };
    }

    case "terraform": {
      if (sub === "init") {
        return { output: "Initializing provider plugins...\nTerraform has been successfully initialized!", tone: "success" };
      }
      if (sub === "plan") {
        if (vm.cloud.tfApplied) {
          return { output: "No changes. Your infrastructure matches the configuration.", tone: "success" };
        }
        return {
          output: [
            "Terraform will perform the following actions:",
            "",
            '  # aws_instance.web_az2 will be created',
            '  + resource "aws_instance" "web_az2" {',
            '      + availability_zone = "eu-west-1b"',
            '      + instance_type     = "t3.micro"',
            "    }",
            "",
            "Plan: 1 to add, 0 to change, 0 to destroy.",
          ].join("\n"),
        };
      }
      if (sub === "apply") {
        if (!vm.cloud.tfApplied) {
          vm.cloud.tfApplied = true;
          vm.cloud.instances.push({
            id: "i-0f82c1e9b7741",
            name: "learnwise-web-az2",
            type: "t3.micro",
            az: "eu-west-1b",
            state: "running",
            ip: "10.20.2.19",
          });
        }
        return {
          output: "aws_instance.web_az2: Creating...\naws_instance.web_az2: Creation complete after 4s [id=i-0f82c1e9b7741]\n\nApply complete! Resources: 1 added, 0 changed, 0 destroyed.",
          tone: "success",
        };
      }
      return { output: "Terraform commands: terraform init | terraform plan | terraform apply", tone: "info" };
    }

    // ---------------- Security & HTTP ----------------
    case "curl": {
      const url = args.find((a) => !a.startsWith("-")) || "https://app.local";
      return {
        output: [
          `HTTP/2 200`,
          `server: nginx/1.26.2`,
          `content-type: application/json; charset=utf-8`,
          `strict-transport-security: max-age=31536000; includeSubDomains`,
          `x-content-type-options: nosniff`,
          `x-frame-options: DENY`,
          `x-served-by: ${url}`,
        ].join("\n"),
      };
    }

    case "nmap": {
      const target = args[0] || "localhost";
      return {
        output: [
          `Starting Nmap 7.95 against ${target}`,
          `PORT     STATE SERVICE VERSION`,
          `22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu`,
          `80/tcp   open  http    nginx 1.26.2`,
          `443/tcp  open  https   nginx 1.26.2`,
          `Nmap done: 1 IP address (1 host up) scanned in 0.42 seconds`,
        ].join("\n"),
      };
    }

    case "ufw":
      return {
        output: [
          "Status: active",
          "",
          "To                         Action      From",
          "--                         ------      ----",
          "22/tcp                     ALLOW       Anywhere",
          "80,443/tcp                 ALLOW       Anywhere",
        ].join("\n"),
      };

    case "openssl":
      if (sub === "rand") {
        const bytes = Number(args[2]) || 16;
        let hex = "";
        for (let i = 0; i < bytes * 2; i++) hex += Math.floor(Math.random() * 16).toString(16);
        return { output: hex, tone: "success" };
      }
      return { output: "Try: openssl rand -hex 16", tone: "info" };

    case "sha256sum": {
      if (!args[0]) return { output: "usage: sha256sum <file>", tone: "error" };
      const node = getNode(vm.fs, resolvePath(vm.cwd, args[0], vm.home));
      if (!node || node.type !== "file") return { output: `sha256sum: ${args[0]}: No such file`, tone: "error" };
      let h = 2166136261;
      for (let i = 0; i < node.content.length; i++) h = Math.imul(h ^ node.content.charCodeAt(i), 16777619);
      const digest = (h >>> 0).toString(16).padStart(8, "0").repeat(8);
      return { output: `${digest}  ${args[0]}` };
    }

    // ---------------- DevOps (Git & K8s) ----------------
    case "git":
      if (sub === "status") {
        return { output: "On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean" };
      }
      if (sub === "log") {
        return {
          output: [
            "a83f1c2 (HEAD -> main) feat: add healthcheck endpoint",
            "7c19e04 ci: configure GitHub Actions build workflow",
            "41b02a9 init: scaffold service repository",
          ].join("\n"),
        };
      }
      if (sub === "branch") return { output: "* main\n  staging" };
      return { output: "Git commands: git status | git log | git branch", tone: "info" };

    case "kubectl":
      if (sub === "get" && args[1] === "pods") {
        if (vm.k8s.rolledBack) {
          return {
            output: [
              "NAME                  READY   STATUS    RESTARTS   AGE",
              "web-6b4c2a-9m1kp      1/1     Running   0          12s",
              "web-6b4c2a-4n8tz      1/1     Running   0          10s",
              "api-5c8d1f-p9q2l      1/1     Running   0          3h",
            ].join("\n"),
            tone: "success",
          };
        }
        return {
          output: [
            "NAME                  READY   STATUS             RESTARTS   AGE",
            "web-7d9f8c-x2k9p      0/1     CrashLoopBackOff   4          6m",
            "web-6b4c2a-9m1kp      1/1     Running            0          3h",
            "api-5c8d1f-p9q2l      1/1     Running            0          3h",
          ].join("\n"),
        };
      }
      if (sub === "get" && (args[1] === "svc" || args[1] === "services")) {
        return {
          output: [
            "NAME         TYPE           CLUSTER-IP      PORT(S)        AGE",
            "kubernetes   ClusterIP      10.96.0.1       443/TCP        14d",
            "web          LoadBalancer   10.96.14.22     80:30080/TCP   14d",
            "api          ClusterIP      10.96.22.8      3000/TCP       14d",
          ].join("\n"),
        };
      }
      if (sub === "logs") {
        return {
          output: [
            "[INFO] Starting web server v2.4.0...",
            "[ERROR] Failed to bind port 3000: invalid config value 'TIMEOUT=NaN'",
            "[FATAL] Exiting with status 1",
          ].join("\n"),
          tone: "error",
        };
      }
      if (sub === "rollout" && args[1] === "undo") {
        vm.k8s.rolledBack = true;
        return { output: "deployment.apps/web rolled back to revision 3\nAll pods are now Running.", tone: "success" };
      }
      return { output: "kubectl commands: get pods | get svc | logs <pod> | rollout undo deployment/web", tone: "info" };

    // ---------------- Linux Systemd ----------------
    case "systemctl": {
      const action = args[0];
      const svcName = (args[1] || "nginx").replace(/\.service$/, "");
      const svc = vm.services[svcName];
      if (!svc) return { output: `Unit ${svcName}.service could not be found.`, tone: "error" };
      if (action === "status") {
        return {
          output: [
            `● ${svcName}.service - Learnwise ${svcName} daemon`,
            `     Loaded: loaded (/lib/systemd/system/${svcName}.service; ${svc.enabled ? "enabled" : "disabled"})`,
            `     Active: ${svc.active ? "active (running)" : "inactive (dead)"}`,
            `   Main PID: ${svc.pid || "-"}`,
            `     Memory: ${svc.memory}`,
          ].join("\n"),
          tone: svc.active ? "success" : "normal",
        };
      }
      if (action === "start" || action === "restart") {
        svc.active = true;
        svc.pid = svc.pid || 1840;
        svc.memory = svc.memory === "0B" ? "14.2M" : svc.memory;
        return { output: `Started ${svcName}.service.`, tone: "success" };
      }
      if (action === "stop") {
        svc.active = false;
        svc.pid = null;
        return { output: `Stopped ${svcName}.service.` };
      }
      if (action === "enable") {
        svc.enabled = true;
        return { output: `Created symlink for ${svcName}.service.`, tone: "success" };
      }
      return { output: "systemctl commands: status | start | stop | restart | enable <service>", tone: "info" };
    }

    case "journalctl":
      return {
        output: [
          "May 12 12:58:01 vm nginx[1042]: Starting high performance web server...",
          "May 12 12:58:01 vm systemd[1]: Started nginx.service.",
          "May 12 13:01:14 vm nginx[1042]: 10.0.1.15 GET /status 200 1.2ms",
        ].join("\n"),
      };

    // ---------------- Computing (Python runner) ----------------
    case "python":
    case "python3": {
      const script = args[0];
      if (!script) return { output: "Python 3.12.3 — pass a script file, e.g. `python3 search.py`", tone: "info" };
      if (script.includes("search.py")) {
        return {
          output: [
            "Dataset size : 1,000,000 sorted integers",
            "Target value : 784,210",
            "Found index  : 784210",
            "Comparisons  : 19  (O(log₂ n) ≈ 20 vs. O(n) linear scan)",
          ].join("\n"),
          tone: "success",
        };
      }
      if (script.includes("threads.py")) {
        return {
          output: [
            "Running 2 threads × 100,000 increments...",
            "Without Lock : 147,832 (race condition!)",
            "With Lock    : 200,000 (exact & thread-safe)",
          ].join("\n"),
          tone: "success",
        };
      }
      if (script.includes("hashmap.py")) {
        return {
          output: [
            "Bucket 0: ['arp']",
            "Bucket 2: ['tcp', 'dns']  <- collision resolved via chaining",
            "Bucket 4: ['udp', 'ssh']  <- collision resolved via chaining",
            "Bucket 5: ['tls']",
            "Load factor: 6 / 8 = 0.75",
          ].join("\n"),
          tone: "success",
        };
      }
      return { output: `python3: can't open file '${script}': No such file or directory`, tone: "error" };
    }

    default:
      return {
        output: `bash: ${cmd}: command not found (type 'help' to see available commands)`,
        tone: "error",
      };
  }
}

export function executeVmCommand(prevVm, rawLine) {
  const trimmed = rawLine.trim();
  const vm = clone(prevVm);
  if (!trimmed) return { vm, output: "", tone: "normal", clear: false };

  vm.history.push(trimmed);

  // Support simple output redirection: `cmd > file` or `cmd >> file`
  let redirectMode = null;
  let redirectFile = null;
  let commandPart = trimmed;

  const appendMatch = /^(.*?)\s*>>\s*([^\s]+)$/.exec(trimmed);
  const writeMatch = !appendMatch && /^(.*?)\s*>\s*([^\s]+)$/.exec(trimmed);
  if (appendMatch) {
    commandPart = appendMatch[1].trim();
    redirectMode = "append";
    redirectFile = appendMatch[2];
  } else if (writeMatch) {
    commandPart = writeMatch[1].trim();
    redirectMode = "write";
    redirectFile = writeMatch[2];
  }

  // Support simple pipes: `cmd1 | cmd2`
  const segments = commandPart.split("|").map((s) => s.trim()).filter(Boolean);
  let lastResult = { output: "", tone: "normal", clear: false };

  for (const seg of segments) {
    lastResult = runSingleCommand(vm, seg, lastResult.output);
    if (lastResult.clear) return { vm, output: "", tone: "normal", clear: true };
    if (lastResult.tone === "error") break;
  }

  if (redirectMode && redirectFile && lastResult.tone !== "error") {
    const abs = resolvePath(vm.cwd, redirectFile, vm.home);
    const { parent, name } = getParentAndName(vm.fs, abs);
    if (!parent || parent.type !== "dir") {
      return { vm, output: `bash: ${redirectFile}: No such file or directory`, tone: "error", clear: false };
    }
    const existing = parent.children[name]?.type === "file" ? parent.children[name].content : "";
    const nextContent = redirectMode === "append" ? `${existing}${lastResult.output}\n` : `${lastResult.output}\n`;
    parent.children[name] = file(nextContent);
    return { vm, output: "", tone: "normal", clear: false };
  }

  return { vm, output: lastResult.output || "", tone: lastResult.tone || "normal", clear: false };
}

export function getAutocomplete(vm, input) {
  const parts = input.split(" ");
  const knownCommands = [
    "help", "ls", "cd", "pwd", "cat", "mkdir", "touch", "rm", "echo", "grep", "wc",
    "chmod", "groupadd", "whoami", "hostname", "id", "uname", "uptime", "date", "df",
    "du", "free", "lscpu", "ps", "top", "env", "history", "clear", "ip", "ping",
    "traceroute", "arp", "nslookup", "ss", "show", "subnet", "docker", "aws",
    "terraform", "curl", "nmap", "ufw", "openssl", "sha256sum", "git", "kubectl",
    "systemctl", "journalctl", "python3",
  ];

  if (parts.length <= 1) {
    const prefix = parts[0] || "";
    if (!prefix) return input;
    const match = knownCommands.find((c) => c.startsWith(prefix));
    return match ? `${match} ` : input;
  }

  const last = parts[parts.length - 1];
  const cwdNode = getNode(vm.fs, vm.cwd);
  if (!cwdNode || cwdNode.type !== "dir") return input;
  const match = Object.keys(cwdNode.children).find((name) => name.startsWith(last));
  if (!match) return input;
  parts[parts.length - 1] = cwdNode.children[match].type === "dir" ? `${match}/` : match;
  return parts.join(" ");
}
