"""Paths shared by every pipeline step. Override with environment variables."""
import os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.dirname(HERE)
WORK=os.path.abspath(os.environ.get("REEL_WORK",os.path.join(ROOT,"work")))
VIDEO=os.environ.get("REEL_VIDEO",os.path.join(WORK,"input.mp4"))
FONTS=os.path.join(ROOT,"assets","fonts")+"/"
MODELS=os.path.join(ROOT,"assets","models")
OUT=os.environ.get("REEL_OUT",os.path.join(ROOT,"output"))
