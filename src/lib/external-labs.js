// Curated external practice resources, grouped to match MODULES.
// External resources open in a new tab; access, account and hardware needs vary by provider.
export const EXTERNAL_LABS_BY_MODULE = {
  Datacom: [
    { title: "Cisco Packet Tracer activities", provider: "Cisco Networking Academy", url: "https://www.netacad.com/resources/lab-downloads", format: "Network simulator", description: "Download Packet Tracer and practice addressing, switching, routing, and network services." },
    { title: "GNS3 getting started and VM lab", provider: "GNS3 Documentation", url: "https://docs.gns3.com/docs/", format: "Network emulator + VM", description: "Build virtual topologies with router and appliance images; includes guidance for the GNS3 VM." },
    { title: "Wireshark sample captures", provider: "Wireshark Foundation", url: "https://wiki.wireshark.org/SampleCaptures", format: "Packet analysis", description: "Explore real packet captures and practice protocol inspection with display filters." },
    { title: "Cisco Packet Tracer: basic device configuration", provider: "Cisco Networking Academy", url: "https://www.netacad.com/authoring-resources/courses/ff9e491c-49be-4734-803e-a79e6e83dab1/ee32e637-fab0-598f-8e3c-c7f02376c89b/en-US/assets/12.4.5%20Packet%20Tracer%20-%20Basic%20Device%20Configuration_en-US_289bea1f-bdaa-4e7b-81ab-7d480889413f.pdf", format: "Guided Packet Tracer lab", description: "Configure router and switch identity, IPv4/IPv6, passwords, and end-to-end connectivity." },
  ],
  Security: [
    { title: "Web Security Academy labs", provider: "PortSwigger", url: "https://portswigger.net/web-security/all-labs", format: "Interactive web security labs", description: "Practice SQL injection, XSS, authentication, access control, and more in deliberately vulnerable targets." },
    { title: "OWASP Juice Shop", provider: "OWASP", url: "https://owasp.org/www-project-juice-shop/", format: "Vulnerable app / VM or Docker", description: "Run a deliberately insecure web app locally and work through guided security challenges." },
    { title: "OverTheWire: Bandit", provider: "OverTheWire", url: "https://overthewire.org/wargames/bandit/", format: "Linux security wargame", description: "Solve beginner-friendly command-line and file-permission challenges over SSH." },
    { title: "Metasploitable 2", provider: "Rapid7", url: "https://docs.rapid7.com/metasploit/metasploitable-2/", format: "Intentionally vulnerable VM", description: "Use an isolated virtual machine to learn vulnerability assessment and defensive testing." },
  ],
  "Cloud service": [
    { title: "Google Cloud hands-on training", provider: "Google Cloud Skills", url: "https://cloud.google.com/learn/training", format: "Hosted cloud labs", description: "Practice cloud tasks in temporary Google Cloud environments; availability and credits may vary." },
    { title: "AWS Workshop Studio", provider: "Amazon Web Services", url: "https://workshops.aws/", format: "Cloud workshops", description: "Follow guided AWS workshops for architecture, deployment, networking, and operations." },
    { title: "Terraform tutorials", provider: "HashiCorp Developer", url: "https://developer.hashicorp.com/terraform/tutorials", format: "Infrastructure as code labs", description: "Provision and manage example cloud infrastructure with step-by-step Terraform exercises." },
    { title: "Microsoft Learn Azure exercises", provider: "Microsoft Learn", url: "https://learn.microsoft.com/training/azure/", format: "Cloud sandbox exercises", description: "Explore Azure learning paths and exercises; sandbox availability depends on the module." },
  ],
  Computing: [
    { title: "Nand2Tetris projects", provider: "Nand2Tetris", url: "https://www.nand2tetris.org/", format: "Computer systems projects", description: "Build a computer system from logic gates through CPU, assembler, virtual machine, and compiler." },
    { title: "CS50 problem sets", provider: "Harvard CS50", url: "https://cs50.harvard.edu/x/", format: "Programming exercises", description: "Practice algorithms, memory, data structures, and problem solving through hands-on assignments." },
    { title: "VisuAlgo", provider: "NUS", url: "https://visualgo.net/en", format: "Interactive algorithm visualizer", description: "Step through sorting, graph, tree, and data-structure algorithms interactively." },
    { title: "CPUlator system simulator", provider: "University of Toronto", url: "https://cpulator.01xz.net/", format: "CPU / assembly simulator", description: "Experiment with assembly and computer architecture in a browser-based simulator." },
  ],
  Docker: [
    { title: "Docker workshop", provider: "Docker Docs", url: "https://docs.docker.com/get-started/workshop/", format: "Guided container lab", description: "Build an image, run a container, persist data, and connect services with Compose." },
    { title: "Play with Docker labs", provider: "Docker", url: "https://www.docker.com/play-with-docker/", format: "Browser-based VM lab", description: "Try Docker in a browser lab environment without setting up a local VM." },
    { title: "Docker getting started", provider: "Docker Docs", url: "https://docs.docker.com/get-started/", format: "Interactive tutorials", description: "Learn images, containers, registries, volumes, and container networking." },
    { title: "Docker and Kubernetes hands-on labs", provider: "K8sAcademy", url: "https://github.com/K8sAcademy/Fundamentals-HandsOn", format: "Local VM / lab files", description: "Download a set of guided container and Compose labs that run locally." },
  ],
  DevOps: [
    { title: "GitHub Actions quickstart", provider: "GitHub Docs", url: "https://docs.github.com/en/actions/writing-workflows/quickstart", format: "CI workflow lab", description: "Create a repository workflow and inspect automated job runs." },
    { title: "Terraform tutorials", provider: "HashiCorp Developer", url: "https://developer.hashicorp.com/terraform/tutorials", format: "IaC labs", description: "Practice infrastructure planning, provisioning, state, and automation." },
    { title: "Kubernetes interactive basics", provider: "Kubernetes Documentation", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", format: "Interactive cluster lab", description: "Deploy, expose, scale, and update a sample application on a learning cluster." },
    { title: "DevOps hands-on labs", provider: "GitHub: brixdorf", url: "https://github.com/brixdorf/devops-labs", format: "Local Docker VM labs", description: "Run browser-accessible terminal challenges across CI/CD, Git, Docker, Terraform, and monitoring." },
  ],
  "Linux administration": [
    { title: "Linux Journey", provider: "LabEx", url: "https://labex.io/linuxjourney", format: "Guided Linux practice", description: "Learn command line, users, permissions, processes, packages, and networking." },
    { title: "Bandit wargame", provider: "OverTheWire", url: "https://overthewire.org/wargames/bandit/", format: "SSH terminal challenges", description: "Practice shell navigation, files, permissions, and common Linux utilities." },
    { title: "Ubuntu Server tutorials", provider: "Canonical", url: "https://ubuntu.com/server/docs/tutorials", format: "Server administration labs", description: "Follow practical guides for services and common Ubuntu Server administration tasks." },
    { title: "Linux Foundation training labs", provider: "Linux Foundation", url: "https://training.linuxfoundation.org/resources/?type=free-course", format: "Guided Linux labs", description: "Find free Linux training and practical materials from the Linux Foundation." },
  ],
};
