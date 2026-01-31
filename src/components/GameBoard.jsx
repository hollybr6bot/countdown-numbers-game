import { useSelector, useDispatch } from 'react-redux'
import {
  selectNumber,
  selectOperator,
  calculate,
  clearExpression,
  undoLastStep,
  endGame,
} from '../store/gameSlice'

function GameBoard() {
  const dispatch = useDispatch()
  const {
    target,
    timeRemaining,
    availableNumbers,
    currentExpression,
    intermediateResults,
    steps,
    playerResult,
  } = useSelector(state => state.game)
  
  const operators = ['+', '-', '×', '÷']
  
  const handleNumberClick = (num) => {
    dispatch(selectNumber(num))
    // Auto-calculate when expression is complete
    setTimeout(() => {
      dispatch(calculate())
    }, 50)
  }
  
  const getTimerClass = () => {
    if (timeRemaining <= 5) return 'timer critical'
    if (timeRemaining <= 10) return 'timer warning'
    return 'timer'
  }
  
  const formatExpression = () => {
    return currentExpression.map((item, i) => (
      <span key={i} className={`expr-item ${item.type}`}>
        {item.value}
      </span>
    ))
  }
  
  return (
    <div className="game-board">
      {/* Target and Timer */}
      <div className="game-header">
        <div className="target-display">
          <span className="target-label">TARGET</span>
          <span className="target-value">{target}</span>
        </div>
        <div className={getTimerClass()}>
          <span className="timer-value">{timeRemaining}</span>
          <span className="timer-label">seconds</span>
        </div>
      </div>
      
      {/* Current Expression */}
      <div className="expression-area">
        <div className="current-expression">
          {currentExpression.length > 0 ? formatExpression() : (
            <span className="placeholder">Select a number...</span>
          )}
        </div>
      </div>
      
      {/* Available Numbers */}
      <div className="numbers-section">
        <h3>Numbers</h3>
        <div className="number-tiles">
          {availableNumbers.map((num) => (
            <button
              key={num.id}
              className={`number-tile ${num.used ? 'used' : ''}`}
              onClick={() => !num.used && handleNumberClick({ 
                id: num.id, 
                value: num.value, 
                isIntermediate: false 
              })}
              disabled={num.used}
            >
              {num.value}
            </button>
          ))}
        </div>
      </div>
      
      {/* Intermediate Results */}
      {intermediateResults.length > 0 && (
        <div className="intermediate-section">
          <h3>Working Numbers</h3>
          <div className="intermediate-tiles">
            {intermediateResults.map((num) => (
              <button
                key={num.id}
                className="number-tile intermediate"
                onClick={() => handleNumberClick({ 
                  id: num.id, 
                  value: num.value, 
                  isIntermediate: true 
                })}
              >
                {num.value}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Operators */}
      <div className="operators-section">
        <div className="operator-buttons">
          {operators.map(op => (
            <button
              key={op}
              className="operator-btn"
              onClick={() => dispatch(selectOperator(op))}
              disabled={currentExpression.length !== 1}
            >
              {op}
            </button>
          ))}
        </div>
      </div>
      
      {/* Steps History */}
      {steps.length > 0 && (
        <div className="steps-section">
          <h3>Your Steps</h3>
          <div className="steps-list">
            {steps.map((step, i) => (
              <div key={i} className="step">
                {step.expression}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Player Result */}
      {playerResult !== null && (
        <div className={`result-display ${playerResult === target ? 'exact' : ''}`}>
          <span className="result-label">Current:</span>
          <span className="result-value">{playerResult}</span>
          {playerResult === target && <span className="exact-badge">EXACT!</span>}
        </div>
      )}
      
      {/* Action Buttons */}
      <div className="action-buttons">
        <button 
          className="action-btn clear"
          onClick={() => dispatch(clearExpression())}
          disabled={currentExpression.length === 0}
        >
          Clear
        </button>
        <button 
          className="action-btn undo"
          onClick={() => dispatch(undoLastStep())}
          disabled={steps.length === 0}
        >
          Undo
        </button>
        <button 
          className="action-btn done"
          onClick={() => dispatch(endGame())}
        >
          Done
        </button>
      </div>
    </div>
  )
}

export default GameBoard
