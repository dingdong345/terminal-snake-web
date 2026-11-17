# Terminal Snake Web

A standalone browser version of Snake with apples, score tracking, timed blue bonus balls, a menu, and phone-friendly touch controls.

## Live demo

Play online: https://terminal-snake-web.vercel.app/

## Run locally

Open `index.html` directly in a browser, or start a local web server from this directory:

```bash
python3 -m http.server
```

Then visit <http://localhost:8000>.

## Controls

On phones and other touch devices, use the on-screen directional buttons.

On desktop:

- **WASD** or **arrow keys**: Move
- **E** or **Enter**: Open the game-mode menu
- **1** or **B**: Choose Batch Collect
- **2** or **C**: Choose Classic
- **R**: Restart after game over
- **M**: Return to the menu during or after a game
- **Q** or **Esc**: Return to the menu

Batch Collect has 10 red apples at a time, keeping at least a two-tile gap
between apples when space allows; collecting all 10 starts the next batch, and
the scoreboard shows how many batches you have completed. After 4 completed
batches a blue bonus ball appears for 8 seconds.
Classic has one apple at a time and shows a bonus every 10 points. Apples give
1 point and bonuses give 5 points.
