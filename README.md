# RoomShift

**Live app:** [Open RoomShift](https://roomshift-phi.vercel.app)

**Videos:** [Hackathon demo (2:19)](RoomShift-Hackathon-Final.mp4) · [Button-by-button walkthrough (1:04)](RoomShift-Button-Walkthrough.mp4)


**Plans change. Access shouldn't.** An accessibility-first room scheduling agent for a synthetic campus.

## Problem

When a campus elevator goes out of service, a class or exam that needs step-free access may become unreachable. A quick manual swap can accidentally create capacity, equipment, accessibility, or timetable conflicts. RoomShift proposes a sequence of room changes, checks it independently, and requires a human decision.

## Try it locally

Requirements: Node.js 20+ (no external packages or API key needed).

```sh
npm run train
npm test
npm start
```

Open http://localhost:4173. The app is framework-free HTML/CSS/ES modules to keep the deployment small and responsive. The local server serves only the required assets. No network is used by the agent.

## Agent workflow

1. A real multinomial Naïve Bayes classifier trained on original synthetic utterances extracts a supported elevator incident (outage or recovery). It declines uncertain, hypothetical, or unsupported reports. The displayed score is a model posterior under a tiny synthetic training distribution, not calibrated confidence.
2. Build a structured world from the incident, the room inventory, parallel sessions, and a manually simulated booking conflict.
3. Search the finite assignment graph using breadth-first search. Moves are permitted only into available, compatible, sufficiently large rooms; a step-free session cannot be moved upstairs if the lift is unavailable.
4. Independently replay every proposed move and validate the final schedule for accessibility, capacity, room features, and overlapping bookings.
5. A human can approve the proposal only after verification. Approval updates only the browser's simulated state. Discard/reset does not send messages or change actual bookings.

### Example

- Room A (upper floor): 12-seat exam, step-free access required.
- Room G (ground floor): 16-seat seminar room, currently an 8-person workshop.
- Room B (upper floor): available 10-seat studio.
- If the elevator fails, the agent proposes workshop G → B, then exam A → G.
- If Room B is unavailable, no feasible assignment exists; the agent reports this rather than applying an incomplete move.

## ML methodology and evaluation

`ml/dataset.mjs` contains 65 authored training texts and 12 separately authored holdout texts. The ML code uses lowercase Unicode word tokens and consecutive bigrams, Laplace smoothing, class priors and a maximum posterior threshold, plus a fail-closed supported-lift-context guard. Training writes the model and measured evaluation to `src/model.mjs`. There is no externally sourced dataset or proprietary model. All examples are synthetic and the holdout is small; the report is **not** evidence of real-world accuracy or a substitute for accessibility personnel. An uncertain held-out sample was correctly rejected by the gate but counts as an error against its intended label in the evaluation. The model does not measure real-world elevator status; staff must confirm reports. Multiple incidents and arbitrary buildings are outside this prototype's scope.

## Tests

`npm test` runs deterministic Node tests for the actual trained classifier, planner, independent verifier, blocked case, fail-closed inputs, and internal metric consistency.

Optional live browser test: start the local server, install Playwright and Chromium on a supported machine, then run `node tests/browser.cjs`. Browser path can be supplied with `CHROMIUM_PATH`; change no machine security features to run it. It covers actual on-page state, approval, discard, no-plan response, keyboard-operable controls and mobile horizontal overflow.

## Deployment

Static assets: index.html, styles.css and src/*.mjs. Use Vercel's static site hosting (no paid AI service). `vercel.json` sets restrictive content security policy and response headers. No environment variables, keys, accounts or personal data. If using an ordinary static web server, ensure .mjs is served as JavaScript.

## Scope and limitations

- Synthetic demo, not connected to live college systems.
- Simulated schedule is session-only and resettable; no database or human identity information.
- Supported input is intentionally limited. Model output is not treated as authority for room safety.
- Not a replacement for staff judgment or emergency procedures. Validate elevator condition and accessibility routes in person.
- Model and search are executed directly in the user's browser. No external LLM, no pseudo-LLM responses, no sensor data, no notifications.
- AI-assisted project: ChatGPT helped design, implement, and test the code based on participant direction. The participant should review and disclose assistance per competition rules.

## Source files

`index.html` — accessible interface; `styles.css` — bespoke cream/burgundy visual system; `src/app.mjs` — UI state; `src/agent.mjs` — constraint search and verification; `src/classifier.mjs` — real trained text classifier; `ml/` — original training data and reproducible trainer; `tests/` — acceptance tests.
