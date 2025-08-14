import React, { useState, useRef, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../App';
import axios from 'axios';

const DrawLoveGame = () => {
  const navigate = useNavigate();
  const { user, updateUserPoints, API } = useContext(AppContext);
  const canvasRef = useRef(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#ff6b9d');
  const [brushSize, setBrushSize] = useState(5);
  const [drawings, setDrawings] = useState([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [drawingTitle, setDrawingTitle] = useState('');

  const colors = [
    '#ff6b9d', // Pink
    '#a855f7', // Purple  
    '#06b6d4', // Cyan
    '#f59e0b', // Yellow
    '#ef4444', // Red
    '#10b981', // Green
    '#8b5cf6', // Violet
    '#f97316', // Orange
    '#ec4899', // Pink
    '#000000', // Black
    '#ffffff'  // White
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    
    fetchDrawings();
  }, []);

  const fetchDrawings = async () => {
    try {
      const response = await axios.get(`${API}/drawings/${user.id}`);
      setDrawings(response.data.slice(0, 6)); // Show only latest 6
    } catch (error) {
      console.error('Error fetching drawings:', error);
    }
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
  };

  // Touch events for mobile
  const handleTouchStart = (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent("mousedown", {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvasRef.current.dispatchEvent(mouseEvent);
  };

  const handleTouchMove = (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent("mousemove", {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvasRef.current.dispatchEvent(mouseEvent);
  };

  const handleTouchEnd = (e) => {
    e.preventDefault();
    const mouseEvent = new MouseEvent("mouseup", {});
    canvasRef.current.dispatchEvent(mouseEvent);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveDrawing = async () => {
    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL('image/png');
    
    try {
      const response = await axios.post(`${API}/drawings`, {
        user_id: user.id,
        drawing_data: dataURL,
        title: drawingTitle || 'Desenho do Amor'
      });
      
      // Award points and update UI
      updateUserPoints(25);
      setShowSaveModal(false);
      setDrawingTitle('');
      fetchDrawings();
      
      alert('💖 Desenho salvo com sucesso! (+25 pontos)');
      
    } catch (error) {
      console.error('Error saving drawing:', error);
      alert('Erro ao salvar desenho. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-romantic relative overflow-hidden">
      {/* Navigation */}
      <button 
        onClick={() => navigate('/jogos')}
        className="nav-back"
      >
        ← Voltar aos Jogos
      </button>

      {/* Main content */}
      <div className="relative z-10 p-4 pt-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 rainbow-text">
              🎨 Desenhe Seu Amor
            </h1>
            <p className="text-white/80 mb-2">Desenhe algo especial para mim! 💕</p>
            <p className="text-white/60 text-sm">💡 Dica: Use o dedo no celular ou mouse no computador!</p>
          </div>

          {/* Color Palette */}
          <div className="love-card mb-6">
            <h3 className="text-xl font-bold text-white mb-4 text-center">🎨 Paleta de Cores:</h3>
            <div className="flex flex-wrap justify-center gap-3 mb-4">
              {colors.map((color, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentColor(color)}
                  className={`w-10 h-10 rounded-full border-4 transition-all duration-200 ${
                    currentColor === color 
                      ? 'border-white scale-110' 
                      : 'border-gray-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            {/* Brush Size */}
            <div className="flex items-center justify-center space-x-4">
              <span className="text-white">Tamanho:</span>
              <input
                type="range"
                min="1"
                max="20"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="w-24"
              />
              <span className="text-white text-sm">{brushSize}px</span>
            </div>
          </div>

          {/* Canvas */}
          <div className="text-center mb-6">
            <canvas
              ref={canvasRef}
              width={600}
              height={400}
              className="drawing-canvas mx-auto max-w-full"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            />
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <button onClick={clearCanvas} className="btn-purple">
              🗑️ Limpar
            </button>
            <button 
              onClick={() => setShowSaveModal(true)} 
              className="btn-love"
            >
              💾 Salvar Desenho
            </button>
          </div>

          {/* Previous Drawings */}
          {drawings.length > 0 && (
            <div className="love-card">
              <h3 className="text-xl font-bold text-white mb-4 text-center">🖼️ Seus Desenhos Anteriores</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {drawings.map((drawing, index) => (
                  <div key={drawing.id || index} className="text-center">
                    <img 
                      src={drawing.drawing_data} 
                      alt={drawing.title}
                      className="w-full h-32 object-cover rounded-lg border-2 border-white/20"
                    />
                    <p className="text-white/80 text-sm mt-2">{drawing.title}</p>
                    <p className="text-white/60 text-xs">
                      {new Date(drawing.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-white/80 floating">🎨 Solte sua criatividade e desenhe com amor! 🎨</p>
          </div>
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="love-card max-w-sm w-full">
            <h3 className="text-xl font-bold text-white mb-4 text-center">💾 Salvar Desenho</h3>
            <input
              type="text"
              value={drawingTitle}
              onChange={(e) => setDrawingTitle(e.target.value)}
              placeholder="Nome do seu desenho..."
              className="w-full p-3 rounded-lg border-none outline-none mb-4"
              maxLength={50}
            />
            <div className="flex space-x-4">
              <button 
                onClick={() => setShowSaveModal(false)}
                className="btn-purple flex-1"
              >
                Cancelar
              </button>
              <button 
                onClick={saveDrawing}
                className="btn-love flex-1"
              >
                💖 Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DrawLoveGame;