export const QUIZZES_BY_MODULE = {
  Datacom: {
    moduleId: "MOD-DATACOM-101",
    domain: "Networking · Routing, Switching & Protocols",
    questions: [
      {
        id: "datacom-1",
        question: "At which layer of the OSI model do routers operate to forward packets between networks?",
        options: ["Layer 1 (Physical)", "Layer 2 (Data Link)", "Layer 3 (Network)", "Layer 4 (Transport)"],
        answer: 2,
        explanation: "Routers inspect logical IP addresses and make forwarding decisions at Layer 3 (Network layer).",
      },
      {
        id: "datacom-2",
        question: "What is the main difference between TCP and UDP?",
        options: [
          "TCP is connection-oriented and guarantees delivery; UDP is connectionless and faster",
          "UDP encrypts traffic by default; TCP does not",
          "TCP works only on LANs; UDP works only on WANs",
          "UDP uses IP addresses; TCP uses MAC addresses",
        ],
        answer: 0,
        explanation: "TCP uses a three-way handshake, acknowledgments, and retransmissions, while UDP sends datagrams without connection overhead.",
      },
      {
        id: "datacom-3",
        question: "Which protocol resolves an IPv4 address to a MAC address on a local Ethernet network?",
        options: ["DNS", "DHCP", "ARP", "ICMP"],
        answer: 2,
        explanation: "ARP (Address Resolution Protocol) maps a known Layer 3 IPv4 address to a Layer 2 MAC address.",
      },
      {
        id: "datacom-4",
        question: "In subnetting, how many usable host addresses are available in a /24 IPv4 subnet?",
        options: ["254", "255", "256", "128"],
        answer: 0,
        explanation: "A /24 subnet has 2⁸ = 256 addresses; subtracting the network and broadcast addresses leaves 254 usable host IPs.",
      },
    ],
  },
  Security: {
    moduleId: "MOD-SEC-102",
    domain: "Cybersecurity · Defense, Auth & Cryptography",
    questions: [
      {
        id: "sec-1",
        question: "What does the CIA triad stand for in information security?",
        options: [
          "Control, Inspection, Auditing",
          "Confidentiality, Integrity, Availability",
          "Cryptography, Identity, Access",
          "Compliance, Isolation, Authentication",
        ],
        answer: 1,
        explanation: "The CIA triad—Confidentiality, Integrity, and Availability—is the foundational model for security policies.",
      },
      {
        id: "sec-2",
        question: "Which practice best protects a web application against SQL Injection?",
        options: [
          "Hiding database error messages only",
          "Using parameterized queries (prepared statements)",
          "Encoding URLs in Base64",
          "Disabling HTTPS on internal routes",
        ],
        answer: 1,
        explanation: "Parameterized queries separate SQL code from user-supplied data so input cannot alter query structure.",
      },
      {
        id: "sec-3",
        question: "What is the difference between authentication and authorization?",
        options: [
          "Authentication verifies who you are; authorization checks what you are allowed to do",
          "Authorization verifies your password; authentication assigns roles",
          "They are identical terms in OAuth 2.0",
          "Authentication only applies to APIs; authorization only applies to databases",
        ],
        answer: 0,
        explanation: "Authentication confirms identity (AuthN), while authorization enforces permissions and access rights (AuthZ).",
      },
      {
        id: "sec-4",
        question: "Why should passwords be stored using a salted adaptive hash (such as bcrypt or Argon2) instead of plain SHA-256?",
        options: [
          "Salted adaptive hashes are reversible for password recovery",
          "Salting prevents rainbow table attacks and adaptive cost slows down brute-force cracking",
          "SHA-256 cannot hash strings longer than 8 characters",
          "Adaptive hashes compress passwords to save disk space",
        ],
        answer: 1,
        explanation: "Unique salts defeat precomputed rainbow tables, and slow key-derivation functions resist GPU brute-force attacks.",
      },
    ],
  },
  "Cloud service": {
    moduleId: "MOD-CLOUD-103",
    domain: "Cloud · IaaS, PaaS, SaaS & Architecture",
    questions: [
      {
        id: "cloud-1",
        question: "Which cloud service model gives you managed runtime and deployment without managing the underlying OS or servers?",
        options: ["IaaS", "PaaS", "SaaS", "On-premises"],
        answer: 1,
        explanation: "PaaS (Platform as a Service) abstracts servers, OS patching, and runtime management so you focus on your app.",
      },
      {
        id: "cloud-2",
        question: "What is the primary purpose of deploying an application across multiple Availability Zones (AZs)?",
        options: [
          "To eliminate the need for DNS",
          "To achieve high availability and fault tolerance if one data center fails",
          "To reduce storage encryption overhead",
          "To avoid using load balancers",
        ],
        answer: 1,
        explanation: "Availability Zones are isolated data centers within a region; spreading workloads across them protects against single-site outages.",
      },
      {
        id: "cloud-3",
        question: "Under the cloud Shared Responsibility Model, who is typically responsible for securing customer data and IAM permissions?",
        options: [
          "Only the cloud provider",
          "The customer",
          "The hardware manufacturer",
          "The internet service provider",
        ],
        answer: 1,
        explanation: "While the provider secures the cloud infrastructure, the customer is always responsible for data, access control, and configuration.",
      },
      {
        id: "cloud-4",
        question: "What does horizontal scaling (scaling out) mean?",
        options: [
          "Increasing CPU and RAM on a single virtual machine",
          "Adding more server instances behind a load balancer",
          "Moving cold data to archival object storage",
          "Compressing application logs",
        ],
        answer: 1,
        explanation: "Horizontal scaling adds more instances to distribute load, whereas vertical scaling upgrades a single machine.",
      },
    ],
  },
  Computing: {
    moduleId: "MOD-COMP-104",
    domain: "Computing · Systems, Memory & Algorithms",
    questions: [
      {
        id: "comp-1",
        question: "What is the key difference between a process and a thread?",
        options: [
          "Processes share the same heap memory; threads each have isolated memory",
          "Processes have their own isolated memory space; threads within a process share memory",
          "Threads cannot run concurrently on multi-core CPUs",
          "Processes exist only in kernel space",
        ],
        answer: 1,
        explanation: "A process owns an independent address space, while threads inside the same process share heap and code segments.",
      },
      {
        id: "comp-2",
        question: "What is the average time complexity of looking up a key in a well-distributed hash table?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        answer: 0,
        explanation: "A hash function maps keys directly to bucket indices, yielding O(1) average lookup time.",
      },
      {
        id: "comp-3",
        question: "Why does CPU cache (L1/L2/L3) significantly speed up program execution?",
        options: [
          "It replaces the need for an operating system",
          "It stores frequently accessed data closer to the CPU with much lower latency than RAM",
          "It increases network bandwidth",
          "It permanently stores files when power is off",
        ],
        answer: 1,
        explanation: "CPU caches exploit temporal and spatial locality to avoid slow main-memory (RAM) fetches.",
      },
      {
        id: "comp-4",
        question: "Which data structure uses First-In, First-Out (FIFO) ordering?",
        options: ["Stack", "Queue", "Binary tree", "Priority heap"],
        answer: 1,
        explanation: "A queue enqueues at the back and dequeues from the front, following FIFO order.",
      },
    ],
  },
  Docker: {
    moduleId: "MOD-DOCK-105",
    domain: "Containers · Images, Volumes & Networking",
    questions: [
      {
        id: "dock-1",
        question: "What is the difference between a Docker image and a Docker container?",
        options: [
          "An image is a read-only template; a container is a running instance of that image",
          "A container is stored on Docker Hub; an image is stored in RAM",
          "Images can only run on Windows; containers only on Linux",
          "There is no difference; the terms are interchangeable",
        ],
        answer: 0,
        explanation: "A Docker image is an immutable blueprint, while a container adds a writable layer and runs as an isolated process.",
      },
      {
        id: "dock-2",
        question: "Which Dockerfile instruction defines the default command executed when a container starts?",
        options: ["RUN", "COPY", "CMD", "ENV"],
        answer: 2,
        explanation: "RUN executes during image build, whereas CMD specifies the default runtime command when the container starts.",
      },
      {
        id: "dock-3",
        question: "Why do we use Docker volumes for database containers?",
        options: [
          "To make the container image smaller",
          "To persist data independently of the container's lifecycle",
          "To expose container ports to the internet",
          "To replace the Dockerfile",
        ],
        answer: 1,
        explanation: "Data written inside a container's writable layer is lost when removed; volumes persist data on the host.",
      },
      {
        id: "dock-4",
        question: "What is the benefit of using multi-stage builds in a Dockerfile?",
        options: [
          "They allow running multiple operating systems simultaneously",
          "They keep build tools out of the final image, making it smaller and more secure",
          "They automatically push images to Kubernetes",
          "They disable layer caching",
        ],
        answer: 1,
        explanation: "Multi-stage builds compile artifacts in a builder stage and copy only the runtime binaries into a minimal final image.",
      },
    ],
  },
  DevOps: {
    moduleId: "MOD-DEVOPS-106",
    domain: "DevOps · CI/CD, IaC & Observability",
    questions: [
      {
        id: "devops-1",
        question: "What is the primary goal of Continuous Integration (CI)?",
        options: [
          "Manually deploying code once a year",
          "Automatically building and testing code changes frequently on every commit or pull request",
          "Replacing version control with shared folders",
          "Monitoring production CPU usage only",
        ],
        answer: 1,
        explanation: "CI catches integration bugs early by running automated builds and tests whenever developers push changes.",
      },
      {
        id: "devops-2",
        question: "What does Infrastructure as Code (IaC) enable teams to do?",
        options: [
          "Configure servers manually through SSH checklists",
          "Define, version, and provision infrastructure reproducibly using declarative files",
          "Write frontend CSS inside Kubernetes manifests",
          "Eliminate automated testing",
        ],
        answer: 1,
        explanation: "IaC tools like Terraform or Pulumi let teams treat infrastructure definitions like application code with Git history and reviews.",
      },
      {
        id: "devops-3",
        question: "In a blue-green deployment strategy, how is a new release rolled out?",
        options: [
          "All users are taken offline for 2 hours during the update",
          "Traffic is switched from the live 'blue' environment to a verified 'green' environment",
          "Changes are edited directly on the production server",
          "Only database schemas are updated",
        ],
        answer: 1,
        explanation: "Blue-green deployment runs two identical environments and switches router traffic after smoke tests pass, enabling instant rollback.",
      },
      {
        id: "devops-4",
        question: "Which three pillars make up modern system observability?",
        options: [
          "Firewalls, VPNs, and Proxies",
          "Logs, Metrics, and Traces",
          "Branches, Commits, and Tags",
          "Containers, Pods, and Nodes",
        ],
        answer: 1,
        explanation: "Logs (events), metrics (numeric measurements), and distributed traces (request paths) together provide observability.",
      },
    ],
  },
  "Linux administration": {
    moduleId: "MOD-LINUX-107",
    domain: "Linux · Shell, Permissions & Services",
    questions: [
      {
        id: "linux-1",
        question: "What permissions does `chmod 750 script.sh` grant?",
        options: [
          "Owner: rwx, Group: r-x, Others: ---",
          "Owner: rw-, Group: r--, Others: r--",
          "Owner: rwx, Group: rwx, Others: r-x",
          "Owner: r--, Group: r--, Others: ---",
        ],
        answer: 0,
        explanation: "7 = 4+2+1 (rwx) for owner, 5 = 4+1 (r-x) for group, and 0 (---) for others.",
      },
      {
        id: "linux-2",
        question: "Which command checks the status of a systemd service such as nginx?",
        options: [
          "systemctl status nginx",
          "ls -la nginx",
          "grep nginx /etc/passwd",
          "df -h nginx",
        ],
        answer: 0,
        explanation: "`systemctl status <service>` shows whether a systemd unit is active, its PID, and recent journal logs.",
      },
      {
        id: "linux-3",
        question: "Which command shows disk space usage for mounted filesystems in human-readable format?",
        options: ["free -m", "df -h", "top", "uname -a"],
        answer: 1,
        explanation: "`df -h` reports filesystem disk space usage in KB/MB/GB.",
      },
      {
        id: "linux-4",
        question: "What does the `|` (pipe) operator do in a Linux shell?",
        options: [
          "Runs two commands only if the first fails",
          "Sends the standard output of the left command as standard input to the right command",
          "Appends output to a file",
          "Runs a process in the background",
        ],
        answer: 1,
        explanation: "Piping connects stdout of one command directly to stdin of the next, e.g. `ps aux | grep node`.",
      },
    ],
  },
};

