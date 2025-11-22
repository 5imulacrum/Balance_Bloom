from flask import Flask, render_template
import io
import pytest
from unittest.mock import patch
from flask import app

app = Flask(__name__)

@pytest.fixture
def client():
    """Create test client with testing config."""
    app.config["TESTING"] = True
    return app.test_client()


def test_account_update_avatar(client):
    """Test uploading a profile avatar image."""
    
    with client.session_transaction() as session:
        session["uid"] = "test_user_id"

    with patch("app.blueprints.account.check_csrf", return_value=True):

        with patch("app.blueprints.account.users") as mock_users:

            mock_users.return_value.update_one.return_value = None

            fake_file = (io.BytesIO(b"fake image bytes"), "avatar.png")

            response = client.post(
                "/account/avatar",
                data={"avatar": fake_file, "csrf_token": "testtoken"},
                content_type="multipart/form-data",
                follow_redirects=True
            )

            assert response.status_code == 200
            assert b"Profile image updated!" in response.data

            mock_users.return_value.update_one.assert_called_once()