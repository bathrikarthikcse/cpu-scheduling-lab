# Algorithms and rules

All algorithms are implemented in `js/scheduler.js` as one function:

```js
simulate(processes, type, quantum) // → { type, quantum, rows, timeline, summary }
```

Each process is `{ id, arrival, burst, priority }`. **Lower priority number = higher priority.**

| `type`       | Algorithm                         | Preemptive | Selection rule |
| ------------ | --------------------------------- | ---------- | -------------- |
| `FCFS`       | First Come, First Served          | No  | earliest arrival |
| `SJF`        | Shortest Job First                | No  | smallest burst |
| `SRTF`       | Shortest Remaining Time First     | Yes | smallest remaining time |
| `Priority`   | Priority scheduling               | No  | best (lowest) priority number |
| `Priority-P` | Priority scheduling               | Yes | best (lowest) priority number |
| `RR`         | Round Robin                       | Yes | FIFO queue, time slice = quantum |

## Tie-breaking

When two ready processes tie, the simulator picks the one with the **earlier arrival time**, then the one that was **entered first** in the process list. This keeps results deterministic and reproducible.

## Preemption

Preemptive algorithms (SRTF, preemptive Priority) re-evaluate the ready queue after every one-time-unit step, so a newly arrived process can take over the CPU immediately.

## Idle time

If no process has arrived yet, the CPU is shown as `Idle` until the next arrival. Idle time counts against CPU utilization.

## Validation

- At least 1 and at most 20 processes
- Time quantum must be an integer from 1 to 100
- Process IDs must be non-blank and unique
- Arrival, burst and priority must be whole numbers: arrival 0–1000, burst 1–1000, priority 1–1000
