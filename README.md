# ⚙️ CPU Scheduling Lab

An interactive, browser-based simulator for learning and comparing **CPU scheduling algorithms**. Build a set of processes, run every algorithm on the exact same workload, and compare the results with Gantt charts, metrics and a live step-by-step execution view.

No installation, frameworks or build tools are required — it is plain HTML, CSS and JavaScript.

## ✨ Features

- **Six scheduling strategies** run on the same workload:
  - FCFS (First Come, First Served)
  - SJF (Shortest Job First, non-preemptive)
  - SRTF (Shortest Remaining Time First, preemptive SJF)
  - Priority (non-preemptive)
  - Priority (preemptive)
  - Round Robin with a configurable time quantum
- **Process builder** – add, edit and remove processes (up to 20) using numeric inputs or sliders for arrival, burst and priority
- **Sample workloads** – Mixed, Short and long jobs, Staggered arrivals, Priority variation, Similar burst times, plus a **Randomize** button
- **Live CPU execution simulator** – play, step through and restart the animation at slow, normal or fast speed
- **Algorithm comparison** – average waiting time, turnaround time, response time and CPU utilization, plus throughput and makespan
- **Gantt charts** with boundary timestamps and detailed per-process results tables
- **Export** results as **CSV** or **JSON**, or print the report
- Responsive dark UI

## 🚀 Getting started

```bash
git clone https://github.com/<your-username>/cpu-scheduling-lab.git
cd cpu-scheduling-lab

# Option 1: open index.html in your browser
# Option 2: serve it locally
python3 -m http.server 8000      # → http://localhost:8000
```

## 🧪 Tests

The scheduling engine (`js/scheduler.js`) has no DOM dependencies and is covered by a small test suite using Node's built-in `assert` — no packages to install.

```bash
npm test
# or
node tests/scheduler.test.js
```

Tests run automatically on every push through GitHub Actions (`.github/workflows/test.yml`).

## 🌐 Deploy to GitHub Pages

**Simplest:** Repository → **Settings → Pages** → *Source: Deploy from a branch* → `main` and `/ (root)` → Save.

**Or use the included workflow:** **Settings → Pages** → *Source: GitHub Actions*. Each push to `main` then deploys automatically.

Your site will be live at `https://<your-username>.github.io/cpu-scheduling-lab/`.

## 📁 Project structure

```
cpu-scheduling-lab/
├── index.html              # Page markup
├── css/
│   └── styles.css          # All styles (theme colours in :root)
├── js/
│   ├── data.js             # Chart colours and sample workloads
│   ├── scheduler.js        # Pure scheduling engine (no DOM)
│   └── app.js              # UI, rendering, live simulator, export
├── tests/
│   └── scheduler.test.js   # Unit tests for the engine
├── assets/
│   └── favicon.svg
├── docs/
│   └── ALGORITHMS.md       # Algorithms and metric definitions
├── .github/workflows/
│   ├── pages.yml           # GitHub Pages deploy
│   └── test.yml            # Runs tests on push / PR
├── package.json
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## 📐 Metrics

| Metric | Formula |
| ------ | ------- |
| Turnaround time | completion − arrival |
| Waiting time | turnaround − burst |
| Response time | first CPU start − arrival |
| CPU utilization | busy time ÷ total elapsed time × 100 |
| Throughput | processes completed ÷ total elapsed time |

See [docs/ALGORITHMS.md](docs/ALGORITHMS.md) for details and tie-breaking rules.

## 🛠️ Customising

| To change…               | Edit                         |
| ------------------------ | ---------------------------- |
| Colours / theme          | `:root` in `css/styles.css`  |
| Sample workloads         | `presets` in `js/data.js` (each row: `[arrival, burst, priority]`) |
| Algorithm behaviour      | `js/scheduler.js`            |
| UI and rendering         | `js/app.js`                  |

## 🤝 Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

Released under the [MIT License](LICENSE).
