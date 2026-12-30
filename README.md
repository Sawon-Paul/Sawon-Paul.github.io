# Sawon Paul's portfolio

My portfolio site: https://sawon-paul.github.io

Built with React, TypeScript, Vite and Motion. The hero is a canvas animation based on my thesis on pedestrian behaviour: a figure made of 17 body keypoints walks toward the cursor, with its possible paths drawn ahead.

## Run it

```
npm install
npm run dev
```

## Change it

- All text and projects are in `src/data.ts`.
- Project screenshots are in `public/projects`.
- The CV is `public/Sawon_Paul_CV.pdf`. Replace the file to update it, and leave the phone number out.
- `npm run share` rebuilds the picture shown when the link is shared.
- Every push to `main` builds and publishes the site.

## Test it

`npm run build`, then `npm test`. The tests need Google Chrome and cover desktop, phone, reduced motion and accessibility.
