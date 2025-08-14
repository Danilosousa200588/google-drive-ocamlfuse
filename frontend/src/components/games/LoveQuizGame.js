import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../App';
import axios from 'axios';

const LoveQuizGame = () => {
  const navigate = useNavigate();
  const { user, updateUserPoints, API } = useContext(AppContext);
  
  const [gameState, setGameState] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [questions, setQuestions] = useState([]);

  const loveQuestions = [
    {
      question: "O que é mais importante em um relacionamento?",
      options: ["Paixão", "Confiança", "Diversão", "Beleza"],
      correct: 1,
      explanation: "A confiança é a base de todo relacionamento saudável! 💖"
    },
    {
      question: "Qual é a melhor forma de demonstrar amor?",
      options: ["Palavras carinhosas", "Ações do dia a dia", "Presentes caros", "Posts nas redes sociais"],
      correct: 1,
      explanation: "O amor se mostra nas pequenas ações diárias! 💕"
    },
    {
      question: "Como resolver conflitos no relacionamento?",
      options: ["Ignorar o problema", "Conversar com calma", "Gritar para se expressar", "Dar um tempo indefinido"],
      correct: 1,
      explanation: "A comunicação respeitosa resolve quase tudo! 💗"
    },
    {
      question: "O que fazer quando seu parceiro está triste?",
      options: ["Deixar sozinho", "Oferecer apoio", "Dar conselhos não pedidos", "Mudar de assunto"],
      correct: 1,
      explanation: "Estar presente e oferecer apoio é fundamental! 🤗"
    },
    {
      question: "Qual é o segredo de um relacionamento duradouro?",
      options: ["Nunca brigar", "Crescer juntos", "Ser perfeito", "Controlar o outro"],
      correct: 1,
      explanation: "Crescer e evoluir juntos mantém o amor vivo! 🌱"
    },
    // Bonus questions
    {
      question: "BÔNUS: Qual emoji representa melhor o amor verdadeiro?",
      options: ["💖", "🔥", "😍", "💯"],
      correct: 0,
      explanation: "O coração rosa representa o amor puro e verdadeiro! 💖"
    },
    {
      question: "BÔNUS: O que é amor à primeira vista?",
      options: ["Uma ilusão", "Atração física", "Conexão especial", "Não existe"],
      correct: 2,
      explanation: "É uma conexão especial que pode acontecer! ✨"
    }
  ];

  useEffect(() => {
    if (gameState === 'playing') {
      setQuestions(loveQuestions.slice(0, 5)); // First 5 questions
    }
  }, [gameState]);

  const startGame = () => {
    setGameState('playing');
    setCurrentQuestion(0);
    setScore(0);
    setCorrectAnswers(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setQuestions(loveQuestions.slice(0, 5));
  };

  const selectAnswer = (answerIndex) => {
    if (selectedAnswer !== null || showResult) return;
    setSelectedAnswer(answerIndex);
    
    setTimeout(() => {
      const isCorrect = answerIndex === questions[currentQuestion].correct;
      if (isCorrect) {
        setScore(prev => prev + 20);
        setCorrectAnswers(prev => prev + 1);
      }
      setShowResult(true);
    }, 500);
  };

  const nextQuestion = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // Check if unlocked bonus level
      if (correctAnswers >= 4 && questions.length === 5) {
        unlockBonusLevel();
      } else {
        endGame();
      }
    }
  };

  const unlockBonusLevel = () => {
    setQuestions(loveQuestions); // Add all questions including bonus
    setCurrentQuestion(5); // Start from bonus questions
    setSelectedAnswer(null);
    setShowResult(false);
    
    // Show unlock notification
    setTimeout(() => {
      alert('🎉 PARABÉNS! NOVO NÍVEL DESBLOQUEADO! 🎉\nVocê atingiu a meta e desbloqueou perguntas extras!');
    }, 100);
  };

  const endGame = async () => {
    setGameState('finished');
    
    // Save score to backend
    try {
      await axios.post(`${API}/games/score`, {
        user_id: user.id,
        game_type: 'love_quiz',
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
    setCurrentQuestion(0);
    setScore(0);
    setCorrectAnswers(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setQuestions([]);
  };

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
        <div className="love-card text-center max-w-md">
          <div className="text-6xl mb-6">🏆</div>
          <h2 className="text-3xl font-bold text-white mb-4">Quiz Concluído!</h2>
          <div className="text-5xl font-bold text-gradient mb-4">{score} pontos</div>
          <p className="text-white/80 mb-2">✅ Acertos: {correctAnswers}/{questions.length}</p>
          <p className="text-white/80 mb-6">
            {correctAnswers === questions.length ? 'Perfeito! Você é um expert em amor! 💖' :
             correctAnswers >= Math.floor(questions.length * 0.8) ? 'Excelente! Você entende muito de amor! 💕' :
             correctAnswers >= Math.floor(questions.length * 0.6) ? 'Muito bom! Você está no caminho certo! 💗' :
             'Continue aprendendo sobre o amor! 💖'}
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

  if (gameState === 'waiting') {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center p-4">
        <div className="love-card text-center max-w-md">
          <h1 className="text-4xl font-bold text-white mb-6 rainbow-text">
            ❓ Quiz do Nosso Amor ❓
          </h1>
          
          <p className="text-white/80 mb-6">
            Teste seus conhecimentos sobre amor e relacionamentos!
          </p>
          
          <div className="mb-6">
            <div className="glass rounded-lg p-4">
              <p className="text-white font-bold mb-2">💡 Como jogar:</p>
              <ul className="text-white/80 text-sm text-left space-y-1">
                <li>• 5 perguntas sobre amor</li>
                <li>• Cada acerto = 20 pontos</li>
                <li>• 4+ acertos desbloqueiam bônus!</li>
                <li>• Responda com o coração! 💖</li>
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <button onClick={startGame} className="btn-love w-full text-xl">
              ❓ Iniciar Quiz
            </button>
            <button onClick={() => navigate('/jogos')} className="text-white/60 hover:text-white">
              ← Voltar aos Jogos
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  if (!question) {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center">
        <div className="text-white">Carregando pergunta...</div>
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
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 rainbow-text">
              ❓ Quiz do Nosso Amor ❓
            </h1>
            
            <div className="flex justify-center items-center space-x-4 mb-6">
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">💖 Pontos: {score}</span>
              </div>
              <div className="glass rounded-lg px-6 py-3">
                <span className="text-white font-bold text-xl">
                  ✅ Acertos: {correctAnswers}/{questions.length}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-white/20 rounded-full h-3 mb-6">
              <div 
                className="bg-gradient-to-r from-pink-400 to-purple-500 h-3 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentQuestion + 1) / questions.length) * 100}%`
                }}
              ></div>
            </div>

            <p className="text-white/80 mb-2">
              Pergunta {currentQuestion + 1} de {questions.length}
            </p>
          </div>

          {/* Question */}
          <div className="love-card mb-8">
            <h3 className="text-2xl font-bold text-white mb-6 text-center">
              {question.question}
            </h3>

            <div className="space-y-4">
              {question.options.map((option, index) => {
                let buttonClass = "quiz-option w-full text-left";
                
                if (selectedAnswer !== null) {
                  if (index === question.correct) {
                    buttonClass += " correct";
                  } else if (index === selectedAnswer && index !== question.correct) {
                    buttonClass += " incorrect";
                  }
                }
                
                return (
                  <button
                    key={index}
                    onClick={() => selectAnswer(index)}
                    className={buttonClass}
                    disabled={selectedAnswer !== null}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {showResult && (
              <div className="mt-6 text-center">
                <div className="glass rounded-lg p-4 mb-4">
                  <p className="text-white/90 mb-2">
                    {selectedAnswer === question.correct ? '✅ Correto!' : '❌ Resposta incorreta'}
                  </p>
                  <p className="text-white/80 text-sm italic">
                    {question.explanation}
                  </p>
                </div>
                <button onClick={nextQuestion} className="btn-love">
                  {currentQuestion + 1 < questions.length ? 'Próxima Pergunta →' : 'Ver Resultado 🏆'}
                </button>
              </div>
            )}
          </div>

          {/* Bonus Level Notification */}
          {currentQuestion >= 5 && (
            <div className="text-center mb-4">
              <div className="glass rounded-lg p-4 bg-gradient-to-r from-yellow-400/20 to-orange-500/20">
                <p className="text-yellow-200 font-bold">🚀 NÍVEL BÔNUS DESBLOQUEADO! 🚀</p>
                <p className="text-white/80 text-sm">Perguntas especiais com pontuação extra!</p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="text-center">
            <p className="text-white/80">💕 Responda com o coração e mostre quanto você sabe sobre amor! 💕</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoveQuizGame;