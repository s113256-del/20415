const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

canvas.width = 1024;
canvas.height = 576;

const gravity = 0.7;

class Player {
    constructor({ position, velocity, color = 'red', offset }) {
        this.position = position;
        this.velocity = velocity;
        this.width = 50;
        this.height = 150;
        this.lastKey;
        this.attackBox = {
            position: {
                x: this.position.x,
                y: this.position.y
            },
            offset,
            width: 100,
            height: 50
        };
        this.color = color;
        this.isAttacking;
        this.health = 100;
        this.isBlocking = false;
    }

    draw() {
        const bodyWidth = 30;
        const bodyHeight = 80;
        const headSize = 25;
        const limbWidth = 10;
        const armLength = 60;
        const legLength = 50;
        const bodyX = this.position.x + (this.width - bodyWidth) / 2; // Center the body
        const bodyY = this.position.y + headSize;

        // Head
        ctx.fillStyle = 'burlywood';
        ctx.fillRect(bodyX + (bodyWidth - headSize) / 2, this.position.y, headSize, headSize);

        // Body
        ctx.fillStyle = this.color;
        ctx.fillRect(bodyX, bodyY, bodyWidth, bodyHeight);

        // Arms
        // Left Arm
        ctx.fillRect(bodyX - limbWidth, bodyY, limbWidth, armLength);
        // Right Arm
        ctx.fillRect(bodyX + bodyWidth, bodyY, limbWidth, armLength);

        // Legs
        // Left Leg
        ctx.fillRect(bodyX, bodyY + bodyHeight, limbWidth, legLength);
        // Right Leg
        ctx.fillRect(bodyX + bodyWidth - limbWidth, bodyY + bodyHeight, limbWidth, legLength);


        // Attack box
        if (this.isAttacking) {
            ctx.fillStyle = 'green';
            ctx.fillRect(
                this.attackBox.position.x,
                this.attackBox.position.y,
                this.attackBox.width,
                this.attackBox.height
            );
        }

        // Block
        if (this.isBlocking) {
            ctx.fillStyle = 'rgba(0, 0, 255, 0.5)';
            ctx.fillRect(this.position.x, this.position.y, this.width, this.height);
        }
    }

    update() {
        this.draw();
        this.attackBox.position.x = this.position.x + this.attackBox.offset.x;
        this.attackBox.position.y = this.position.y;

        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        // Boundary checks
        if (this.position.x < 0) {
            this.position.x = 0;
        }
        if (this.position.x + this.width > canvas.width) {
            this.position.x = canvas.width - this.width;
        }

        // Gravity and ground check
        if (this.position.y + this.height >= canvas.height) {
            this.position.y = canvas.height - this.height;
            this.velocity.y = 0;
        } else {
            this.velocity.y += gravity;
        }
    }

    attack() {
        this.isAttacking = true;
        setTimeout(() => {
            this.isAttacking = false;
        }, 100);
    }

    block() {
        this.isBlocking = true;
    }

    unblock() {
        this.isBlocking = false;
    }
}

const player1 = new Player({
    position: {
        x: 0,
        y: canvas.height - 150
    },
    velocity: {
        x: 0,
        y: 0
    },
    offset: {
        x: 0,
        y: 0
    }
});

const player2 = new Player({
    position: {
        x: 400,
        y: canvas.height - 150
    },
    velocity: {
        x: 0,
        y: 0
    },
    color: 'blue',
    offset: {
        x: -50,
        y: 0
    }
});

const keys = {
    a: {
        pressed: false
    },
    d: {
        pressed: false
    },
    s: {
        pressed: false
    },
    ArrowRight: {
        pressed: false
    },
    ArrowLeft: {
        pressed: false
    },
    ArrowDown: {
        pressed: false
    }
};

function rectangularCollision({ rectangle1, rectangle2 }) {
    return (
        rectangle1.attackBox.position.x + rectangle1.attackBox.width >= rectangle2.position.x &&
        rectangle1.attackBox.position.x <= rectangle2.position.x + rectangle2.width &&
        rectangle1.attackBox.position.y + rectangle1.attackBox.height >= rectangle2.position.y &&
        rectangle1.attackBox.position.y <= rectangle2.position.y + rectangle2.height
    );
}

