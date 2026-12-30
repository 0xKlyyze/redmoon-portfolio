# Scene load lab

Tools for measuring how fast a visitor sees the 3D scene. Needs `playwright-core`
(point `PLAYWRIGHT_CORE` at a copy) and, for film strips, `ffmpeg`.

```bash
# race builds against each other
PROJECTS_FIXTURE=$PWD/scripts/perf/fixtures/projects.json npm run build
scripts/perf/snapshot.sh my-idea                      # freezes .next as .perf/builds/my-idea
node scripts/perf/bench.mjs .perf/builds/before,.perf/builds/my-idea --runs 7 --profile desktop,mobile,slow

# see what the visitor sees
node scripts/perf/bench.mjs .perf/builds/my-idea --runs 1 --visitor first --film .perf/film
scripts/perf/filmstrip.sh .perf/film/my-idea-desktop-first out.jpg "400 800 1200 2000"
```

`SEEN` is when the still has downloaded (it paints about 0.1-0.25 s later), or the first
live frame if there is none. `SCENE` is the first full live frame, `late` counts shaders linked after it (should be 0). See the header of
`bench.mjs` for what a machine without a GPU can and cannot tell you.

## After changing how the scene looks

Its opening view is also a still in `public/scene`. Regenerate it, or visitors
see the old look dissolve into the new one:

```bash
npm run build && scripts/perf/snapshot.sh poster
node scripts/perf/poster.mjs .perf/builds/poster v2   # files are cached forever: bump the version
```

Then update `SCENE_POSTERS` in `lib/sceneAssets.ts` and delete the old files.
`npm run build` ends with `perf:check`, which enforces the budgets.
