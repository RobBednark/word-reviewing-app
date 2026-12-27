# word-reviewing-app

A web app to review words. Pick a preset list or add your own, look at each word, show its meaning, and mark whether you knew it.

- Each round goes through every word in the list once, in random order, before the next round starts.
- Your lists, your place in each round, and your history are saved in your browser. Nothing is sent to a server, and clearing the browser's site data erases them.

## Your own lists

Upload a `.txt`, `.csv` or `.tsv` file, or paste the words in. Put one word on each line, with an optional meaning after a comma, tab, colon, semicolon, `=`, `|` or spaced dash:

```
ephemeral, lasting a very short time
laconic, using very few words
```

## Run it

There is nothing to install or build. The page has to come from a web server, because browsers don't load JavaScript modules from `file://`:

```
npm start        # needs Python 3; then open http://localhost:8000
npm test         # needs Node 20 or later
```

To host it on GitHub Pages, set the repository's Pages source to the `main` branch and the root folder.

## Code

- `js/core.js`: rounds, shuffling, reading list files
- `js/store.js`: what is saved in the browser
- `js/presets.js`: the preset lists
- `js/app.js`: the pages
