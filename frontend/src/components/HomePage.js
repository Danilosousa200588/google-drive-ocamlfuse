import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';

const HomePage = () => {
  const navigate = useNavigate();
  const { user, totalPoints, achievements } = useContext(AppContext);

  const menuItems = [
    {
      emoji: '💌',
      title: 'Cartas do Coração',
      description: 'Mensagens especiais escritas com amor',
      path: '/cartas',
      color: 'from-pink-400 to-rose-500'
    },
    {
      emoji: '💍',
      title: 'Nossos Momentos',
      description: 'Os melhores momentos da nossa história',
      path: '/momentos',
      color: 'from-purple-400 to-pink-500'
    },
    {
      emoji: '🎮',
      title: 'Jogos do Amor',
      description: '4 jogos divertidos',
      path: '/jogos',
      color: 'from-blue-400 to-purple-500',
      badge: '4 Jogos'
    },
    {
      emoji: '📖',
      title: 'Aventuras Interativas',
      description: 'Histórias com finais múltiplos',
      path: '/aventuras',
      color: 'from-emerald-400 to-cyan-500'
    }
  ];

  return (
    <div className="min-h-screen bg-romantic relative overflow-hidden">
      {/* Background particles */}
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
              fontSize: `${1 + Math.random()}rem`
            }}
          >
            {['💖', '✨', '🌟', '💕', '🌸', '🦋'][Math.floor(Math.random() * 6)]}
          </div>
        ))}
      </div>

      {/* Points display */}
      <div className="points-display">
        🏆 {totalPoints} pts
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-8xl font-bold mb-4 rainbow-text">
            💖 {user?.name || 'Emanuele'} 💖
          </h1>
          <p className="text-2xl text-white text-shadow floating">
            ✨ Seu mundo de amor te espera ✨
          </p>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
          {menuItems.map((item, index) => (
            <div
              key={index}
              onClick={() => navigate(item.path)}
              className="love-card cursor-pointer group relative"
            >
              {item.badge && (
                <div className="absolute -top-3 -right-3 bg-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {item.badge}
                </div>
              )}
              
              <div className="text-center">
                <div className="text-6xl mb-4 emoji-pulse">{item.emoji}</div>
                <h3 className="text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-white/80 mb-4">{item.description}</p>
                
                <div className={`btn-love w-full bg-gradient-to-r ${item.color}`}>
                  {item.title === 'Jogos do Amor' ? '🎮 Jogar' : 
                   item.title === 'Cartas do Coração' ? '💕 Ler Cartas' :
                   item.title === 'Nossos Momentos' ? '💖 Ver Momentos' :
                   '📖 Aventurar'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-12 text-center">
          <div className="glass rounded-2xl p-6 max-w-md mx-auto">
            <h3 className="text-xl font-bold text-white mb-4">📊 Suas Conquistas</h3>
            <div className="grid grid-cols-3 gap-4 text-white">
              <div>
                <div className="text-2xl">💕</div>
                <div className="font-bold">Amor ∞</div>
              </div>
              <div>
                <div className="text-2xl">🎮</div>
                <div className="font-bold">{Object.keys(user?.game_scores || {}).length} Jogos</div>
              </div>
              <div>
                <div className="text-2xl">🏆</div>
                <div className="font-bold">{achievements.length} Conquistas</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-white/80 floating">💖 Feito com amor 💖</p>
          <p className="text-white/60 mt-2">🌟 Escolha uma opção acima e vamos começar nossa jornada de amor! 🌟</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;