function determineWinner({ player1, player2, timerId }) {
    clearTimeout(timerId);
    document.querySelector('#displayText').style.display = 'flex';
    if (player1.health === player2.health) {
        document.querySelector('#displayText').innerHTML = 'Tie';
    } else if (player1.health > player2.health) {
        document.querySelector('#displayText').innerHTML = 'Player 1 Wins';
    } else if (player2.health > player1.health) {
        document.querySelector('#displayText').innerHTML = 'Player 2 Wins';
    }
}

let timer = 60;
let timerId;
function decreaseTimer() {
    if (timer > 0) {
        timerId = setTimeout(decreaseTimer, 1000);
        timer--;
        document.querySelector('#timer').innerHTML = timer;
    }

    if (timer === 0) {
        determineWinner({ player1, player2, timerId });
    }
}

decreaseTimer();

function animate() {
    window.requestAnimationFrame(animate);
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    player1.update();
    player2.update();

    player1.velocity.x = 0;
    player2.velocity.x = 0;

    // Player 1 movement
    if (keys.a.pressed && player1.lastKey === 'a') {
        player1.velocity.x = -5;
    } else if (keys.d.pressed && player1.lastKey === 'd') {
        player1.velocity.x = 5;
    }

    // Player 2 movement
    if (keys.ArrowLeft.pressed && player2.lastKey === 'ArrowLeft') {
        player2.velocity.x = -5;
    } else if (keys.ArrowRight.pressed && player2.lastKey === 'ArrowRight') {
        player2.velocity.x = 5;
    }

    // Detect for collision
    if (
        rectangularCollision({
            rectangle1: player1,
            rectangle2: player2
        }) &&
        player1.isAttacking
    ) {
        player1.isAttacking = false;
        if (!player2.isBlocking) {
            player2.health -= 20;
            document.querySelector('#player2-health').style.width = player2.health + '%';
        }
    }

    if (
        rectangularCollision({
            rectangle1: player2,
            rectangle2: player1
        }) &&
        player2.isAttacking
    ) {
        player2.isAttacking = false;
        if (!player1.isBlocking) {
            player1.health -= 20;
            document.querySelector('#player1-health').style.width = player1.health + '%';
        }
    }

    // End game based on health
    if (player1.health <= 0 || player2.health <= 0) {
        determineWinner({ player1, player2, timerId });
    }
}

animate();

window.addEventListener('keydown', (event) => {
    switch (event.key) {
        case 'd':
            keys.d.pressed = true;
            player1.lastKey = 'd';
            break;
        case 'a':
            keys.a.pressed = true;
            player1.lastKey = 'a';
            break;
        case 'w':
            if (player1.velocity.y === 0) {
                player1.velocity.y = -20;
            }
            break;
        case ' ':
            player1.attack();
            break;
        case 's':
            player1.block();
            break;

        case 'ArrowRight':
            keys.ArrowRight.pressed = true;
            player2.lastKey = 'ArrowRight';
            break;
        case 'ArrowLeft':
            keys.ArrowLeft.pressed = true;
            player2.lastKey = 'ArrowLeft';
            break;
        case 'ArrowUp':
            if (player2.velocity.y === 0) {
                player2.velocity.y = -20;
            }
            break;
        case 'ArrowDown':
            player2.attack();
            break;
        case 'PageDown':
            player2.block();
            break;
    }
});

window.addEventListener('keyup', (event) => {
    switch (event.key) {
        case 'd':
            keys.d.pressed = false;
            break;
        case 'a':
            keys.a.pressed = false;
            break;
        case 's':
            player1.unblock();
            break;
    }

    // Player 2 keys
    switch (event.key) {
        case 'ArrowRight':
            keys.ArrowRight.pressed = false;
            break;
        case 'ArrowLeft':
            keys.ArrowLeft.pressed = false;
            break;
        case 'PageDown':
            player2.unblock();
            break;
    }
});