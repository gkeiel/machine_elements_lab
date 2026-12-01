# Machine Elements Lab

Machine Elements Lab is a browser-based machine elements simulator built with plain HTML, CSS, and JavaScript modules.  
▶️ [LAUNCH SIMULATOR](https://gkeiel.github.io/machine_elements_lab/)  

## Features

- Gear transmission: standard external spur gears with module, tooth-count, and pressure-angle controls. Shows center distance, ratio, and approximate contact ratio.
- Belt transmission: open belt drive with adjustable pulley diameters and center distance. Shows belt length, speed ratio, and linear belt speed.
- Shaft supports: a solid round shaft on two simple supports under one transverse point load. Shows bearing reactions, bending moment, bending stress, elastic deflection, section inertia, and yield safety factor.


## Project structure

```text
machine_elements_lab/
├── index.html
├── README.md
├── package.json
├── start_machine_lab.bat
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── file.js
│   └── mechanics.js
└── tests/
    ├── app-ui.test.js
    └── mechanics.test.js
```


## Tests

Run the dependency-free test suite with Node.js:

```bash
npm test
```

Coverage includes gear pairs, belt drives, supported shafts, and workspace switching.


## Acknowledgments

The HTML interface was developed with AI assistance, being reviewed and adapted by the author.