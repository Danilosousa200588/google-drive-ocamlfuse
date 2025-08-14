import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';

const MomentsSection = () => {
  const navigate = useNavigate();
  const { user } = useContext(AppContext);

  const moments = [
    {
      emoji: '💕',
      title: 'Primeiro Encontro',
      description: 'O dia em que nossos olhares se cruzaram pela primeira vez...',
      date: 'Março 2024',
      story: 'Lembro como se fosse ontem. Você entrou na sala e tudo pareceu mais colorido. Foi nesse momento que soube que minha vida mudaria para sempre.'
    },
    {
      emoji: '🌟',
      title: 'Nossa Primeira Conversa',
      description: 'Horas falando e o tempo passou voando...',
      date: 'Março 2024',
      story: 'Conversamos até altas horas da madrugada. Cada palavra sua era uma descoberta, cada riso seu era música para meus ouvidos.'
    },
    {
      emoji: '💖',
      title: 'O Primeiro "Eu Te Amo"',
      description: 'As três palavras mais importantes das nossas vidas...',
      date: 'Abril 2024',
      story: 'Estava nervoso, mas sabia que tinha que dizer. Quando você respondeu "Eu também te amo", o mundo ficou mais bonito.'
    },
    {
      emoji: '🎂',
      title: 'Seu Aniversário',
      description: 'O dia mais especial para a pessoa mais especial...',
      date: 'Setembro 2024',
      story: 'Organizei tudo com tanto carinho. Ver seu sorriso naquele dia foi o melhor presente que eu poderia receber.'
    },
    {
      emoji: '🌙',
      title: 'Noites Estreladas',
      description: 'Observando as estrelas e fazendo planos juntos...',
      date: 'Vários momentos',
      story: 'Deitados no gramado, olhando para o céu. Cada estrela era um sonho que queremos realizar juntos.'
    },
    {
      emoji: '📸',
      title: 'Nossas Fotos Bobas',
      description: 'Momentos espontâneos que se tornaram preciosos...',
      date: 'Sempre',
      story: 'As selfies aleatórias, as caretas, os momentos bobos... Cada foto conta uma história do nosso amor.'
    }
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

      {/* Main content */}
      <div className="relative z-10 p-4 pt-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-bold mb-4 rainbow-text">
              💍 Nossos Melhores Momentos Juntos
            </h1>
          </div>

          {/* Introduction */}
          <div className="love-card mb-12 max-w-3xl mx-auto text-center">
            <div className="story-text">
              Cada instante ao seu lado se transformou em uma lembrança especial. 
              Desde nosso primeiro olhar até as conversas mais simples, 
              tudo com você tem um valor único.
            </div>
            <div className="story-text mt-6">
              Lembro das risadas, dos abraços, das fotos bobas e dos sonhos que fomos construindo juntos. 
              São detalhes que marcaram minha vida de um jeito lindo e verdadeiro.
            </div>
            <div className="story-text mt-6">
              Abaixo estão nossos melhores momentos juntos — 
              e o mais bonito é saber que muitos ainda estão por vir.
            </div>
          </div>

          {/* Moments Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {moments.map((moment, index) => (
              <div
                key={index}
                className="love-card group cursor-pointer"
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3 emoji-pulse">{moment.emoji}</div>
                  <h3 className="text-2xl font-bold text-white mb-2">{moment.title}</h3>
                  <p className="text-pink-200 text-sm mb-2">{moment.date}</p>
                  <p className="text-white/80 mb-4">{moment.description}</p>
                </div>
                
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <p className="text-white/90 text-sm leading-relaxed italic">
                    "{moment.story}"
                  </p>
                </div>
                
                <div className="mt-4 text-center">
                  <span className="text-pink-300 text-sm">💕 Momento Especial</span>
                </div>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="glass rounded-2xl p-6 max-w-md mx-auto text-center mb-8">
            <h3 className="text-xl font-bold text-white mb-4">💕 Estatísticas do Amor</h3>
            <div className="grid grid-cols-2 gap-4 text-white">
              <div>
                <div className="text-3xl">💖</div>
                <div className="font-bold">{moments.length}</div>
                <div className="text-sm text-white/80">Momentos Especiais</div>
              </div>
              <div>
                <div className="text-3xl">🥰</div>
                <div className="font-bold">∞</div>
                <div className="text-sm text-white/80">Amor Infinito</div>
              </div>
            </div>
          </div>

          {/* Special Message */}
          <div className="love-card max-w-2xl mx-auto text-center">
            <div className="story-text mb-4">
              Com carinho,
            </div>
            <div className="text-3xl font-bold text-gradient mb-6">
              ❤️ {user?.name || 'Seu Amor'}
            </div>
            
            {/* External Link Button */}
            <a 
              href="https://paramanudedanilo.my.canva.site/sua-vez9999"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-love bg-gradient-to-r from-purple-400 to-pink-500 inline-block no-underline"
            >
              Ver Momentos 💍
            </a>
          </div>

          {/* Footer */}
          <div className="mt-12 text-center">
            <p className="text-white/80 floating">
              💖 Cada momento contigo é um presente especial 💖
            </p>
            <p className="text-white/60 mt-4">
              E o mais lindo é saber que nossa história está apenas começando...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MomentsSection;