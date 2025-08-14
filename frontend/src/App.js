import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Components
import HomePage from './components/HomePage';
import GamesSection from './components/GamesSection';
import HeartHunterGame from './components/games/HeartHunterGame';
import MemoryGame from './components/games/MemoryGame';
import LoveQuizGame from './components/games/LoveQuizGame';
import DrawLoveGame from './components/games/DrawLoveGame';
import AdventuresSection from './components/AdventuresSection';
import CardsSection from './components/CardsSection';
import MomentsSection from './components/MomentsSection';
import LoadingScreen from './components/LoadingScreen';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Main App Context
export const AppContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalPoints, setTotalPoints] = useState(0);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Check if user exists in localStorage
      let userData = localStorage.getItem('loveAppUser');
      
      if (!userData) {
        // Create a new user
        const response = await axios.post(`${API}/users`, {
          name: 'Visitante do Amor'
        });
        userData = response.data;
        localStorage.setItem('loveAppUser', JSON.stringify(userData));
      } else {
        userData = JSON.parse(userData);
        // Fetch updated user data
        try {
          const response = await axios.get(`${API}/users/${userData.id}`);
          userData = response.data;
          localStorage.setItem('loveAppUser', JSON.stringify(userData));
        } catch (error) {
          console.log('Error fetching user, using cached data');
        }
      }

      setUser(userData);
      setTotalPoints(userData.total_points || 0);
      
      // Fetch user achievements
      try {
        const achResponse = await axios.get(`${API}/achievements/${userData.id}`);
        setAchievements(achResponse.data || []);
      } catch (error) {
        console.log('Error fetching achievements');
      }

    } catch (error) {
      console.error('Error initializing app:', error);
      // Create fallback user
      const fallbackUser = {
        id: 'fallback-' + Date.now(),
        name: 'Visitante do Amor',
        total_points: 0,
        game_scores: {},
        achievements: []
      };
      setUser(fallbackUser);
      localStorage.setItem('loveAppUser', JSON.stringify(fallbackUser));
    } finally {
      // Show loading screen for at least 2 seconds
      setTimeout(() => setLoading(false), 2000);
    }
  };

  const updateUserPoints = async (points) => {
    const newTotal = totalPoints + points;
    setTotalPoints(newTotal);
    
    // Update user in localStorage
    if (user) {
      const updatedUser = { ...user, total_points: newTotal };
      setUser(updatedUser);
      localStorage.setItem('loveAppUser', JSON.stringify(updatedUser));
    }
  };

  const contextValue = {
    user,
    setUser,
    totalPoints,
    updateUserPoints,
    achievements,
    setAchievements,
    API
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className="App">
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/jogos" element={<GamesSection />} />
            <Route path="/jogos/caca-coracoes" element={<HeartHunterGame />} />
            <Route path="/jogos/memoria" element={<MemoryGame />} />
            <Route path="/jogos/quiz" element={<LoveQuizGame />} />
            <Route path="/jogos/desenho" element={<DrawLoveGame />} />
            <Route path="/aventuras" element={<AdventuresSection />} />
            <Route path="/cartas" element={<CardsSection />} />
            <Route path="/momentos" element={<MomentsSection />} />
          </Routes>
        </Router>
      </div>
    </AppContext.Provider>
  );
}

export default App;