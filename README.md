# Countdown Numbers Game 🔢

A web-based implementation of the classic Countdown Numbers Game, built with React and Redux.

![Countdown Numbers Game](https://img.shields.io/badge/React-18-blue) ![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.0-purple) ![Vite](https://img.shields.io/badge/Vite-5-yellow)

## 🎮 How to Play

1. **Choose your numbers**: Select how many "large" numbers (25, 50, 75, 100) you want. The rest will be "small" numbers (1-10).

2. **Hit the target**: You have 30 seconds to reach the randomly generated target (101-999) using basic arithmetic:
   - Addition (+)
   - Subtraction (-)
   - Multiplication (×)
   - Division (÷)

3. **Rules**:
   - Each number can only be used once
   - All intermediate results must be positive whole numbers
   - You don't have to use all six numbers

## 🏆 Scoring

- **10 points** - Exact answer
- **7 points** - Within 5 of the target
- **5 points** - Within 10 of the target
- **0 points** - More than 10 away

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Redux Toolkit** - State management
- **Vite** - Build tool
- **CSS3** - Styling with custom properties

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📁 Project Structure

```
src/
├── components/
│   ├── SetupScreen.jsx    # Number selection
│   ├── GameBoard.jsx      # Main gameplay
│   └── ResultsScreen.jsx  # Score & solution
├── store/
│   ├── store.js           # Redux store
│   └── gameSlice.js       # Game state & logic
├── utils/
│   └── solver.js          # Auto-solver algorithm
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## 🧮 The Solver

The game includes an automatic solver that finds the optimal (or closest) solution using recursive search with pruning. After each round, it shows you how the target could be reached.

## 📺 About Countdown

This game is based on the Numbers Round from the British TV game show [Countdown](https://en.wikipedia.org/wiki/Countdown_(game_show)), which has been running since 1982.

## 📄 License

MIT
