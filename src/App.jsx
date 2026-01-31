import { useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { tick, endGame, setSolution } from './store/gameSlice'
import { solve } from './utils/solver'
import SetupScreen from './components/SetupScreen'
import GameBoard from './components/GameBoard'
import ResultsScreen from './components/ResultsScreen'
import './App.css'

function App() {
  const dispatch = useDispatch()
  const { gamePhase, numbers, target } = useSelector(state => state.game)
  
  // Timer
  useEffect(() => {
    if (gamePhase !== 'playing') return
    
    const interval = setInterval(() => {
      dispatch(tick())
    }, 1000)
    
    return () => clearInterval(interval)
  }, [gamePhase, dispatch])
  
  // Solve when game ends
  useEffect(() => {
    if (gamePhase === 'finished' && numbers.length > 0) {
      // Run solver in a timeout to not block UI
      setTimeout(() => {
        const solution = solve(numbers, target)
        dispatch(setSolution(solution))
      }, 100)
    }
  }, [gamePhase, numbers, target, dispatch])
  
  return (
    <div className="app">
      <header className="header">
        <h1>COUNTDOWN</h1>
        <p className="subtitle">Numbers Game</p>
      </header>
      
      <main className="main">
        {gamePhase === 'setup' && <SetupScreen />}
        {gamePhase === 'playing' && <GameBoard />}
        {gamePhase === 'finished' && <ResultsScreen />}
      </main>
      
      <footer className="footer">
        <p>Use the six numbers to reach the target</p>
      </footer>
    </div>
  )
}

export default App
