import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import axios from 'axios';

const CardsSection = () => {
  const navigate = useNavigate();
  const { user, API } = useContext(AppContext);
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [response, setResponse] = useState('');
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      const response = await axios.get(`${API}/cards`);
      setCards(response.data);
    } catch (error) {
      console.error('Error fetching cards:', error);
      // Mock cards for demo
      setCards([
        {
          id: '1',
          title: '💌 Primeira Carta do Coração',
          content: 'Meu amor, cada dia ao seu lado é uma nova descoberta de felicidade. Você é a razão do meu sorriso e a inspiração dos meus sonhos mais bonitos. Te amo infinitamente! 💖',
          author: 'Seu Coração Apaixonado',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          title: '🌹 Carta de Gratidão',
          content: 'Obrigado por ser essa pessoa incrível que ilumina minha vida. Sua presença transforma os dias comuns em momentos especiais. Você é meu maior tesouro! 💕',
          author: 'Seu Coração Apaixonado',
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          title: '✨ Promessa de Amor',
          content: 'Prometo estar sempre ao seu lado, nos momentos de alegria e também nos desafios. Meu amor por você é eterno e cresce a cada dia. Você é meu para sempre! 💍',
          author: 'Seu Coração Apaixonado',
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openCard = async (card) => {
    setSelectedCard(card);
    setResponse('');
    
    // Fetch responses for this card
    try {
      const resp = await axios.get(`${API}/cards/${card.id}/responses`);
      setResponses(resp.data);
    } catch (error) {
      console.error('Error fetching responses:', error);
      setResponses([]);
    }
  };

  const sendResponse = async () => {
    if (!response.trim() || !selectedCard) return;

    try {
      await axios.post(`${API}/cards/${selectedCard.id}/responses`, {
        card_id: selectedCard.id,
        user_id: user.id,
        response: response.trim()
      });
      
      // Show success message
      alert('💖 Mensagem enviada com sucesso! 💖');
      setResponse('');
      
      // Refresh responses
      const resp = await axios.get(`${API}/cards/${selectedCard.id}/responses`);
      setResponses(resp.data);
      
    } catch (error) {
      console.error('Error sending response:', error);
      alert('Erro ao enviar mensagem. Tente novamente.');
    }
  };

  const closeCard = () => {
    setSelectedCard(null);
    setResponse('');
    setResponses([]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-romantic flex items-center justify-center">
        <div className="text-white text-xl">Carregando cartas do coração... 💕</div>
      </div>
    );
  }

  if (selectedCard) {
    return (
      <div className="min-h-screen bg-romantic p-4">
        <div className="max-w-2xl mx-auto pt-20">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2 rainbow-text">
              {selectedCard.title}
            </h1>
            <p className="text-white/80">De: {selectedCard.author}</p>
          </div>

          {/* Card Content */}
          <div className="love-card mb-8">
            <div className="story-text text-lg leading-relaxed">
              {selectedCard.content}
            </div>
            
            <div className="text-right mt-6 text-white/60">
              Com todo amor, 💜<br />
              — {selectedCard.author}
            </div>
          </div>

          {/* Response Area */}
          <div className="card-response-area">
            <h3 className="text-xl font-bold text-white mb-4">💬 Responder Carta</h3>
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Escreva sua resposta com amor..."
              className="card-response-textarea"
              maxLength={500}
            />
            <div className="flex justify-between items-center mt-4">
              <span className="text-white/60 text-sm">
                {response.length} caracteres
              </span>
              <button 
                onClick={sendResponse}
                disabled={!response.trim()}
                className={`btn-love ${!response.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Enviar 💌
              </button>
            </div>
          </div>

          {/* Previous Responses */}
          {responses.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-bold text-white mb-4">💕 Mensagens Enviadas</h3>
              <div className="space-y-4">
                {responses.slice(0, 3).map((resp, index) => (
                  <div key={resp.id || index} className="glass rounded-lg p-4">
                    <p className="text-white/90">{resp.response}</p>
                    <p className="text-white/60 text-sm mt-2">
                      {new Date(resp.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="text-center mt-8">
            <button onClick={closeCard} className="btn-purple">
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

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 pt-20">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">💌</div>
          <h1 className="text-5xl md:text-7xl font-bold mb-4 rainbow-text">
            Uma Carta Especial
          </h1>
          <p className="text-xl text-white text-shadow">
            Preparei algo muito especial para você...
          </p>
          <p className="text-white/80 mt-2">
            Palavras que saíram diretamente do meu coração 💖
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full">
          {cards.map((card, index) => (
            <div
              key={card.id || index}
              onClick={() => openCard(card)}
              className="love-card cursor-pointer group relative"
            >
              <div className="text-center">
                <div className="text-4xl mb-4 emoji-pulse">💌</div>
                <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
                <p className="text-white/80 text-sm line-clamp-3 mb-4">
                  {card.content.substring(0, 100)}...
                </p>
                
                <div className="text-white/60 text-sm mb-4">
                  De: {card.author}
                </div>
                
                <button className="btn-love w-full bg-gradient-to-r from-pink-400 to-rose-500">
                  💕 Ler Carta
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-white/80 floating">💖 Cada carta foi escrita especialmente para você 💖</p>
        </div>
      </div>
    </div>
  );
};

export default CardsSection;