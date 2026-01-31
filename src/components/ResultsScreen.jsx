import { useSelector, useDispatch } from 'react-redux'
import { resetGame } from '../store/gameSlice'

function ResultsScreen() {
  const dispatch = useDispatch()
  const { target, playerResult, steps, solution } = useSelector(state => state.game)
  
  const difference = playerResult !== null ? Math.abs(target - playerResult) : null
  const gotExact = difference === 0
  
  const getScore = () => {
    if (difference === null) return 0
    if (difference === 0) return 10
    if (difference <= 5) return 7
    if (difference <= 10) return 5
    return 0
  }
  
  const getMessage = () => {
    if (difference === null) return "No answer submitted"
    if (difference === 0) return "Perfect! You got the exact answer!"
    if (difference <= 5) return "Very close! Within 5 of the target."
    if (difference <= 10) return "Good effort! Within 10 of the target."
    return "Keep practicing!"
  }
  
  return (
    <div className="results-screen">
      <div className="results-card">
        <h2>Round Complete!</h2>
        
        <div className="target-result">
          <div className="target-box">
            <span className="label">Target</span>
            <span className="value">{target}</span>
          </div>
          <div className="arrow">→</div>
          <div className="answer-box">
            <span className="label">Your Answer</span>
            <span className="value">{playerResult ?? '—'}</span>
          </div>
        </div>
        
        <div className={`score-display ${gotExact ? 'perfect' : ''}`}>
          <span className="score-value">{getScore()}</span>
          <span className="score-label">points</span>
        </div>
        
        <p className="message">{getMessage()}</p>
        
        {steps.length > 0 && (
          <div className="your-solution">
            <h3>Your Solution</h3>
            <div className="solution-steps">
              {steps.map((step, i) => (
                <div key={i} className="solution-step">{step.expression}</div>
              ))}
            </div>
          </div>
        )}
        
        {solution && (
          <div className="optimal-solution">
            <h3>
              {solution.exact ? 'A Solution' : `Best Possible (${solution.difference} away)`}
            </h3>
            {solution.steps && solution.steps.length > 0 ? (
              <div className="solution-steps">
                {solution.steps.map((step, i) => (
                  <div key={i} className="solution-step">{step}</div>
                ))}
              </div>
            ) : (
              <p className="no-solution">One of the numbers equals the target!</p>
            )}
          </div>
        )}
        
        <button 
          className="play-again-btn"
          onClick={() => dispatch(resetGame())}
        >
          Play Again
        </button>
      </div>
    </div>
  )
}

export default ResultsScreen
