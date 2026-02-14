import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import MainMenu from './pages/MainMenu';
import CharacterCreation from './pages/CharacterCreation';
import GameScreen from './pages/GameScreen';
import GameOver from './pages/GameOver';

function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/create/:slot" element={<CharacterCreation />} />
          <Route path="/game" element={<GameScreen />} />
          <Route path="/game-over" element={<GameOver />} />
        </Routes>
      </BrowserRouter>
    </GameProvider>
  );
}

export default App;