export const LABS_BY_MODULE = {
  Datacom: [
    {
      id: "datacom-lab-1",
      title: "IPv4 Subnetting & CIDR Lab",
      duration: "20 min",
      summary: "Split a 192.168.10.0/24 network into four equal subnets and assign gateway IPs.",
      steps: ["Calculate the new subnet mask (/26)", "List network, usable range, and broadcast for each subnet", "Verify no address ranges overlap"],
    },
    {
      id: "datacom-lab-2",
      title: "Packet Flow & ARP Trace",
      duration: "15 min",
      summary: "Trace how a host resolves a gateway MAC address and sends an HTTP packet.",
      steps: ["Identify source and destination IP vs. MAC", "Follow the ARP request and reply", "Observe how MAC changes at each router hop while IP stays constant"],
    },
    {
      id: "datacom-lab-3",
      title: "VLAN & Trunking Scenario",
      duration: "25 min",
      summary: "Segment student and admin traffic across two switches using 802.1Q trunking.",
      steps: ["Assign access ports to VLAN 10 and VLAN 20", "Configure the inter-switch link as a trunk", "Test isolation between VLANs"],
    },
  ],
  Security: [
    {
      id: "sec-lab-1",
      title: "SQL Injection Prevention Audit",
      duration: "20 min",
      summary: "Identify unsafe string-concatenated queries and refactor them into parameterized statements.",
      steps: ["Locate raw user input inside SQL strings", "Replace with bound parameters", "Test with malicious input `' OR '1'='1`"],
    },
    {
      id: "sec-lab-2",
      title: "TLS & HTTPS Headers Check",
      duration: "15 min",
      summary: "Inspect security headers (HSTS, CSP, X-Content-Type-Options) on a web endpoint.",
      steps: ["Run `curl -I` on a local endpoint", "Verify Strict-Transport-Security and CSP directives", "Document missing hardening headers"],
    },
    {
      id: "sec-lab-3",
      title: "Least-Privilege IAM Policy Review",
      duration: "20 min",
      summary: "Tighten an overly permissive `*` policy down to only required read actions.",
      steps: ["List actions actually used by the app", "Replace wildcard permissions with explicit actions", "Scope resources to the target bucket or table"],
    },
  ],
  "Cloud service": [
    {
      id: "cloud-lab-1",
      title: "Multi-AZ High Availability Design",
      duration: "20 min",
      summary: "Design a resilient web tier using a load balancer, auto-scaling group, and standby database.",
      steps: ["Place compute instances across 2 Availability Zones", "Attach health checks to the load balancer", "Simulate single-AZ failure recovery"],
    },
    {
      id: "cloud-lab-2",
      title: "Object Storage Lifecycle Policy",
      duration: "15 min",
      summary: "Automate moving logs from standard storage to infrequent access and archival tiers.",
      steps: ["Define a 30-day transition rule", "Set a 365-day expiration rule", "Estimate monthly storage savings"],
    },
    {
      id: "cloud-lab-3",
      title: "Serverless API Endpoint Flow",
      duration: "25 min",
      summary: "Map an HTTP request through API Gateway, a serverless function, and managed storage.",
      steps: ["Configure route method and timeout", "Handle environment secrets securely", "Inspect cold-start and execution logs"],
    },
  ],
  Computing: [
    {
      id: "comp-lab-1",
      title: "Binary Search & Complexity Lab",
      duration: "20 min",
      summary: "Compare linear scan vs. binary search on a sorted dataset of 1,000,000 items.",
      steps: ["Implement iterative binary search", "Count loop iterations for worst-case lookup", "Verify O(log n) growth"],
    },
    {
      id: "comp-lab-2",
      title: "Process vs. Thread Memory Trace",
      duration: "15 min",
      summary: "Observe how shared variables behave across threads versus separate processes.",
      steps: ["Identify stack vs. heap allocations", "Spot a race condition on a shared counter", "Protect the critical section with a mutex"],
    },
    {
      id: "comp-lab-3",
      title: "Hash Table Collision Resolution",
      duration: "20 min",
      summary: "Trace separate chaining and open addressing when keys hash to the same bucket.",
      steps: ["Compute hash(key) % tableSize", "Insert colliding keys using chaining", "Measure load factor and resize threshold"],
    },
  ],
  Docker: [
    {
      id: "dock-lab-1",
      title: "Multi-Stage Dockerfile Optimization",
      duration: "20 min",
      summary: "Shrink a Node.js image by separating build dependencies from the final runtime stage.",
      steps: ["Create a `builder` stage with `FROM node:22-alpine`", "Copy only built output and production deps to stage 2", "Compare image sizes with `docker images`"],
    },
    {
      id: "dock-lab-2",
      title: "Persistent Volume & Compose Stack",
      duration: "20 min",
      summary: "Connect an app container to a database container with a named volume.",
      steps: ["Define `app` and `db` services in `compose.yaml`", "Mount a named volume to the database data directory", "Restart the stack and verify data persists"],
    },
    {
      id: "dock-lab-3",
      title: "Container Debugging & Logs",
      duration: "15 min",
      summary: "Inspect a failing container using `docker logs`, `docker exec`, and port checks.",
      steps: ["Check exit code with `docker ps -a`", "Read stdout/stderr via `docker logs`", "Open an interactive shell with `docker exec -it`"],
    },
  ],
  DevOps: [
    {
      id: "devops-lab-1",
      title: "CI Pipeline Workflow Setup",
      duration: "20 min",
      summary: "Design a CI pipeline that installs dependencies, runs lint/tests, and builds on every PR.",
      steps: ["Configure trigger on `push` and `pull_request`", "Cache dependency directories", "Fail the build on test or lint errors"],
    },
    {
      id: "devops-lab-2",
      title: "Blue-Green Rollback Drill",
      duration: "15 min",
      summary: "Practice switching production traffic and rolling back when error rates spike.",
      steps: ["Deploy v2 to the idle green environment", "Run automated health checks", "Switch traffic back to blue on simulated 5xx spike"],
    },
    {
      id: "devops-lab-3",
      title: "Structured Logging & Alerting",
      duration: "20 min",
      summary: "Define actionable metrics and alert thresholds without alert fatigue.",
      steps: ["Emit JSON logs with request ID and latency", "Set a p95 latency alert", "Link each alert to a clear runbook step"],
    },
  ],
  "Linux administration": [
    {
      id: "linux-lab-1",
      title: "Users, Groups & Permissions Lab",
      duration: "20 min",
      summary: "Create a shared project directory where only team members can read and write.",
      steps: ["Create a group with `groupadd`", "Assign ownership with `chown`", "Apply `chmod 2770` so new files inherit the group"],
    },
    {
      id: "linux-lab-2",
      title: "Systemd Service & Journald Logs",
      duration: "20 min",
      summary: "Manage a background service and troubleshoot startup errors with `journalctl`.",
      steps: ["Inspect unit file with `systemctl cat`", "Enable service at boot with `systemctl enable`", "Filter recent errors using `journalctl -u <service> -n 50`"],
    },
    {
      id: "linux-lab-3",
      title: "Process & Disk Troubleshooting",
      duration: "15 min",
      summary: "Diagnose high CPU usage and a full `/var/log` partition safely.",
      steps: ["Identify top CPU process via `top` or `ps`", "Check filesystem usage with `df -h`", "Locate large directories with `du -sh /var/log/*`"],
    },
  ],
};

export function getQuizForModule(moduleName) {
  if (QUIZZES_BY_MODULE[moduleName]) {
    return QUIZZES_BY_MODULE[moduleName];
  }
  const slug = (moduleName || "GEN").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase() || "GEN";
  return {
    moduleId: `MOD-${slug}-100`,
    domain: `${moduleName} · Core Concepts`,
    questions: [
      {
        id: `${slug}-1`,
        question: `Which study habit helps you master ${moduleName} concepts fastest?`,
        options: [
          "Reading notes once without practicing",
          "Active recall with short quizzes and hands-on labs",
          "Memorizing definitions without examples",
          "Skipping foundational concepts",
        ],
        answer: 1,
        explanation: "Active recall combined with practical exercises strengthens long-term retention.",
      },
    ],
  };
}

export function getLabsForModule(moduleName) {
  return LABS_BY_MODULE[moduleName] ?? [];
}
