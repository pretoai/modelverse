# GenAI Discovery Platform - Backend

## Project Overview
Backend service for the GenAI Discovery Platform, built with Django and Django REST Framework.

## Prerequisites
- Python 3.11+
- PostgreSQL
- Redis
- SendGrid Account

## Setup Instructions

### 1. Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Environment Configuration
1. Copy `env.example` to `.env`
2. Fill in the required environment variables

### 4. Database Setup
```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Run Development Server
```bash
python manage.py runserver
```

### 6. Celery Worker
```bash
celery -A backend worker -l info
```

## Key Technologies
- Django
- Django REST Framework
- PostgreSQL
- Celery
- Redis
- SendGrid

## Deployment
Configured for Kubernetes deployment with GCP integration.

## Contributing
Please read CONTRIBUTING.md for details on our code of conduct and the process for submitting pull requests.
