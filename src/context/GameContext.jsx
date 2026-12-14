import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const GameContext = createContext(null);

const defaultState = {
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsUsed: 0,
  completedLevels: {},
  badges: [],
  events: [],
  mitraState: 'idle',
  mitraSpeech: null,
  currentProduct: null,
  currentLevel: null,
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('metricquest_progress'));
    if (saved) {
      return { ...defaultState, ...saved };
    }
  } catch (e) {
    // ignore corrupt data
  }
  return { ...defaultState };
}

function checkBadges(state) {
  const badges = [...state.badges];
  const completedCount = Object.keys(state.completedLevels).length;

  const badgeDefs = [
    { id: 'first_step', name: 'First Step', condition: () => completedCount >= 1 },
    { id: 'high_five', name: 'High Five', condition: () => completedCount >= 5 },
    { id: 'perfect_score', name: 'Perfect Score', condition: () => Object.values(state.completedLevels).some(s => s >= 100) },
    { id: 'streak_3', name: 'On Fire', condition: () => state.bestStreak >= 3 },
    { id: 'streak_5', name: 'Unstoppable', condition: () => state.bestStreak >= 5 },
    { id: 'ten_levels', name: 'Decathlon', condition: () => completedCount >= 10 },
    { id: 'no_hints', name: 'No Help Needed', condition: () => completedCount >= 1 && state.hintsUsed === 0 },
    { id: 'all_products', name: 'Explorer', condition: () => {
      const products = new Set(Object.keys(state.completedLevels).map(k => k.replace(/-\d+$/, '')));
      return products.size >= 3;
    }},
  ];

  for (const badge of badgeDefs) {
    if (!badges.find(b => b.id === badge.id) && badge.condition()) {
      badges.push({ id: badge.id, name: badge.name, earnedAt: new Date().toISOString() });
    }
  }

  return badges;
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'START_LEVEL':
      return {
        ...state,
        currentProduct: action.payload.productId,
        currentLevel: action.payload.levelNum,
      };

    case 'COMPLETE_LEVEL': {
      const { productId, levelNum, score } = action.payload;
      const key = `${productId}-${levelNum}`;
      const prevScore = state.completedLevels[key] || 0;
      const bestScore = Math.max(prevScore, score);
      const scoreDiff = bestScore - prevScore;
      const newState = {
        ...state,
        completedLevels: { ...state.completedLevels, [key]: bestScore },
        score: state.score + scoreDiff,
      };
      newState.badges = checkBadges(newState);
      return newState;
    }

    case 'USE_HINT':
      return {
        ...state,
        hintsUsed: state.hintsUsed + 1,
      };

    case 'RESET_PROGRESS':
      return { ...defaultState };

    case 'ADD_EVENT':
      return {
        ...state,
        events: [...state.events, { ...action.payload, timestamp: new Date().toISOString() }],
      };

    case 'SET_MITRA_STATE':
      return {
        ...state,
        mitraState: action.payload,
      };

    case 'SET_MITRA_SPEECH':
      return {
        ...state,
        mitraSpeech: action.payload,
      };

    case 'INCREMENT_STREAK': {
      const newStreak = state.streak + 1;
      return {
        ...state,
        streak: newStreak,
        bestStreak: Math.max(state.bestStreak, newStreak),
      };
    }

    case 'RESET_STREAK':
      return {
        ...state,
        streak: 0,
      };

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, null, loadState);

  // Persist to localStorage on every state change
  useEffect(() => {
    localStorage.setItem('metricquest_progress', JSON.stringify(state));
  }, [state]);

  const isLevelUnlocked = useCallback((productId, levelNum) => {
    if (levelNum === 1) return true;
    // Level 5 unlocked after completing level 4 for ANY product
    if (levelNum === 5) {
      return Object.keys(state.completedLevels).some(key => key.endsWith('-4'));
    }
    // Level N+1 unlocked after completing level N for same product
    const prevKey = `${productId}-${levelNum - 1}`;
    return prevKey in state.completedLevels;
  }, [state.completedLevels]);

  const getLevelScore = useCallback((productId, levelNum) => {
    const key = `${productId}-${levelNum}`;
    return state.completedLevels[key] ?? null;
  }, [state.completedLevels]);

  const getTotalScore = useCallback(() => {
    return Object.values(state.completedLevels).reduce((sum, s) => sum + s, 0);
  }, [state.completedLevels]);

  const getProductProgress = useCallback((productId) => {
    const completed = Object.keys(state.completedLevels)
      .filter(key => key.startsWith(`${productId}-`))
      .length;
    return { completed, total: 5 };
  }, [state.completedLevels]);

  const value = {
    state,
    dispatch,
    isLevelUnlocked,
    getLevelScore,
    getTotalScore,
    getProductProgress,
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

export const useGameContext = useGame;

export default GameContext;
