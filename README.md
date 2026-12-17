# XCOM: The Miniatures Game Versus Mode Builder

A list builder for the versus (player against player) mode of XCOM: The Miniatures Game (Modiphius). Build an XCOM squad or an alien force to a points limit, check it against the book's force rules, and print every unit's profile, weapons and rules on a sheet.

Built with React, Vite and Astryx.

## Running It

```
npm install
npm run dev
```

`npm test` runs the rules tests. `npm run theme` rebuilds the Astryx theme after a change in `src/theme/`.

## Sources

Points, profiles, weapons and rules come from the XCOM: The Miniatures Game Core Rules. Token art is from the book's token sheet (page 263). Builder defaults the book leaves open are listed in `notes/RULINGS.md`.
