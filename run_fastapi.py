#!/usr/bin/env python3
"""
Startup script for the FastAPI Nigerian IFRS 16 Lease Management backend
"""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'server'))

import uvicorn
from server.main import app

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=port,
        reload=True,
        reload_dirs=["server"]
    )