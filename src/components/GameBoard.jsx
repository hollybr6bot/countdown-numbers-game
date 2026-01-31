import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  applyOperation,
  undoLastStep,
  endGame,
} from '../store/gameSlice'

function GameBoard() {
  const dispatch = useDispatch()
  const {
    target,
    timeRemaining,
    availableNumbers,
    intermediateResults,
    steps,
    playerResult,
  } = useSelector(state => state.game)
  
  const [draggedNumber, setDraggedNumber] = useState(null)
  const [dropTarget, setDropTarget] = useState(null)
  const [showOperatorModal, setShowOperatorModal] = useState(false)
  const [pendingOperation, setPendingOperation] = useState(null)
  
  const operators = ['+', '-', '×', '÷']
  
  const handleDragStart = (e, num) => {
    setDraggedNumber(num)
    e.dataTransfer.effectAllowed = 'move'
  }
  
  const handleDragOver = (e, num) => {
    e.preventDefault()
    if (draggedNumber && draggedNumber.id !== num.id) {
      setDropTarget(num)
    }
  }
  
  const handleDragLeave = () => {
    setDropTarget(null)
  }
  
  const handleDrop = (e, targetNum) => {
    e.preventDefault()
    if (draggedNumber && draggedNumber.id !== targetNum.id) {
      // Show operator selection modal
      setPendingOperation({
        first: draggedNumber,
        second: targetNum
      })
      setShowOperatorModal(true)
    }
    setDraggedNumber(null)
    setDropTarget(null)
  }
  
  const handleDragEnd = () => {
    setDraggedNumber(null)
    setDropTarget(null)
  }
  
  const handleOperatorSelect = (operator) => {
    if (pendingOperation) {
      dispatch(applyOperation({
        first: pendingOperation.first,
        second: pendingOperation.second,
        operator
      }))
    }
    setShowOperatorModal(false)
    setPendingOperation(null)
  }
  
  const cancelOperation = () => {
    setShowOperatorModal(false)
    setPendingOperation(null)
  }
  
  const getTimerClass = () => {
    if (timeRemaining <= 5) return 'timer critical'
    if (timeRemaining <= 10) return 'timer warning'
    return 'timer'
  }
  
  const allNumbers = [
    ...availableNumbers.filter(n => !n.used).map(n => ({ ...n, isIntermediate: false })),
    ...intermediateResults.map(n => ({ ...n, isIntermediate: true }))
  ]
  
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
      
      {/* Instructions */}
      <div className="instructions">
        Drag a number onto another to combine them
      </div>
      
      {/* All Available Numbers */}
      <div className="numbers-section">
        <h3>Numbers</h3>
        <div className="number-tiles">
          {allNumbers.map((num) => (
            <button
              key={num.id}
              className={`number-tile ${num.isIntermediate ? 'intermediate' : ''} ${
                draggedNumber?.id === num.id ? 'dragging' : ''
              } ${dropTarget?.id === num.id ? 'drop-target' : ''}`}
              draggable
              onDragStart={(e) => handleDragStart(e, num)}
              onDragOver={(e) => handleDragOver(e, num)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, num)}
              onDragEnd={handleDragEnd}
            >
              {num.value}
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
      
      {/* Operator Selection Modal */}
      {showOperatorModal && pendingOperation && (
        <div className="modal-overlay" onClick={cancelOperation}>
          <div className="operator-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-numbers">
              <span className="modal-number">{pendingOperation.first.value}</span>
              <span className="modal-operator">?</span>
              <span className="modal-number">{pendingOperation.second.value}</span>
            </div>
            <div className="modal-operators">
              {operators.map(op => (
                <button
                  key={op}
                  className="modal-operator-btn"
                  onClick={() => handleOperatorSelect(op)}
                >
                  {op}
                </button>
              ))}
            </div>
            <button className="modal-cancel" onClick={cancelOperation}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default GameBoard
