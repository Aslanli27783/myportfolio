# Turkan Aslanli — Portfolio

Project 4

A personal portfolio with an original RPG-inspired interface. The site is built with HTML, CSS, and vanilla JavaScript; it needs no framework, build step, or package installation.

**Repository:** [Aslanli27783/myportfolio](https://github.com/Aslanli27783/myportfolio)  
**Live site (GitHub Pages):** [https://aslanli27783.github.io/myportfolio/](https://aslanli27783.github.io/myportfolio/)

## Pages and files

```text
.
├── index.html              # Home, character portrait, and interactive stats
├── about.html              # Skill tree and quest log
├── projects.html           # Project mission cards and detail modal
├── game.html               # Portfolio-themed memory matching game
├── adventure.html          # Side-scrolling portfolio adventure
├── README.md
├── css/
│   ├── style.css           # Shared responsive theme and standard-view styles
│   └── adventure.css       # Portfolio adventure world and controls
├── js/
│   └── main.js             # XP, level, skill, view-toggle, and modal interactions
└── assets/
    └── images/
        ├── profile.jpg     # Profile photo
        ├── project1.png    # NOT Gate project photo
        ├── project2.png    # Hour of Code presentation photo
        ├── project3.png    # Robotics track photo
        └── robotics-course.png # Second robotics course photo
```

## Gamified features

- The visitor earns XP for exploring pages, opening character stats and skill nodes, inspecting project details, and matching memory-game pairs.
- Explorer levels advance every 100 XP. Progress, unlocked rewards, and the selected view are stored in the browser's `localStorage`.
- The Standard View toggle switches to a calmer, light portfolio presentation; Gamified View restores the RPG theme.
- Project cards open accessible detail dialogs. Skills and stats expand inline.
- Each project card links to its corresponding YouTube video.
- The Play area offers two games: a responsive memory match with eight portfolio-themed pairs, moves, timer, progress, and XP rewards; and a side-scrolling portfolio adventure with keyboard/touch controls, checkpoints, and collectible crystals.

## Personalize

The profile image is `assets/images/profile.jpg` and is used on the home page. Your biography, education, achievements, skills, languages, and project summaries are in the HTML pages and can be updated as your experience grows.

## Run and publish

Open `index.html` directly in a browser to preview the site. Relative page and asset paths support both local viewing and the GitHub Pages URL above. In the repository settings, enable GitHub Pages for the branch and folder containing these files.

## Technologies

- HTML5
- CSS3 (custom properties, responsive layouts, and reduced-motion support)
- Vanilla JavaScript and browser `localStorage`
