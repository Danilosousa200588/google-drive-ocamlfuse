import requests
import sys
import json
from datetime import datetime
import base64

class LoveAppAPITester:
    def __init__(self, base_url="https://similar-app-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.test_user_id = None
        self.test_card_id = None
        self.test_adventure_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_create_user(self):
        """Test user creation"""
        test_name = f"Test User {datetime.now().strftime('%H%M%S')}"
        success, response = self.run_test(
            "Create User",
            "POST",
            "users",
            200,
            data={"name": test_name}
        )
        if success and 'id' in response:
            self.test_user_id = response['id']
            print(f"   Created user ID: {self.test_user_id}")
            return True
        return False

    def test_get_user(self):
        """Test getting user by ID"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        
        return self.run_test(
            "Get User by ID",
            "GET",
            f"users/{self.test_user_id}",
            200
        )[0]

    def test_get_all_users(self):
        """Test getting all users"""
        return self.run_test("Get All Users", "GET", "users", 200)[0]

    def test_save_game_score(self):
        """Test saving game score"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False

        game_types = ["heart_hunter", "memory_game", "love_quiz", "draw_love"]
        success_count = 0
        
        for game_type in game_types:
            success, response = self.run_test(
                f"Save {game_type} Score",
                "POST",
                "games/score",
                200,
                data={
                    "user_id": self.test_user_id,
                    "game_type": game_type,
                    "score": 100,
                    "level": "easy"
                }
            )
            if success:
                success_count += 1

        return success_count == len(game_types)

    def test_get_user_scores(self):
        """Test getting user scores"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        
        return self.run_test(
            "Get User Scores",
            "GET",
            f"games/scores/{self.test_user_id}",
            200
        )[0]

    def test_get_leaderboard(self):
        """Test getting game leaderboard"""
        return self.run_test(
            "Get Leaderboard",
            "GET",
            "games/leaderboard/heart_hunter",
            200
        )[0]

    def test_get_love_cards(self):
        """Test getting love cards"""
        success, response = self.run_test("Get Love Cards", "GET", "cards", 200)
        if success and isinstance(response, list) and len(response) > 0:
            self.test_card_id = response[0]['id']
            print(f"   Found card ID: {self.test_card_id}")
        return success

    def test_get_single_card(self):
        """Test getting single love card"""
        if not self.test_card_id:
            print("❌ No test card ID available")
            return False
        
        return self.run_test(
            "Get Single Love Card",
            "GET",
            f"cards/{self.test_card_id}",
            200
        )[0]

    def test_create_love_card(self):
        """Test creating love card"""
        return self.run_test(
            "Create Love Card",
            "POST",
            "cards",
            200,
            data={
                "title": "Test Love Card",
                "content": "This is a test love card content 💖",
                "author": "Test Author"
            }
        )[0]

    def test_respond_to_card(self):
        """Test responding to a love card"""
        if not self.test_card_id or not self.test_user_id:
            print("❌ Missing card ID or user ID")
            return False
        
        return self.run_test(
            "Respond to Love Card",
            "POST",
            f"cards/{self.test_card_id}/responses",
            200,
            data={
                "card_id": self.test_card_id,
                "user_id": self.test_user_id,
                "response": "Beautiful card! 💕"
            }
        )[0]

    def test_get_card_responses(self):
        """Test getting card responses"""
        if not self.test_card_id:
            print("❌ No test card ID available")
            return False
        
        return self.run_test(
            "Get Card Responses",
            "GET",
            f"cards/{self.test_card_id}/responses",
            200
        )[0]

    def test_save_drawing(self):
        """Test saving drawing"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False

        # Create a simple base64 encoded test image
        test_image_data = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
        
        return self.run_test(
            "Save Drawing",
            "POST",
            "drawings",
            200,
            data={
                "user_id": self.test_user_id,
                "drawing_data": test_image_data,
                "title": "Test Drawing"
            }
        )[0]

    def test_get_user_drawings(self):
        """Test getting user drawings"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        
        return self.run_test(
            "Get User Drawings",
            "GET",
            f"drawings/{self.test_user_id}",
            200
        )[0]

    def test_get_all_drawings(self):
        """Test getting all drawings"""
        return self.run_test("Get All Drawings", "GET", "drawings", 200)[0]

    def test_get_adventures(self):
        """Test getting adventures"""
        success, response = self.run_test("Get Adventures", "GET", "adventures", 200)
        if success and isinstance(response, list) and len(response) > 0:
            self.test_adventure_id = response[0]['id']
            print(f"   Found adventure ID: {self.test_adventure_id}")
        return success

    def test_get_single_adventure(self):
        """Test getting single adventure"""
        if not self.test_adventure_id:
            print("❌ No test adventure ID available")
            return False
        
        return self.run_test(
            "Get Single Adventure",
            "GET",
            f"adventures/{self.test_adventure_id}",
            200
        )[0]

    def test_save_adventure_progress(self):
        """Test saving adventure progress"""
        if not self.test_adventure_id or not self.test_user_id:
            print("❌ Missing adventure ID or user ID")
            return False
        
        return self.run_test(
            "Save Adventure Progress",
            "POST",
            f"adventures/{self.test_adventure_id}/progress",
            200,
            data={
                "user_id": self.test_user_id,
                "adventure_id": self.test_adventure_id,
                "answer": True,
                "question_index": 0
            }
        )[0]

    def test_get_adventure_progress(self):
        """Test getting adventure progress"""
        if not self.test_adventure_id or not self.test_user_id:
            print("❌ Missing adventure ID or user ID")
            return False
        
        return self.run_test(
            "Get Adventure Progress",
            "GET",
            f"adventures/{self.test_adventure_id}/progress/{self.test_user_id}",
            200
        )[0]

    def test_get_achievements(self):
        """Test getting all achievements"""
        return self.run_test("Get All Achievements", "GET", "achievements", 200)[0]

    def test_get_user_achievements(self):
        """Test getting user achievements"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        
        return self.run_test(
            "Get User Achievements",
            "GET",
            f"achievements/{self.test_user_id}",
            200
        )[0]

def main():
    print("🚀 Starting Love App API Tests...")
    print("=" * 50)
    
    tester = LoveAppAPITester()
    
    # Test sequence
    test_methods = [
        tester.test_root_endpoint,
        tester.test_create_user,
        tester.test_get_user,
        tester.test_get_all_users,
        tester.test_save_game_score,
        tester.test_get_user_scores,
        tester.test_get_leaderboard,
        tester.test_get_love_cards,
        tester.test_get_single_card,
        tester.test_create_love_card,
        tester.test_respond_to_card,
        tester.test_get_card_responses,
        tester.test_save_drawing,
        tester.test_get_user_drawings,
        tester.test_get_all_drawings,
        tester.test_get_adventures,
        tester.test_get_single_adventure,
        tester.test_save_adventure_progress,
        tester.test_get_adventure_progress,
        tester.test_get_achievements,
        tester.test_get_user_achievements
    ]
    
    # Run all tests
    for test_method in test_methods:
        try:
            test_method()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 BACKEND API TEST RESULTS")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend tests passed!")
        return 0
    else:
        print("⚠️  Some backend tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())