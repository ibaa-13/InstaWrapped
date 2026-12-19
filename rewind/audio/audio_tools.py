"""Resolve local audio dependencies without changing the user's Python installation."""
import importlib
import importlib.util
from pathlib import Path
import shutil
import subprocess
import sys
import sysconfig
import tempfile


def install_wheels(target, packages):
    with tempfile.TemporaryDirectory() as temp:
        python = sys.executable
        if importlib.util.find_spec("pip") is None:
            import venv
            venv.create(temp, with_pip=True)
            python = str(Path(temp) / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python"))
        subprocess.run([
            python, "-I", "-m", "pip", "--isolated", "install",
            "--disable-pip-version-check", "--no-input", "--only-binary=:all:",
            "--timeout", "15", "--retries", "1", "--target", str(target), *packages
        ], check=True, cwd=temp, capture_output=True, timeout=180)


def resolve_audio(auto_install):
    cache = Path(".rewind-tools") / f"{sys.implementation.cache_tag}-{sysconfig.get_platform()}"
    target = cache.resolve()
    if target.is_dir() and str(target) not in sys.path:
        sys.path.append(str(target))
    ffmpeg = shutil.which("ffmpeg")
    missing = []
    if importlib.util.find_spec("numpy") is None:
        missing.append("numpy>=1.23,<3")
    if not ffmpeg and importlib.util.find_spec("imageio_ffmpeg") is None:
        missing.append("imageio-ffmpeg>=0.5,<1")
    if missing:
        if not auto_install:
            return None
        print("First run: downloading missing audio tools into .rewind-tools ...", flush=True)
        install_wheels(target, missing)
        if str(target) not in sys.path:
            sys.path.append(str(target))
        importlib.invalidate_caches()
    import numpy
    if not ffmpeg:
        import imageio_ffmpeg
        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    return numpy, ffmpeg
