import unittest
from unittest.mock import MagicMock
from datetime import datetime, timezone
import sys
import os


sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

from bloom.journal.journal_helpers import JournalLogic  # Import from journal logic class
