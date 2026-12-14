#!/bin/sh
# Run from the repository root. Four seconds of stillness, two seconds of dissolve.
set -eu
out=public/video/engineering-loop.mp4
normalise='scale=1600:900:force_original_aspect_ratio=increase:flags=lanczos,crop=1600:900,setsar=1,fps=24'
# xfade's P runs from 1 to 0; smoothstep brings each end gently to rest.
fade='xfade=transition=custom:expr=B+(A-B)*P*P*(3-2*P):duration=2'
ffmpeg -v error -y -loop 1 -t 6 -i public/media/atlas-line.webp \
  -loop 1 -t 8 -i public/media/atlas-control.webp \
  -loop 1 -t 8 -i public/media/5ba63ddc30c4dbbcaa33.jpg \
  -filter_complex_threads 2 -filter_complex \
  "[0:v]${normalise},split[first][last];[1:v]${normalise}[second];[2:v]${normalise}[third];[first][second]${fade}:offset=4[ab];[ab][third]${fade}:offset=10[abc];[abc][last]${fade}:offset=16,format=yuv420p[v]" \
  -map '[v]' -t 18.25 -an -c:v libx264 -threads 4 -crf 18 -movflags +faststart "$out"
# Match the actual video framing before autoplay starts, also on portrait screens.
ffmpeg -v error -y -i "$out" -frames:v 1 -quality 91 public/media/engineering-loop-poster.webp
