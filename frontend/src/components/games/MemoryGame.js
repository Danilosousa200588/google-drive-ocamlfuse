import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../App';
import axios from 'axios';

const MemoryGame = () => {
  const navigate = useNavigate();
  const { user, updateUserPoints, API } = useContext(AppContext);
  
  const [gameState, setGameState] = useState('waiting'); // waiting, playing, finished
  const [cards, setCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [gameSize, setGameSize] = useState(4); // 4x4 grid

  const loveEmojis = ['💖', '💕', '💗', '💝', '🌹', '💍', '✨', '🦋'];

  useEffect(() => {
    if (gameState === 'playing') {
      initializeGame();
    }
  }, [gameState, gameSize]);

  useEffect(() => {
    if (flippedCards.length === 2) {
      checkMatch();
    }
  }, [flippedCards]);

  useEffect(() => {
    if (matchedCards.length === cards.length && cards.length > 0) {
      endGame();
    }
  }, [matchedCards, cards]);

  const initializeGame = () => {
    const numPairs = (gameSize * gameSize) / 2;
    const gameEmojis = loveEmojis.slice(0, numPairs);
    
    // Create pairs and shuffle
    const cardPairs = [...gameEmojis, ...gameEmojis];
    const shuffledCards = cardPairs
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false
      }))
      .sort(() => Math.random() - 0.5);

    setCards(shuffledCards);
    setFlippedCards([]);
    setMatchedCards([]);
    setScore(0);
    setAttempts(0);
  };

  const flipCard = (cardId) => {
    if (flippedCards.length >= 2) return;
    if (flippedCards.includes(cardId)) return;
    if (matchedCards.includes(cardId)) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    // Update card state
    setCards(prev => prev.map(card => 
      card.id === cardId 
        ? { ...card, isFlipped: true }
        : card
    ));
  };

  const checkMatch = () => {
    setAttempts(prev => prev + 1);
    
    setTimeout(() => {
      const [firstId, secondId] = flippedCards;
      const firstCard = cards.find(card => card.id === firstId);
      const secondCard = cards.find(card => card.id === secondId);

      if (firstCard.emoji === secondCard.emoji) {
        // Match found
        setMatchedCards(prev => [...prev, firstId, secondId]);
        setScore(prev => prev + 50);
        
        // Update card state to matched
        setCards(prev => prev.map(card => 
          (card.id === firstId || card.id === secondId)
            ? { ...card, isMatched: true }
            : card
        ));
      } else {
        // No match, flip back
        setCards(prev => prev.map(card => 
          (card.id === firstId || card.id === secondId)
            ? { ...card, isFlipped: false }
            : card
        ));
      }

      setFlippedCards([]);
    }, 1000);
  };

  const startGame = (size = 4) => {
    setGameSize(size);
    setGameState('playing');
  };

  const endGame = async () => {
    setGameState('finished');
    
    // Calculate bonus score based on attempts
    const bonusScore = Math.max(0, 200 - (attempts * 5));
    const finalScore = score + bonusScore;
    
    // Save score to backend
    try {
      await axios.post(`${API}/games/score`, {
        user_id: user.id,
        game_type: 'memory_game',
        score: finalScore
      });
      
      // Update user points
      updateUserPoints(finalScore);
      setScore(finalScore);
      
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const resetGame = () => {
    setGameState('waiting');
    setCards([]);
    setFlippedCards([]);
    setMatchedCards([]);
    setScore(0);
    setAttempts(0);
  };

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
        <div className="love-card text-center max-w-md">
          <div className="text-6xl mb-6">🧠✨</div>
          <h2 className="text-3xl font-bold text-white mb-4">Parabéns!</h2>
          <div className="text-5xl font-bold text-gradient mb-4">{score} pontos</div>
          <p className="text-white/80 mb-2">Tentativas: {attempts}</p>
          <p className="text-white/80 mb-6">
            {attempts <= 10 ? 'Memória incrível! Você é um mestre! 🧠💖' :
             attempts <= 15 ? 'Muito boa memória! Excelente trabalho! 💕' :
             attempts <= 25 ? 'Boa memória! Continue praticando! 💗' :
             'Continue exercitando sua memória do amor! 💖'}
          </p>
          
          <div className="space-y-4">
            <button onClick={() => startGame(gameSize)} className="btn-love w-full">
              🔄 Jogar Novamente
            </button>
            <button onClick={resetGame} className="btn-purple w-full">
              🎯 Escolher Dificuldade
            </button>
            <button onClick={() => navigate('/jogos')} className="btn-purple w-full">
              ← Voltar aos Jogos
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'waiting') {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
        <div className="love-card text-center max-w-md">
          <h1 className="text-4xl font-bold text-white mb-6 rainbow-text">
            🧠 Memória do Amor
          </h1>
          
          <p className="text-white/80 mb-6">Encontre os pares de emojis do amor!</p>
          
          <div className="mb-6">
            <div className="glass rounded-lg p-4">
              <p className="text-white font-bold mb-4">💡 Dica: Memorize as posições dos emojis!</p>
              <p className="text-white/80 text-sm">
                Clique em duas cartas para revelá-las. Se forem iguais, elas ficam viradas!
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Escolha a dificuldade:</h3>
            <button onClick={() => startGame(4)} className="btn-love w-full">
              🌱 Fácil (4x4 - 8 pares)
            </button>
            <button onClick={() => startGame(6)} className="btn-purple w-full">
              🔥 Difícil (6x6 - 18 pares)
            </button>
            <button onClick={() => navigate('/jogos')} className="text-white/60 hover:text-white">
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
              🧠 Memória do Amor
            </h1>
            
            <div className="flex justify-center items-center space-x-4 mb-6">
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">💜 Pontos: {score}</span>
              </div>
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">
                  🔄 Tentativas: {attempts}
                </span>
              </div>
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">
                  ✅ {matchedCards.length / 2}/{cards.length / 2}
                </span>
              </div>
            </div>
          </div>

          {/* Game Grid */}
          <div 
            className={`grid gap-3 mx-auto mb-8`}
            style={{
              gridTemplateColumns: `repeat(${gameSize}, 1fr)`,
              maxWidth: `${gameSize * 80}px`
            }}
          >
            {cards.map(card => (
              <div
                key={card.id}
                onClick={() => flipCard(card.id)}
                className={`memory-card ${card.isFlipped || card.isMatched ? 'flipped' : ''} ${card.isMatched ? 'matched' : ''}`}
                style={{ height: '70px' }}
              >
                {card.isFlipped || card.isMatched ? card.emoji : '💖'}
              </div>
            ))}
          </div>

          {/* Game Controls */}
          <div className="text-center">
            <p className="text-white/80 mb-4">💜 Use sua memória para encontrar todos os pares! 💜</p>
            <button onClick={resetGame} className="btn-purple">
              🎮 Novo Jogo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoryGame;