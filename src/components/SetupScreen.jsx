import { useSelector, useDispatch } from 'react-redux'
import { setLargeCount, startGame } from '../store/gameSlice'

function SetupScreen() {
  const dispatch = useDispatch()
  const { largeCount } = useSelector(state => state.game)
  
  return (
    <div className="setup-screen">
      <div className="setup-card">
        <h2>How many large numbers?</h2>
        <p className="setup-hint">Large: 25, 50, 75, 100 | Small: 1-10</p>
        
        <div className="large-count-selector">
          {[0, 1, 2, 3, 4].map(count => (
            <button
              key={count}
              className={`count-btn ${largeCount === count ? 'active' : ''}`}
              onClick={() => dispatch(setLargeCount(count))}
            >
              {count}
            </button>
          ))}
        </div>
        
        <div className="selection-preview">
          <span className="large-preview">{largeCount} large</span>
          <span className="small-preview">{6 - largeCount} small</span>
        </div>
        
        <button 
          className="start-btn"
          onClick={() => dispatch(startGame())}
        >
          START GAME
        </button>
      </div>
    </div>
  )
}

export default SetupScreen
