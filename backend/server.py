from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="App de Amor API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class GameType(str, Enum):
    HEART_HUNTER = "heart_hunter"
    MEMORY_GAME = "memory_game"
    LOVE_QUIZ = "love_quiz"
    DRAW_LOVE = "draw_love"

class AdventureType(str, Enum):
    LOVE_STORY = "love_story"
    TRICK_QUESTIONS = "trick_questions"
    BIBLE_QUIZ = "bible_quiz"

class DifficultyLevel(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    total_points: int = 0
    game_scores: Dict[str, int] = Field(default_factory=dict)
    adventure_progress: Dict[str, Any] = Field(default_factory=dict)
    achievements: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    name: str

class GameScore(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    game_type: GameType
    score: int
    level: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class GameScoreCreate(BaseModel):
    user_id: str
    game_type: GameType
    score: int
    level: Optional[str] = None

class LoveCard(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    author: str = "Coração Apaixonado"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class LoveCardCreate(BaseModel):
    title: str
    content: str
    author: Optional[str] = "Coração Apaixonado"

class CardResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    card_id: str
    user_id: str
    response: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class CardResponseCreate(BaseModel):
    card_id: str
    user_id: str
    response: str

class Drawing(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    drawing_data: str  # Base64 encoded image data
    title: Optional[str] = "Desenho do Amor"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class DrawingCreate(BaseModel):
    user_id: str
    drawing_data: str
    title: Optional[str] = "Desenho do Amor"

class Adventure(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    adventure_type: AdventureType
    title: str
    description: str
    questions: List[Dict[str, Any]]
    difficulty: DifficultyLevel = DifficultyLevel.EASY

class AdventureProgress(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    adventure_id: str
    current_question: int = 0
    score: int = 0
    answers: List[Any] = Field(default_factory=list)
    completed: bool = False
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class AdventureProgressCreate(BaseModel):
    user_id: str
    adventure_id: str
    answer: Any
    question_index: int

# Achievement system
ACHIEVEMENTS = {
    "first_game": {"name": "🎯 Primeiro Jogo", "description": "Jogou seu primeiro jogo!", "points_required": 0},
    "heart_hunter": {"name": "💖 Caçador de Corações", "description": "Dominou o Caça Corações!", "points_required": 100},
    "memory_master": {"name": "🧠 Mestre da Memória", "description": "Expert no Jogo da Memória!", "points_required": 150},
    "love_expert": {"name": "💕 Expert em Amor", "description": "Sabe tudo sobre amor!", "points_required": 200},
    "artist": {"name": "🎨 Artista do Amor", "description": "Criou lindos desenhos!", "points_required": 50},
    "adventurer": {"name": "📖 Aventureiro", "description": "Completou uma aventura!", "points_required": 100},
    "scholar": {"name": "📚 Erudito", "description": "Expert em conhecimento bíblico!", "points_required": 300},
}

# API Routes
@api_router.get("/")
async def root():
    return {"message": "💖 Bem-vinda ao App de Amor! 💖"}

# User Management
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    user = User(**user_data.dict())
    await db.users.insert_one(user.dict())
    return user

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user_data = await db.users.find_one({"id": user_id})
    if not user_data:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return User(**user_data)

@api_router.get("/users", response_model=List[User])
async def get_users():
    users = await db.users.find().to_list(100)
    return [User(**user) for user in users]

# Game Scores
@api_router.post("/games/score", response_model=GameScore)
async def save_game_score(score_data: GameScoreCreate):
    # Save the game score
    game_score = GameScore(**score_data.dict())
    await db.game_scores.insert_one(game_score.dict())
    
    # Update user's total points and game-specific score
    user = await db.users.find_one({"id": score_data.user_id})
    if user:
        current_user = User(**user)
        current_user.total_points += score_data.score
        current_user.game_scores[score_data.game_type.value] = max(
            current_user.game_scores.get(score_data.game_type.value, 0),
            score_data.score
        )
        
        # Check for new achievements
        new_achievements = await check_achievements(current_user)
        current_user.achievements.extend(new_achievements)
        
        await db.users.update_one(
            {"id": score_data.user_id},
            {"$set": current_user.dict()}
        )
    
    return game_score

@api_router.get("/games/scores/{user_id}")
async def get_user_scores(user_id: str):
    scores = await db.game_scores.find({"user_id": user_id}).sort("timestamp", -1).to_list(100)
    return [GameScore(**score) for score in scores]

@api_router.get("/games/leaderboard/{game_type}")
async def get_leaderboard(game_type: GameType):
    pipeline = [
        {"$match": {"game_type": game_type.value}},
        {"$sort": {"score": -1}},
        {"$limit": 10},
        {"$lookup": {
            "from": "users",
            "localField": "user_id",
            "foreignField": "id",
            "as": "user_info"
        }}
    ]
    leaderboard = await db.game_scores.aggregate(pipeline).to_list(10)
    return leaderboard

# Love Cards
@api_router.get("/cards", response_model=List[LoveCard])
async def get_love_cards():
    cards = await db.love_cards.find().sort("created_at", -1).to_list(50)
    return [LoveCard(**card) for card in cards]

@api_router.get("/cards/{card_id}", response_model=LoveCard)
async def get_love_card(card_id: str):
    card = await db.love_cards.find_one({"id": card_id})
    if not card:
        raise HTTPException(status_code=404, detail="Carta não encontrada")
    return LoveCard(**card)

@api_router.post("/cards", response_model=LoveCard)
async def create_love_card(card_data: LoveCardCreate):
    card = LoveCard(**card_data.dict())
    await db.love_cards.insert_one(card.dict())
    return card

@api_router.post("/cards/{card_id}/responses", response_model=CardResponse)
async def respond_to_card(card_id: str, response_data: CardResponseCreate):
    # Verify card exists
    card = await db.love_cards.find_one({"id": card_id})
    if not card:
        raise HTTPException(status_code=404, detail="Carta não encontrada")
    
    response = CardResponse(**response_data.dict())
    await db.card_responses.insert_one(response.dict())
    return response

@api_router.get("/cards/{card_id}/responses")
async def get_card_responses(card_id: str):
    responses = await db.card_responses.find({"card_id": card_id}).sort("timestamp", -1).to_list(100)
    return [CardResponse(**response) for response in responses]

# Drawings
@api_router.post("/drawings", response_model=Drawing)
async def save_drawing(drawing_data: DrawingCreate):
    drawing = Drawing(**drawing_data.dict())
    await db.drawings.insert_one(drawing.dict())
    
    # Award points for creating a drawing
    await save_game_score(GameScoreCreate(
        user_id=drawing_data.user_id,
        game_type=GameType.DRAW_LOVE,
        score=25
    ))
    
    return drawing

@api_router.get("/drawings/{user_id}")
async def get_user_drawings(user_id: str):
    drawings = await db.drawings.find({"user_id": user_id}).sort("created_at", -1).to_list(50)
    return [Drawing(**drawing) for drawing in drawings]

@api_router.get("/drawings")
async def get_all_drawings():
    drawings = await db.drawings.find().sort("created_at", -1).to_list(100)
    return [Drawing(**drawing) for drawing in drawings]

# Adventures
@api_router.get("/adventures", response_model=List[Adventure])
async def get_adventures():
    adventures = await db.adventures.find().to_list(50)
    return [Adventure(**adventure) for adventure in adventures]

@api_router.get("/adventures/{adventure_id}", response_model=Adventure)
async def get_adventure(adventure_id: str):
    adventure = await db.adventures.find_one({"id": adventure_id})
    if not adventure:
        raise HTTPException(status_code=404, detail="Aventura não encontrada")
    return Adventure(**adventure)

@api_router.post("/adventures/{adventure_id}/progress")
async def save_adventure_progress(adventure_id: str, progress_data: AdventureProgressCreate):
    # Get or create progress record
    existing_progress = await db.adventure_progress.find_one({
        "user_id": progress_data.user_id,
        "adventure_id": adventure_id
    })
    
    if existing_progress:
        progress = AdventureProgress(**existing_progress)
        progress.answers.append(progress_data.answer)
        progress.current_question = progress_data.question_index + 1
        
        # Calculate score based on correct answers (simplified)
        if progress_data.answer:  # Assuming True = correct
            progress.score += 10
        
        await db.adventure_progress.update_one(
            {"id": progress.id},
            {"$set": progress.dict()}
        )
    else:
        progress = AdventureProgress(
            user_id=progress_data.user_id,
            adventure_id=adventure_id,
            current_question=progress_data.question_index + 1,
            answers=[progress_data.answer],
            score=10 if progress_data.answer else 0
        )
        await db.adventure_progress.insert_one(progress.dict())
    
    return {"message": "Progresso salvo!", "progress": progress.dict() if 'progress' in locals() else None}

@api_router.get("/adventures/{adventure_id}/progress/{user_id}")
async def get_adventure_progress(adventure_id: str, user_id: str):
    progress = await db.adventure_progress.find_one({
        "user_id": user_id,
        "adventure_id": adventure_id
    })
    if not progress:
        return {"message": "Nenhum progresso encontrado"}
    return AdventureProgress(**progress)

# Achievements
async def check_achievements(user: User) -> List[str]:
    new_achievements = []
    for achievement_id, achievement in ACHIEVEMENTS.items():
        if achievement_id not in user.achievements:
            if user.total_points >= achievement["points_required"]:
                new_achievements.append(achievement_id)
    return new_achievements

@api_router.get("/achievements")
async def get_achievements():
    return ACHIEVEMENTS

@api_router.get("/achievements/{user_id}")
async def get_user_achievements(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    user_obj = User(**user)
    user_achievements = []
    for achievement_id in user_obj.achievements:
        if achievement_id in ACHIEVEMENTS:
            achievement_data = ACHIEVEMENTS[achievement_id].copy()
            achievement_data["id"] = achievement_id
            user_achievements.append(achievement_data)
    
    return user_achievements

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Initialize default data
@app.on_event("startup")
async def startup_event():
    # Create default love cards
    existing_cards = await db.love_cards.count_documents({})
    if existing_cards == 0:
        default_cards = [
            {
                "title": "💌 Primeira Carta do Coração",
                "content": "Meu amor, cada dia ao seu lado é uma nova descoberta de felicidade. Você é a razão do meu sorriso e a inspiração dos meus sonhos mais bonitos. Te amo infinitamente! 💖",
                "author": "Seu Coração Apaixonado"
            },
            {
                "title": "🌹 Carta de Gratidão",
                "content": "Obrigado por ser essa pessoa incrível que ilumina minha vida. Sua presença transforma os dias comuns em momentos especiais. Você é meu maior tesouro! 💕",
                "author": "Seu Coração Apaixonado"
            },
            {
                "title": "✨ Promessa de Amor",
                "content": "Prometo estar sempre ao seu lado, nos momentos de alegria e também nos desafios. Meu amor por você é eterno e cresce a cada dia. Você é meu para sempre! 💍",
                "author": "Seu Coração Apaixonado"
            }
        ]
        
        for card_data in default_cards:
            card = LoveCard(**card_data)
            await db.love_cards.insert_one(card.dict())
    
    # Create default adventures
    existing_adventures = await db.adventures.count_documents({})
    if existing_adventures == 0:
        default_adventures = [
            {
                "adventure_type": AdventureType.LOVE_STORY,
                "title": "Nossa História de Amor",
                "description": "Uma aventura romântica onde suas escolhas determinam nossa história...",
                "difficulty": DifficultyLevel.EASY,
                "questions": [
                    {
                        "question": "Você acredita no amor à primeira vista?",
                        "type": "yes_no",
                        "points": {"yes": 10, "no": 5}
                    },
                    {
                        "question": "O que é mais importante em um relacionamento?",
                        "type": "multiple_choice",
                        "options": ["Confiança", "Paixão", "Companheirismo", "Aventura"],
                        "points": {"Confiança": 15, "Paixão": 10, "Companheirismo": 15, "Aventura": 8}
                    },
                    {
                        "question": "Você prefere demonstrações públicas ou momentos íntimos?",
                        "type": "multiple_choice",
                        "options": ["Momentos íntimos", "Demonstrações públicas", "Ambos", "Depende da situação"],
                        "points": {"Momentos íntimos": 12, "Demonstrações públicas": 8, "Ambos": 15, "Depende da situação": 10}
                    }
                ]
            }
        ]
        
        for adventure_data in default_adventures:
            adventure = Adventure(**adventure_data)
            await db.adventures.insert_one(adventure.dict())