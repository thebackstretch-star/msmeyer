# Keyboard Reaction Duel - STARTER CODE
# Team members:
#
# Run this file first. A window opens and shows the name of each key you press.
# Everything marked TODO is yours to write.

import random
import time
import tkinter as tk

# ---------- Settings (change these to fit your team) ----------
PLAYERS = {"a": "Player 1", "l": "Player 2"}   # key : player name
SCORE_FILE = "high_scores.txt"

# ---------- Game data that changes while the game runs ----------
# state is always one of: "ready", "waiting", "go", "over"
game = {"state": "ready", "go_time": 0, "timer": None}


# ---------- The window (this part already works) ----------
window = tk.Tk()
window.title("Keyboard Reaction Duel")
window.geometry("800x600")

message = tk.Label(window, font=("Arial", 24), fg="white", wraplength=700)
message.pack(expand=True)


def show(color, text):
    """Change the background color and the message on the screen."""
    window.config(bg=color)
    message.config(bg=color, text=text)


# ---------- Game logic (your job) ----------
def start_round():
    """Begin a round: red screen, then green after a random delay."""
    # TODO 1: set the state to "waiting" and show a red screen.
    #         Pick a random delay, then use window.after() to call
    #         turn_green later. Save what after() returns in game["timer"].
    pass


def turn_green():
    """The delay is over, so the race is on."""
    # TODO 2: set the state to "go", show a green screen, and save the
    #         current time in game["go_time"].
    pass


def on_key(event):
    """Tkinter runs this every time any key is pressed."""
    key = event.keysym.lower()
    show("purple", "You pressed: " + key)
    # TODO 3: replace the show() line above with the real rules.
    #         What should happen depends on the key AND on game["state"].
    #         Use the state table in the handout.


def finish_round(winner, reason):
    """End the round and announce the winner."""
    # TODO 4: set the state to "over" and show the winner, the reason,
    #         and how to play again.
    pass


# ---------- High scores (your job) ----------
def save_score(name, seconds, filename):
    """Add one line to the file, like this: Maya,0.243"""
    # TODO 5
    pass


def load_scores(filename):
    """Return a list of (seconds, name) tuples, fastest first.
    Return an empty list if the file does not exist yet."""
    # TODO 6
    return []


def top_five_text(scores):
    """Return one string that lists the five fastest times."""
    # TODO 7
    return ""


# ---------- Start the program (this part already works) ----------
show("purple", "Keyboard Reaction Duel\n\nPress any key to test the window")
window.bind("<KeyPress>", on_key)
window.focus_force()
window.mainloop()
