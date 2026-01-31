import { createSlice } from '@reduxjs/toolkit'

const LARGE_NUMBERS = [25, 50, 75, 100]
const SMALL_NUMBERS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10]

const generateNumbers = (largeCount) => {
  const shuffledLarge = [...LARGE_NUMBERS].sort(() => Math.random() - 0.5)
  const shuffledSmall = [...SMALL_NUMBERS].sort(() => Math.random() - 0.5)
  
  const selected = [
    ...shuffledLarge.slice(0, largeCount),
    ...shuffledSmall.slice(0, 6 - largeCount)
  ]
  
  return selected.sort(() => Math.random() - 0.5)
}

const generateTarget = () => {
  return Math.floor(Math.random() * 899) + 101 // 101-999
}

const initialState = {
  // Game setup
  numbers: [],
  target: null,
  largeCount: 2,
  
  // Game state
  gamePhase: 'setup', // 'setup' | 'playing' | 'finished'
  timeRemaining: 30,
  
  // Player's working area
  availableNumbers: [], // Numbers still available to use
  intermediateResults: [], // Results from calculations
  
  // History
  steps: [], // Array of { expression, result, usedIds }
  
  // Results
  playerResult: null,
  solution: null,
}

const evaluateExpression = (a, op, b) => {
  switch (op) {
    case '+': return a + b
    case '-': return a - b > 0 ? a - b : null // Must be positive
    case '×': return a * b
    case '÷': return b !== 0 && a % b === 0 ? a / b : null // Must divide evenly
    default: return null
  }
}

export const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setLargeCount: (state, action) => {
      state.largeCount = action.payload
    },
    
    startGame: (state) => {
      const numbers = generateNumbers(state.largeCount)
      state.numbers = numbers
      state.availableNumbers = numbers.map((n, i) => ({ value: n, id: `num-${i}`, used: false }))
      state.target = generateTarget()
      state.gamePhase = 'playing'
      state.timeRemaining = 30
      state.intermediateResults = []
      state.steps = []
      state.playerResult = null
      state.solution = null
    },
    
    tick: (state) => {
      if (state.gamePhase === 'playing' && state.timeRemaining > 0) {
        state.timeRemaining -= 1
        if (state.timeRemaining === 0) {
          state.gamePhase = 'finished'
        }
      }
    },
    
    applyOperation: (state, action) => {
      const { first, second, operator } = action.payload
      
      const result = evaluateExpression(first.value, operator, second.value)
      
      if (result !== null && result > 0) {
        // Mark original numbers as used
        if (first.isIntermediate) {
          state.intermediateResults = state.intermediateResults.filter(n => n.id !== first.id)
        } else {
          const numObj = state.availableNumbers.find(n => n.id === first.id)
          if (numObj) numObj.used = true
        }
        
        if (second.isIntermediate) {
          state.intermediateResults = state.intermediateResults.filter(n => n.id !== second.id)
        } else {
          const numObj = state.availableNumbers.find(n => n.id === second.id)
          if (numObj) numObj.used = true
        }
        
        // Add step to history
        const step = {
          expression: `${first.value} ${operator} ${second.value} = ${result}`,
          result,
          firstId: first.id,
          secondId: second.id,
          firstIsIntermediate: first.isIntermediate,
          secondIsIntermediate: second.isIntermediate,
          firstValue: first.value,
          secondValue: second.value,
        }
        state.steps.push(step)
        
        // Add result to intermediate results
        state.intermediateResults.push({
          value: result,
          id: `result-${state.steps.length}`,
        })
        
        state.playerResult = result
        
        // Check for win
        if (result === state.target) {
          state.gamePhase = 'finished'
        }
      }
    },
    
    undoLastStep: (state) => {
      if (state.steps.length > 0) {
        const lastStep = state.steps.pop()
        
        // Remove the result that was created
        state.intermediateResults.pop()
        
        // Restore the numbers that were used
        if (lastStep.firstIsIntermediate) {
          state.intermediateResults.push({
            value: lastStep.firstValue,
            id: lastStep.firstId,
          })
        } else {
          const numObj = state.availableNumbers.find(n => n.id === lastStep.firstId)
          if (numObj) numObj.used = false
        }
        
        if (lastStep.secondIsIntermediate) {
          state.intermediateResults.push({
            value: lastStep.secondValue,
            id: lastStep.secondId,
          })
        } else {
          const numObj = state.availableNumbers.find(n => n.id === lastStep.secondId)
          if (numObj) numObj.used = false
        }
        
        // Update player result
        state.playerResult = state.steps.length > 0 
          ? state.steps[state.steps.length - 1].result 
          : null
      }
    },
    
    endGame: (state) => {
      state.gamePhase = 'finished'
    },
    
    setSolution: (state, action) => {
      state.solution = action.payload
    },
    
    resetGame: (state) => {
      return { ...initialState, largeCount: state.largeCount }
    },
  },
})

export const {
  setLargeCount,
  startGame,
  tick,
  applyOperation,
  undoLastStep,
  endGame,
  setSolution,
  resetGame,
} = gameSlice.actions

export default gameSlice.reducer
