import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';

const GamesSection = () => {
  const navigate = useNavigate();
  const { user, totalPoints } = useContext(AppContext);

  const games = [
    {
      emoji: '💖',
      title: 'Caça Corações',
      description: 'Toque nos corações que aparecem!',
      subtitle: 'Área de jogo grande na tela dedicada',
      path: '/jogos/caca-coracoes',
      bestScore: user?.game_scores?.heart_hunter || 0,
      color: 'from-pink-400 to-rose-500'
    },
    {
      emoji: '🧠',
      title: 'Memória do Amor',
      description: 'Encontre os pares de emojis!',
      subtitle: 'Cards maiores na tela dedicada',
      path: '/jogos/memoria',
      bestScore: user?.game_scores?.memory_game || 0,
      color: 'from-purple-400 to-pink-500'
    },
    {
      emoji: '❓',
      title: 'Quiz do Nosso Amor',
      description: 'Clique em "Iniciar" para começar!',
      subtitle: 'Acertos: 0/5',
      path: '/jogos/quiz',
      bestScore: user?.game_scores?.love_quiz || 0,
      color: 'from-blue-400 to-purple-500'
    },
    {
      emoji: '🎨',
      title: 'Desenhe Seu Amor',
      description: 'Desenhe com o coração!',
      subtitle: 'Canvas grande com paleta de cores',
      path: '/jogos/desenho',
      bestScore: user?.game_scores?.draw_love || 0,
      color: 'from-emerald-400 to-cyan-500'
    }
  ];

  const achievements = [
    { emoji: '🎯', title: 'Primeiro Jogo', unlocked: totalPoints > 0 },
    { emoji: '💯', title: '100 Pontos', unlocked: totalPoints >= 100 },
    { emoji: '🧠', title: 'Mestre da Memória', unlocked: (user?.game_scores?.memory_game || 0) >= 150 },
    { emoji: '🎓', title: 'Expert em Amor', unlocked: totalPoints >= 200 }
  ];

  return (
    <div className="min-h-screen bg-romantic relative overflow-hidden">
      {/* Navigation */}
      <button 
        onClick={() => navigate('/')}
        className="nav-back"
      >
        ← Voltar ao Início
      </button>

      {/* Points display */}
      <div className="points-display">
        💜 {totalPoints} Pontos do Amor
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 pt-20">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold mb-4 rainbow-text">
            🎮 Jogos do Amor
          </h1>
          <p className="text-xl text-white text-shadow">
            💜 Pontos do Amor: {totalPoints}
          </p>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full mb-12">
          {games.map((game, index) => (
            <div
              key={index}
              className="love-card cursor-pointer group relative"
            >
              <div className="text-center">
                <div className="text-5xl mb-4 emoji-pulse">{game.emoji}</div>
                <h3 className="text-2xl font-bold text-white mb-2">{game.title}</h3>
                <p className="text-white/80 mb-2">{game.description}</p>
                <p className="text-white/60 text-sm mb-4">{game.subtitle}</p>
                
                {game.bestScore > 0 && (
                  <div className="mb-4 text-yellow-300 font-bold">
                    🏆 Melhor: {game.bestScore} pts
                  </div>
                )}
                
                <button
                  onClick={() => navigate(game.path)}
                  className={`btn-love w-full bg-gradient-to-r ${game.color}`}
                >
                  🎮 Jogar {game.emoji}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Achievements Section */}
        <div className="glass rounded-2xl p-6 max-w-2xl w-full">
          <h3 className="text-2xl font-bold text-white mb-6 text-center">🏆 Conquistas do Amor</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {achievements.map((achievement, index) => (
              <div
                key={index}
                className={`text-center p-4 rounded-lg ${
                  achievement.unlocked 
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
                    : 'bg-gray-500/50 text-gray-300'
                }`}
              >
                <div className="text-3xl mb-2">{achievement.emoji}</div>
                <div className="text-sm font-bold">{achievement.title}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-white/80 floating">💜 Divirta-se jogando e acumulando pontos do amor! 💜</p>
        </div>
      </div>
    </div>
  );
};

export default GamesSection;