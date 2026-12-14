import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { GameProvider } from './context/GameContext';
import HomeScreen from './pages/HomeScreen';
import GameLevel from './pages/GameLevel';
import Results from './pages/Results';
import MitraOverlay from './components/Mitra/MitraOverlay';

function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <div className="min-h-screen relative">
          <MitraOverlay />
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/level/:productId/:levelNum" element={<GameLevel />} />
              <Route path="/results" element={<Results />} />
            </Routes>
          </AnimatePresence>
        </div>
      </BrowserRouter>
    </GameProvider>
  );
}

export default App;
