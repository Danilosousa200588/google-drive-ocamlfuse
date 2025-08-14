import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../App';
import axios from 'axios';

const HeartHunterGame = () => {
  const navigate = useNavigate();
  const { user, updateUserPoints, API } = useContext(AppContext);
  
  const [gameState, setGameState] = useState('waiting'); // waiting, playing, finished
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [hearts, setHearts] = useState([]);
  const [gameArea, setGameArea] = useState({ width: 0, height: 0 });

  const heartTypes = [
    { emoji: '💖', points: 10, size: 2, color: 'text-pink-500' },
    { emoji: '💕', points: 15, size: 1.8, color: 'text-red-500' },
    { emoji: '💗', points: 20, size: 1.6, color: 'text-purple-500' },
    { emoji: '💝', points: 25, size: 1.4, color: 'text-yellow-500' },
    { emoji: '✨', points: 50, size: 1.2, color: 'text-blue-400' }
  ];

  useEffect(() => {
    // Set game area size
    setGameArea({ width: window.innerWidth - 100, height: 400 });
  }, []);

  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      endGame();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  useEffect(() => {
    let heartSpawner;
    if (gameState === 'playing') {
      heartSpawner = setInterval(() => {
        spawnHeart();
      }, 800);
    }
    return () => clearInterval(heartSpawner);
  }, [gameState, gameArea]);

  const spawnHeart = () => {
    if (gameArea.width === 0 || gameArea.height === 0) return;

    const heartType = heartTypes[Math.floor(Math.random() * heartTypes.length)];
    const newHeart = {
      id: Date.now() + Math.random(),
      ...heartType,
      x: Math.random() * (gameArea.width - 60),
      y: Math.random() * (gameArea.height - 60),
      disappearTime: Date.now() + 3000 // Disappear after 3 seconds
    };

    setHearts(prev => [...prev, newHeart]);

    // Remove heart after disappear time
    setTimeout(() => {
      setHearts(prev => prev.filter(heart => heart.id !== newHeart.id));
    }, 3000);
  };

  const hitHeart = (heartId) => {
    const heart = hearts.find(h => h.id === heartId);
    if (heart) {
      setScore(prev => prev + heart.points);
      setHearts(prev => prev.filter(h => h.id !== heartId));
      
      // Add visual feedback
      const heartElement = document.getElementById(`heart-${heartId}`);
      if (heartElement) {
        heartElement.classList.add('success-animation');
      }
    }
  };

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(30);
    setHearts([]);
  };

  const endGame = async () => {
    setGameState('finished');
    setHearts([]);
    
    // Save score to backend
    try {
      await axios.post(`${API}/games/score`, {
        user_id: user.id,
        game_type: 'heart_hunter',
        score: score
      });
      
      // Update user points
      updateUserPoints(score);
      
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const resetGame = () => {
    setGameState('waiting');
    setScore(0);
    setTimeLeft(30);
    setHearts([]);
  };

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
        <div className="love-card text-center max-w-md">
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-bold text-white mb-4">Jogo Finalizado!</h2>
          <div className="text-5xl font-bold text-gradient mb-4">{score} pontos</div>
          <p className="text-white/80 mb-6">
            {score >= 500 ? 'Incrível! Você é um verdadeiro caçador de corações! 💖' :
             score >= 300 ? 'Muito bom! Você tem reflexos rápidos! 💕' :
             score >= 150 ? 'Bom trabalho! Continue praticando! 💗' :
             'Continue tentando! O amor requer prática! 💖'}
          </p>
          
          <div className="space-y-4">
            <button onClick={resetGame} className="btn-love w-full">
              🔄 Jogar Novamente
            </button>
            <button onClick={() => navigate('/jogos')} className="btn-purple w-full">
              ← Voltar aos Jogos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-romantic relative overflow-hidden">
      {/* Navigation */}
      <button 
        onClick={() => navigate('/jogos')}
        className="nav-back"
      >
        ← Voltar aos Jogos
      </button>

      {/* Game UI */}
      <div className="relative z-10 p-4 pt-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 rainbow-text">
              💖 Caça Corações
            </h1>
            
            <div className="flex justify-center items-center space-x-8 mb-6">
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">💖 Pontos: {score}</span>
              </div>
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">
                  ⏰ Tempo: {timeLeft}s
                </span>
              </div>
            </div>

            {gameState === 'waiting' && (
              <div className="text-center">
                <p className="text-white/80 mb-6">
                  Clique nos corações que aparecem!
                </p>
                <div className="mb-6">
                  <div className="glass rounded-lg p-4 max-w-md mx-auto">
                    <p className="text-white font-bold mb-2">💡 Dica: Corações diferentes valem pontos diferentes!</p>
                    <div className="grid grid-cols-5 gap-2 text-sm">
                      {heartTypes.map((type, index) => (
                        <div key={index} className="text-center">
                          <div className={`text-2xl ${type.color}`}>{type.emoji}</div>
                          <div className="text-white/80">{type.points}pts</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={startGame} className="btn-love text-xl px-8 py-4">
                  🎮 Iniciar Jogo
                </button>
              </div>
            )}
          </div>

          {/* Game Area */}
          {gameState === 'playing' && (
            <div className="relative">
              <div 
                className="game-area mx-auto"
                style={{ 
                  width: Math.min(gameArea.width, 800),
                  height: gameArea.height 
                }}
              >
                {hearts.map(heart => (
                  <div
                    key={heart.id}
                    id={`heart-${heart.id}`}
                    className="heart-target"
                    style={{
                      left: `${heart.x}px`,
                      top: `${heart.y}px`,
                      fontSize: `${heart.size}rem`,
                      animationDuration: `${1 + Math.random()}s`
                    }}
                    onClick={() => hitHeart(heart.id)}
                  >
                    {heart.emoji}
                  </div>
                ))}
              </div>
              
              <div className="text-center mt-6">
                <p className="text-white/80">💕 Seja rápida! Os corações desaparecem! 💕</p>
                <button 
                  onClick={endGame} 
                  className="btn-purple mt-4"
                >
                  ⏹️ Parar Jogo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeartHunterGame;