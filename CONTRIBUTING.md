# Contributing to CPU Scheduling Lab

Thanks for helping! The project is plain HTML, CSS and JavaScript — nothing to install.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Run the tests

```bash
npm test
```

## Where things live

| Want to change…                 | Edit                |
| ------------------------------- | ------------------- |
| Page layout / text              | `index.html`        |
| Colours, spacing, responsive    | `css/styles.css`    |
| Sample workloads, chart colours | `js/data.js`        |
| Scheduling algorithms           | `js/scheduler.js`   |
| UI, charts, animation, export   | `js/app.js`         |

## Guidelines

- Keep `js/scheduler.js` free of DOM access so it stays testable.
- Add or update a test in `tests/scheduler.test.js` when you change algorithm behaviour.
- Script load order matters: `data.js` → `scheduler.js` → `app.js` (see the end of `index.html`).
- Check both desktop and mobile widths before opening a pull request.
