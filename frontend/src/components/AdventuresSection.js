import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import axios from 'axios';

const AdventuresSection = () => {
  const navigate = useNavigate();
  const { user, totalPoints, API } = useContext(AppContext);
  const [adventures, setAdventures] = useState([]);
  const [currentAdventure, setCurrentAdventure] = useState(null);
  const [currentProgress, setCurrentProgress] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAdventures();
  }, []);

  const fetchAdventures = async () => {
    try {
      const response = await axios.get(`${API}/adventures`);
      setAdventures(response.data);
    } catch (error) {
      console.error('Error fetching adventures:', error);
      // Mock adventures for demo
      setAdventures([
        {
          id: '1',
          adventure_type: 'love_story',
          title: 'Nossa História de Amor',
          description: 'Uma aventura romântica onde suas escolhas determinam nossa história...',
          difficulty: 'easy',
          questions: [
            {
              question: 'Você acredita no amor à primeira vista?',
              type: 'yes_no',
              points: { yes: 10, no: 5 }
            },
            {
              question: 'O que é mais importante em um relacionamento?',
              type: 'multiple_choice',
              options: ['Confiança', 'Paixão', 'Companheirismo', 'Aventura'],
              points: { 'Confiança': 15, 'Paixão': 10, 'Companheirismo': 15, 'Aventura': 8 }
            }
          ]
        }
      ]);
    }
  };

  const startAdventure = (adventure) => {
    setCurrentAdventure(adventure);
    setCurrentProgress({
      current_question: 0,
      score: 0,
      answers: [],
      completed: false
    });
  };

  const answerQuestion = async (answer) => {
    if (!currentAdventure || !currentProgress) return;

    const newProgress = {
      ...currentProgress,
      answers: [...currentProgress.answers, answer],
      current_question: currentProgress.current_question + 1,
      score: currentProgress.score + (answer === 'yes' || answer === 'Confiança' || answer === 'Companheirismo' ? 15 : 10)
    };

    setCurrentProgress(newProgress);

    // Check if adventure is complete
    if (newProgress.current_question >= currentAdventure.questions.length) {
      newProgress.completed = true;
      setCurrentProgress(newProgress);
      
      // Save progress to backend
      try {
        await axios.post(`${API}/adventures/${currentAdventure.id}/progress`, {
          user_id: user.id,
          answer: answer,
          question_index: newProgress.current_question - 1
        });
      } catch (error) {
        console.error('Error saving progress:', error);
      }
    }
  };

  const resetAdventure = () => {
    setCurrentAdventure(null);
    setCurrentProgress(null);
  };

  if (currentAdventure) {
    const currentQuestion = currentAdventure.questions[currentProgress?.current_question];
    
    if (currentProgress?.completed) {
      return (
        <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
          <div className="story-container text-center">
            <div className="text-6xl mb-6">🎉</div>
            <h2 className="text-3xl font-bold text-white mb-4">Aventura Concluída!</h2>
            <p className="story-text mb-6">
              Você completou "{currentAdventure.title}" com {currentProgress.score} pontos!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={resetAdventure} className="btn-love">
                🔄 Nova Aventura
              </button>
              <button onClick={() => navigate('/')} className="btn-purple">
                ← Voltar ao Início
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (!currentQuestion) {
      return (
        <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
          <div className="story-container text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Carregando pergunta...</h2>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
        <div className="story-container">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-white/80">
                Pergunta {currentProgress.current_question + 1} de {currentAdventure.questions.length}
              </span>
              <span className="text-yellow-300 font-bold">
                💖 {currentProgress.score} pts
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 mb-4">
              <div 
                className="bg-gradient-to-r from-pink-400 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentProgress.current_question + 1) / currentAdventure.questions.length) * 100}%`
                }}
              ></div>
            </div>
          </div>

          <h3 className="story-text text-2xl mb-6">{currentQuestion.question}</h3>

          <div className="space-y-4">
            {currentQuestion.type === 'yes_no' ? (
              <>
                <button 
                  onClick={() => answerQuestion('yes')}
                  className="quiz-option w-full text-left"
                >
                  ✅ Sim
                </button>
                <button 
                  onClick={() => answerQuestion('no')}
                  className="quiz-option w-full text-left"
                >
                  ❌ Não
                </button>
              </>
            ) : (
              currentQuestion.options?.map((option, index) => (
                <button
                  key={index}
                  onClick={() => answerQuestion(option)}
                  className="quiz-option w-full text-left"
                >
                  {option}
                </button>
              ))
            )}
          </div>

          <div className="mt-6 text-center">
            <button onClick={resetAdventure} className="btn-purple">
              ← Voltar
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
        onClick={() => navigate('/')}
        className="nav-back"
      >
        ← Voltar ao Início
      </button>

      {/* Points display */}
      <div className="points-display">
        📖 {totalPoints} pts
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 pt-20">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold mb-4 rainbow-text">
            📖 Aventuras Interativas
          </h1>
          <p className="text-xl text-white text-shadow floating">
            📖💕 Histórias com finais múltiplos onde suas escolhas importam!
          </p>
        </div>

        {/* Adventures Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
          {adventures.map((adventure, index) => (
            <div
              key={adventure.id || index}
              className="love-card cursor-pointer group"
            >
              <div className="text-center">
                <div className="text-5xl mb-4 emoji-pulse">
                  {adventure.adventure_type === 'love_story' ? '💕🌹' : 
                   adventure.adventure_type === 'trick_questions' ? '🧠🎯' :
                   '📖✨'}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{adventure.title}</h3>
                <p className="text-white/80 mb-4">{adventure.description}</p>
                
                <div className="mb-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                    adventure.difficulty === 'easy' ? 'bg-green-500' :
                    adventure.difficulty === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                  } text-white`}>
                    {adventure.difficulty === 'easy' ? '🌱 Fácil' :
                     adventure.difficulty === 'medium' ? '⭐ Médio' : '🔥 Difícil'}
                  </span>
                </div>
                
                <button
                  onClick={() => startAdventure(adventure)}
                  className="btn-love w-full bg-gradient-to-r from-emerald-400 to-cyan-500"
                >
                  {adventure.adventure_type === 'love_story' ? '🌲 Começar Aventura' :
                   adventure.adventure_type === 'trick_questions' ? '🎯 Aceitar Desafio' :
                   '📖 Começar Quiz'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Instructions */}
        <div className="glass rounded-2xl p-6 max-w-2xl w-full mt-8">
          <h3 className="text-xl font-bold text-white mb-4 text-center">🎯 Como Jogar:</h3>
          <ul className="text-white/80 space-y-2">
            <li>📚 Leia cada parte da história com atenção</li>
            <li>💭 Responda às perguntas com suas escolhas</li>
            <li>💖 Suas escolhas afetam a pontuação final</li>
            <li>🏆 Descubra diferentes finais baseados em suas decisões!</li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-white/80 floating">💜 Suas escolhas determinam o final da nossa história! 💜</p>
        </div>
      </div>
    </div>
  );
};

export default AdventuresSection;