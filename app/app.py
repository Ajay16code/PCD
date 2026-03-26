from __future__ import annotations

import uvicorn
from api import app


if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8001, reload=False)
