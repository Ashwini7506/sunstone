#!/usr/bin/env bash
# MLX-LM local server setup (Apple Silicon only).
#
# What this does:
#   1. Creates a Python venv at .venv-mlx (so we don't pollute global pip)
#   2. Installs mlx-lm
#   3. Pulls Llama 3.2 3B Instruct from HuggingFace (~6GB)
#   4. Starts an OpenAI-compatible chat-completions server on :8000
#
# After running, the Sunstone Next.js app hits localhost:8000/v1 because
# .env has LLM_BASE_URL=http://localhost:8000/v1.
#
# When you fine-tune later, you'll generate a LoRA adapter and pass it via
# --adapter-path to this same server command. Wire protocol stays identical.

set -euo pipefail

cd "$(dirname "$0")/.."

VENV_DIR=".venv-mlx"
MODEL="mlx-community/Llama-3.2-3B-Instruct-4bit"
PORT=8000

PYTHON_BIN="${PYTHON_BIN:-$HOME/miniforge3/bin/python}"
if [ ! -x "$PYTHON_BIN" ]; then
  echo "✗ Need Python 3.10+. Tried $PYTHON_BIN. Set PYTHON_BIN env var." >&2
  exit 1
fi

if [ ! -d "$VENV_DIR" ]; then
  echo "→ Creating Python venv at $VENV_DIR (using $PYTHON_BIN)"
  "$PYTHON_BIN" -m venv "$VENV_DIR"
fi

# shellcheck disable=SC1091
source "$VENV_DIR/bin/activate"

echo "→ Installing mlx-lm"
pip install --quiet --upgrade pip
pip install --quiet mlx-lm

echo "→ Starting MLX-LM server on http://localhost:$PORT"
echo "   Model: $MODEL"
echo "   (First run downloads ~2GB of 4-bit weights)"
echo
exec python -m mlx_lm.server \
  --model "$MODEL" \
  --port "$PORT" \
  --host 127.0.0.1
