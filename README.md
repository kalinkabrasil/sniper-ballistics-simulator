# Longshot — Field Simulator

Longshot is a browser-based 3D target-shooting game prototype. It features a low-poly training range, manual elevation and windage controls, a fictional trajectory model, modular rifles, a compatibility-aware ammunition workshop, smart-optic estimates, local progress saving, and procedural shot audio.

All weapon names, cartridges, specifications, and ballistic values are fictional game parameters. The simulator is not a source of real-world firearm or ammunition data.

## Run locally

Install the dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in a modern browser.

## Windows desktop build

Build a portable Windows x64 `.exe` (no installer required):

```sh
npm install
npm run dist:win
```

The executable is written to `artifacts/`. The command can be run on Windows or Linux; cross-building the Windows package from Linux requires internet access to download Electron's Windows runtime.

To download a prebuilt executable, run the **Build Windows executable** workflow from the repository's Actions tab, then download the `Longshot-Windows-x64` artifact from the completed run.

## Controls

- Drag inside the range to adjust aim.
- Use the elevation and windage sliders or their +/- buttons.
- Click **Disparar** or press **Space** to shoot.
- Press **F** to reload from the reserve and **R** to check the magazine and reserve count; ammunition counts are otherwise hidden.
- Select only cartridges compatible with the equipped fictional rifle. The workshop filters its recipes to that platform.
- Click the zero and magnification controls to adjust the scope.
- Earn points by hitting targets, convert them into credits in the Workshop, and use the Armory, Workshop, and Optics tabs to customize your session.
- Session progress, owned equipment, ammunition stock, and settings are saved in the browser.

The trajectory and target scoring are tuned for gameplay, not real-world firing solutions. Shot audio is synthesized in-browser and requires a user gesture to start.
