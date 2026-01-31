// Countdown Numbers Solver
// Uses recursive search to find exact or closest solution

const operations = [
  { symbol: '+', fn: (a, b) => a + b, valid: () => true },
  { symbol: '-', fn: (a, b) => a - b, valid: (a, b) => a > b },
  { symbol: '×', fn: (a, b) => a * b, valid: () => true },
  { symbol: '÷', fn: (a, b) => a / b, valid: (a, b) => b !== 0 && a % b === 0 },
]

export const solve = (numbers, target) => {
  let bestSolution = null
  let bestDiff = Infinity
  
  const search = (available, steps) => {
    // Check if any available number is the target
    for (const num of available) {
      const diff = Math.abs(num.value - target)
      if (diff < bestDiff) {
        bestDiff = diff
        bestSolution = [...steps]
        if (diff === 0) return true // Exact match found
      }
    }
    
    // Try all pairs of numbers with all operations
    for (let i = 0; i < available.length; i++) {
      for (let j = 0; j < available.length; j++) {
        if (i === j) continue
        
        const a = available[i]
        const b = available[j]
        
        for (const op of operations) {
          if (!op.valid(a.value, b.value)) continue
          
          const result = op.fn(a.value, b.value)
          if (result <= 0 || !Number.isInteger(result)) continue
          
          // Create new available array without used numbers, plus result
          const newAvailable = available
            .filter((_, idx) => idx !== i && idx !== j)
            .concat({ value: result, expr: `${a.value} ${op.symbol} ${b.value}` })
          
          const newSteps = [...steps, `${a.value} ${op.symbol} ${b.value} = ${result}`]
          
          if (search(newAvailable, newSteps)) {
            return true // Propagate exact match
          }
        }
      }
    }
    
    return false
  }
  
  const initialAvailable = numbers.map(n => ({ value: n, expr: String(n) }))
  search(initialAvailable, [])
  
  return {
    steps: bestSolution,
    difference: bestDiff,
    exact: bestDiff === 0
  }
}
