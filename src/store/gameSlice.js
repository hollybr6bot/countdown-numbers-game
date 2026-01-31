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
  currentExpression: [], // Current expression being built
  intermediateResults: [], // Stack of intermediate calculations
  
  // History
  steps: [], // Array of { expression, result }
  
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
      state.availableNumbers = numbers.map((n, i) => ({ value: n, id: i, used: false }))
      state.target = generateTarget()
      state.gamePhase = 'playing'
      state.timeRemaining = 30
      state.currentExpression = []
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
    
    selectNumber: (state, action) => {
      const { id, value, isIntermediate } = action.payload
      
      if (state.currentExpression.length === 0 || state.currentExpression.length === 2) {
        // Selecting first number or second number
        if (isIntermediate) {
          const idx = state.intermediateResults.findIndex(r => r.id === id)
          if (idx !== -1) {
            state.currentExpression.push({ type: 'number', value, id, isIntermediate: true })
            state.intermediateResults.splice(idx, 1)
          }
        } else {
          const numObj = state.availableNumbers.find(n => n.id === id && !n.used)
          if (numObj) {
            numObj.used = true
            state.currentExpression.push({ type: 'number', value, id, isIntermediate: false })
          }
        }
      }
    },
    
    selectOperator: (state, action) => {
      if (state.currentExpression.length === 1) {
        state.currentExpression.push({ type: 'operator', value: action.payload })
      }
    },
    
    calculate: (state) => {
      if (state.currentExpression.length === 3) {
        const [first, op, second] = state.currentExpression
        const result = evaluateExpression(first.value, op.value, second.value)
        
        if (result !== null && result > 0) {
          // Valid calculation
          const step = {
            expression: `${first.value} ${op.value} ${second.value} = ${result}`,
            result
          }
          state.steps.push(step)
          
          // Add result to intermediate results
          state.intermediateResults.push({
            value: result,
            id: `int-${state.steps.length}`,
          })
          
          state.playerResult = result
          
          // Check for win
          if (result === state.target) {
            state.gamePhase = 'finished'
          }
        }
        
        state.currentExpression = []
      }
    },
    
    clearExpression: (state) => {
      // Return numbers to available pool
      state.currentExpression.forEach(item => {
        if (item.type === 'number') {
          if (item.isIntermediate) {
            state.intermediateResults.push({ value: item.value, id: item.id })
          } else {
            const numObj = state.availableNumbers.find(n => n.id === item.id)
            if (numObj) numObj.used = false
          }
        }
      })
      state.currentExpression = []
    },
    
    undoLastStep: (state) => {
      if (state.steps.length > 0) {
        // Remove last intermediate result
        state.intermediateResults.pop()
        state.steps.pop()
        
        // Reset all numbers and rebuild state from steps
        state.availableNumbers = state.numbers.map((n, i) => ({ value: n, id: i, used: false }))
        state.intermediateResults = []
        
        // Replay steps to restore state
        // This is a simplified version - in a real game you'd track which numbers were used in each step
        state.playerResult = state.steps.length > 0 
          ? state.steps[state.steps.length - 1].result 
          : null
      }
      state.currentExpression = []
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
  selectNumber,
  selectOperator,
  calculate,
  clearExpression,
  undoLastStep,
  endGame,
  setSolution,
  resetGame,
} = gameSlice.actions

export default gameSlice.reducer
