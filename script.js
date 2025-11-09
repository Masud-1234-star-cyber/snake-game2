class SnakeGame {
  constructor() {
    this.canvas = document.getElementById("gameBoard")
    this.ctx = this.canvas.getContext("2d")
    this.scoreElement = document.getElementById("score")
    this.highScoreElement = document.getElementById("highScore")
    this.gameOverElement = document.getElementById("gameOver")
    this.finalScoreElement = document.getElementById("finalScore")

    // Game settings
    this.gridSize = 20
    this.tileCount = this.canvas.width / this.gridSize

    // Game state
    this.snake = [{ x: 10, y: 10 }]
    this.food = {}
    this.dx = 0
    this.dy = 0
    this.score = 0
    this.highScore = localStorage.getItem("snakeHighScore") || 0
    this.gameRunning = false
    this.gamePaused = false

    this.init()
  }

  init() {
    this.highScoreElement.textContent = this.highScore
    this.generateFood()
    this.setupEventListeners()
    this.draw()
  }

  setupEventListeners() {
    // Keyboard controls
    document.addEventListener("keydown", (e) => {
      if (!this.gameRunning || this.gamePaused) return

      const key = e.key.toLowerCase()

      // Prevent reverse direction
      if ((key === "arrowleft" || key === "a") && this.dx !== 1) {
        this.dx = -1
        this.dy = 0
      }
      if ((key === "arrowright" || key === "d") && this.dx !== -1) {
        this.dx = 1
        this.dy = 0
      }
      if ((key === "arrowup" || key === "w") && this.dy !== 1) {
        this.dx = 0
        this.dy = -1
      }
      if ((key === "arrowdown" || key === "s") && this.dy !== -1) {
        this.dx = 0
        this.dy = 1
      }
    })

    // Button controls
    document.getElementById("startBtn").addEventListener("click", () => {
      this.startGame()
    })

    document.getElementById("pauseBtn").addEventListener("click", () => {
      this.togglePause()
    })

    document.getElementById("restartBtn").addEventListener("click", () => {
      this.restartGame()
    })

    // Mobile controls
    document.querySelectorAll(".control-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!this.gameRunning || this.gamePaused) return

        const direction = btn.dataset.direction

        if (direction === "left" && this.dx !== 1) {
          this.dx = -1
          this.dy = 0
        }
        if (direction === "right" && this.dx !== -1) {
          this.dx = 1
          this.dy = 0
        }
        if (direction === "up" && this.dy !== 1) {
          this.dx = 0
          this.dy = -1
        }
        if (direction === "down" && this.dy !== -1) {
          this.dx = 0
          this.dy = 1
        }
      })
    })
  }

  startGame() {
    if (this.gameRunning) return

    this.gameRunning = true
    this.gamePaused = false
    this.dx = 1
    this.dy = 0
    this.gameLoop()

    document.getElementById("startBtn").textContent = "Restart"
  }

  togglePause() {
    if (!this.gameRunning) return

    this.gamePaused = !this.gamePaused
    document.getElementById("pauseBtn").textContent = this.gamePaused ? "Resume" : "Pause"

    if (!this.gamePaused) {
      this.gameLoop()
    }
  }

  restartGame() {
    this.gameRunning = false
    this.gamePaused = false
    this.snake = [{ x: 10, y: 10 }]
    this.dx = 0
    this.dy = 0
    this.score = 0
    this.scoreElement.textContent = this.score
    this.gameOverElement.style.display = "none"
    this.generateFood()
    this.draw()

    document.getElementById("startBtn").textContent = "Start Game"
    document.getElementById("pauseBtn").textContent = "Pause"
  }

  gameLoop() {
    if (!this.gameRunning || this.gamePaused) return

    setTimeout(() => {
      this.update()
      this.draw()
      this.gameLoop()
    }, 150)
  }

  update() {
    const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy }

    // Check wall collision
    if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
      this.gameOver()
      return
    }

    // Check self collision
    for (const segment of this.snake) {
      if (head.x === segment.x && head.y === segment.y) {
        this.gameOver()
        return
      }
    }

    this.snake.unshift(head)

    // Check food collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 1
      this.scoreElement.textContent = this.score
      this.generateFood()
    } else {
      this.snake.pop()
    }
  }

  draw() {
    // Clear canvas
    this.ctx.fillStyle = "#2a2a2a"
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    // Draw snake
    this.ctx.fillStyle = "#4ecdc4"
    for (let i = 0; i < this.snake.length; i++) {
      const segment = this.snake[i]

      // Head is slightly different color
      if (i === 0) {
        this.ctx.fillStyle = "#45b7aa"
      } else {
        this.ctx.fillStyle = "#4ecdc4"
      }

      this.ctx.fillRect(
        segment.x * this.gridSize + 1,
        segment.y * this.gridSize + 1,
        this.gridSize - 2,
        this.gridSize - 2,
      )
    }

    // Draw food
    this.ctx.fillStyle = "#ff6b6b"
    this.ctx.beginPath()
    this.ctx.arc(
      this.food.x * this.gridSize + this.gridSize / 2,
      this.food.y * this.gridSize + this.gridSize / 2,
      this.gridSize / 2 - 1,
      0,
      2 * Math.PI,
    )
    this.ctx.fill()
  }

  generateFood() {
    this.food = {
      x: Math.floor(Math.random() * this.tileCount),
      y: Math.floor(Math.random() * this.tileCount),
    }

    // Make sure food doesn't spawn on snake
    for (const segment of this.snake) {
      if (segment.x === this.food.x && segment.y === this.food.y) {
        this.generateFood()
        return
      }
    }
  }

  gameOver() {
    this.gameRunning = false
    this.finalScoreElement.textContent = this.score

    // Update high score
    if (this.score > this.highScore) {
      this.highScore = this.score
      this.highScoreElement.textContent = this.highScore
      localStorage.setItem("snakeHighScore", this.highScore)
    }

    this.gameOverElement.style.display = "block"
  }
}

// Start the game when page loads
window.addEventListener("load", () => {
  new SnakeGame()
})
