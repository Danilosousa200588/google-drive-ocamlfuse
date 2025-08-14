import React from 'react';

const LoadingScreen = () => {
  return (
    <div className="loading-screen">
      <div className="loading-heart">💖</div>
      <h2 className="text-white text-2xl font-bold mb-4 rainbow-text">
        Carregando seu mundo de amor...
      </h2>
      <div className="flex space-x-2">
        <div className="emoji-medium sparkle">✨</div>
        <div className="emoji-medium sparkle" style={{animationDelay: '0.2s'}}>💕</div>
        <div className="emoji-medium sparkle" style={{animationDelay: '0.4s'}}>🌟</div>
      </div>
    </div>
  );
};

export default LoadingScreen;