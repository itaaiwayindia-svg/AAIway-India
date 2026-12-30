backend:  python -m venv .venv && .venv/bin/pip install -r requirements.txt
          .venv/bin/python sync.py      (downloads all content and images; rerun to refresh)
          .venv/bin/python -m uvicorn main:app --reload
frontend: npm install && npm run dev    (http://localhost:5173)
Fonts:    change the link in index.html and --display / --sans in src/styles.css
