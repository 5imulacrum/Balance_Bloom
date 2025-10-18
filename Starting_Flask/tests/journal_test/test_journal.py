import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../")))


import pytest
from app import app, checking_today

# This mocks the database collection in app.py
@pytest.fixture
def client():
    with app.test_client() as client:
        yield client

def test_create_new_entry_insert(mocker, client):
    """Test inserting a new entry when none exists for today."""
    mock_find_one = mocker.patch('app.collection.find_one', return_value=None)
    mock_insert = mocker.patch('app.collection.insert_one')
    
    response = client.post('/new-entry', data={
        'title': 'Today was okay',
        'content': 'Nothing special.'
    })

    assert response.status_code == 302  # Redirect to /journal
    mock_find_one.assert_called_with(checking_today())
    mock_insert.assert_called_once()
    inserted_data = mock_insert.call_args[0][0]
    assert inserted_data['title'] == 'Today was okay'
    assert inserted_data['content'] == 'Nothing special.'

def test_create_new_entry_update(mocker, client):
    """Test updating an entry when one already exists for today."""
    mock_find_one = mocker.patch('app.collection.find_one', return_value={'title': 'Old'})
    mock_update = mocker.patch('app.collection.find_one_and_update')
    
    response = client.post('/new-entry', data={
        'title': 'Updated title',
        'content': 'Updated content'
    })

    assert response.status_code == 302  # Redirect to /journal
    mock_find_one.assert_called()
    mock_update.assert_called_once()
    args = mock_update.call_args[0]
    assert '$set' in args[1]
    assert args[1]['$set']['title'] == 'Updated title'

def test_get_journal_page_with_entry(mocker, client):
    """Test journal page renders with an existing entry."""
    mock_find_one = mocker.patch('app.collection.find_one', return_value={
        'title': 'Good Day',
        'created_at': '2025-10-18T12:00:00Z',
        'content': 'Sunshine and joy.'
    })

    response = client.get('/journal')
    assert response.status_code == 200
    assert b'Good Day' in response.data
    assert b'Sunshine and joy.' in response.data

def test_get_journal_page_no_entry(mocker, client):
    """Test journal page shows placeholder if no entry exists."""
    mock_find_one = mocker.patch('app.collection.find_one', return_value=None)

    response = client.get('/journal')
    assert response.status_code == 200
    assert b'No Entry for today' in response.data
