#!/bin/sh
# Short 1 shares the main film's engine and photos: copy them in (the renderer serves only this folder).
cp -r ../not-ours-motion/engine engine && mkdir -p assets && cp -r ../not-ours-motion/assets/photos assets/ && cp ../not-ours-motion/assets/geo.json assets/
# then: python3 bed.py && node engine/render.js video && node engine/render.js mux
