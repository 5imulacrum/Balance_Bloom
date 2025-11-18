import unittest
from unittest.mock import MagicMock
from datetime import datetime, timezone
import sys
import os


sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

from bloom.journal.journal_helpers import JournalLogic  # Import from journal logic class


class TestJournalLogic(unittest.TestCase):
    def setUp(self):
        # Mock the database dependency
        self.mock_db = MagicMock()
        self.logic = JournalLogic(self.mock_db)
        self.user_id = "user123"

    def test_create_entry_success(self):
        """Test creating a new journal entry successfully."""
        self.mock_db.get_daily_entry.return_value = None

        title = "My Journal Title"
        content = "Today I learned something new."
        mood = "great"

        self.logic.create_entry(self.user_id, title, content, mood)

        # Ensure DB create_entry was called once
        self.mock_db.create_entry.assert_called_once()
        entry_created = self.mock_db.create_entry.call_args[0][0]
        self.assertEqual(entry_created["title"], title)
        self.assertEqual(entry_created["content"], content)
        self.assertEqual(entry_created["mood"], mood)
        self.assertIsInstance(entry_created["created_at"], datetime)
        self.assertIsInstance(entry_created["last_edit"], datetime)

    


if __name__ == "__main__":
    unittest.main()
