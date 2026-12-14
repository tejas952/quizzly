# Quizzly

A timed multiple-choice quiz app built with vanilla JavaScript and the free [Open Trivia DB](https://opentdb.com/) API.

## Features

- 🎯 Choose category, difficulty, and number of questions (5/10/15)
- ⏱️ 30-second timer per question with a shrinking progress bar
- 🏆 Speed bonus points for fast correct answers
- 📊 End screen with final score and answer review
- 🔌 Automatic fallback to a built-in offline question set when the API is unavailable

## Run locally

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

An internet connection enables the full question bank; the offline set works without it.

## License

MIT © Tejas Garad
