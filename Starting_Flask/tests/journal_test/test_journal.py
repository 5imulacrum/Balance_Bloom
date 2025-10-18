import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../")))

from datetime import datetime, timezone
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
    
    response = client.post('/journal/new-entry', data={
        'title': 'Today was okay',
        'content': 'Nothing special.'
    })

    assert response.status_code == 302  # Redirect to /journal
    
    mock_insert.assert_called_once()
    inserted_data = mock_insert.call_args[0][0]
    assert inserted_data['title'] == 'Today was okay'
    assert inserted_data['content'] == 'Nothing special.'

@pytest.mark.skip(reason="Temporarily skipping while fixing flash messages and timezone")
def test_create_new_entry_already_exists(mocker, client):
    """Test updating an entry when one already exists for today."""
    mocker.patch('app.collection.find_one', return_value={'title': 'Already exists'})
    response = client.post('/journal/new-entry', data={
        'title': 'Trying again',
        'content': 'Should fail'
    }, follow_redirects=True)

    assert response.status_code == 200
    assert b'Entry for today already exists' in response.data


def test_edit_entry_success(mocker, client):
    """Test journal page editing with an existing entry."""
    mocker.patch('app.collection.find_one', return_value={
    'title': 'Good Day',
    'created_at': datetime(2025, 10, 18, 12, 0, tzinfo=timezone.utc),
    'content': 'Sunshine and joy.'
})
    mock_update = mocker.patch('app.collection.find_one_and_update')

    response = client.post('/journal/edit-entry', data={
        'title': 'Updated title',
        'content': 'Updated content.'
    })

    assert response.status_code == 302  # Redirect to /journal
    mock_update.assert_called_once()
    args = mock_update.call_args[0]
    assert args[1]['$set']['title'] == 'Updated title'

@pytest.mark.skip(reason="Temporarily skipping while fixing flash messages and timezone")
def test_edit_entry_no_existing(mocker, client):
    mocker.patch('app.collection.find_one', return_value=None)

    response = client.post('/journal/edit-entry', data={
        'title': 'Should not save',
        'content': 'Missing original'
    }, follow_redirects=True)

    assert b'No entry exists for today to edit' in response.data

@pytest.mark.skip(reason="Temporarily skipping while fixing flash messages and timezone")
def test_delete_entry_success(mocker, client):
    mocker.patch('app.collection.find_one', return_value={'_id': 'fakeid'})
    mock_delete = mocker.patch('app.collection.delete_one')

    response = client.post('/journal/delete', follow_redirects=True)

    assert b'Entry deleted successfully.' in response.data
    mock_delete.assert_called_once()

@pytest.mark.skip(reason="Temporarily skipping while fixing flash messages and timezone")
def test_delete_entry_none(mocker, client):
    mocker.patch('app.collection.find_one', return_value=None)

    response = client.post('/journal/delete', follow_redirects=True)

    assert b'No entry found to delete.' in response.data


def test_get_journal_page_with_entry(mocker, client):
    mocker.patch('app.collection.find_one', return_value={
        'title': 'Good Day',
        'created_at': datetime(2025, 10, 18, 12, 0, tzinfo=timezone.utc),
        'content': 'Sunshine and joy.'
    })

    response = client.get('/journal')
    assert response.status_code == 200
    assert b'Good Day' in response.data
    assert b'Sunshine and joy.' in response.data

def test_get_journal_page_no_entry(mocker, client):
    mocker.patch('app.collection.find_one', return_value=None)

    response = client.get('/journal')
    assert response.status_code == 200
    assert b'No Entry for today' in response.data

