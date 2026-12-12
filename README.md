# Turkan Aslanli — Portfolio

A personal portfolio with an original RPG-inspired interface. The site is built with HTML, CSS, and vanilla JavaScript; it needs no framework, build step, or package installation.

**Live site:** [https://aslanli27783.github.io](https://aslanli27783.github.io)

## Pages and files

```text
.
├── index.html              # Home, character portrait, and interactive stats
├── about.html              # Skill tree and quest log
├── projects.html           # Project mission cards and detail modal
├── README.md
├── css/
│   └── style.css           # Shared responsive theme and standard-view styles
├── js/
│   └── main.js             # XP, level, skill, view-toggle, and modal interactions
└── assets/
    └── images/
        ├── profile.jpg     # Add your portrait here; a fallback is shown until then
        ├── project1.png    # Replace with your Project 1 screenshot
        ├── project2.png    # Replace with your Hour of Code screenshot
        └── project3.png    # Replace with your Robotics screenshot
```

## Gamified features

- The visitor earns XP for exploring each page, opening character stats and skill nodes, and inspecting project missions.
- Explorer levels advance every 100 XP. Progress, unlocked rewards, and the selected view are stored in the browser's `localStorage`.
- The Standard View toggle switches to a calmer, light portfolio presentation; Gamified View restores the RPG theme.
- Project cards open accessible detail dialogs. Skills and stats expand inline.

## Personalize

Replace bracketed prompts such as `[REPLACE WITH MY BIO]`, `[REPLACE WITH MY DETAILS]`, and `[REPLACE WITH MY PROJECT DESCRIPTION]` with your own information. Add your portrait as `assets/images/profile.jpg` and replace the three project images with your screenshots. Update project titles, summaries, and tech tags in `projects.html` as needed.

## Run and publish

Open `index.html` directly in a browser to preview the site. Relative page and asset paths support both local viewing and the GitHub Pages URL above. In the repository settings, enable GitHub Pages for the branch and folder containing these files.

## Technologies

- HTML5
- CSS3 (custom properties, responsive layouts, and reduced-motion support)
- Vanilla JavaScript and browser `localStorage`
