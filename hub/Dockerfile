FROM python:3.12-slim
# ffmpeg của Debian có rubberband: đổi tông nhạc chất lượng cao cho karaoke
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir "aiohttp>=3.9,<4" yt-dlp
COPY hub.py /app/hub.py
USER 1000:1000
CMD ["python", "-u", "/app/hub.py"]
