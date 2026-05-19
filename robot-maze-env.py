import gymnasium as gym
from gymnasium import spaces
import numpy as np


class RobotMazeEnv(gym.Env):
    """
    Custom Reinforcement Learning Environment
    Robot Navigation with Obstacles and Traps
    Grid Size: 20x20
    """

    def __init__(self):
        super(RobotMazeEnv, self).__init__()

        # =========================
        # 1. Grid Size
        # =========================
        self.rows = 20
        self.cols = 20

        # =========================
        # 2. Start and Goal
        # =========================
        self.start = (0, 0)
        self.goal = (19, 19)

        # =========================
        # 3. Obstacles
        # =========================
        self.obstacles = [
            (0, 5), (1, 7), (2, 10), (3, 4),
            (4, 12), (5, 8), (6, 15), (7, 3),
            (8, 9), (9, 14), (10, 6), (11, 11),
            (12, 17), (13, 2), (14, 13), (15, 7),
            (16, 18), (17, 5), (18, 10)
        ]

        # =========================
        # 4. Traps
        # =========================
        self.traps = [
            (2, 2),
            (5, 5),
            (7, 12),
            (10, 10),
            (13, 15),
            (16, 4)
        ]

        # =========================
        # 5. Action Space
        # =========================
        # 0 = UP
        # 1 = DOWN
        # 2 = LEFT
        # 3 = RIGHT
        self.action_space = spaces.Discrete(4)

        # =========================
        # 6. Observation Space
        # =========================
        self.observation_space = spaces.Box(
            low=np.array([0, 0]),
            high=np.array([self.rows - 1, self.cols - 1]),
            dtype=np.int32
        )

        # =========================
        # 7. Initial State
        # =========================
        self.state = self.start

    def reset(self, seed=None, options=None):
        """
        Reset environment to initial state
        """
        super().reset(seed=seed)

        self.state = self.start

        return np.array(self.state, dtype=np.int32), {}

    def step(self, action):
        """
        Execute one action
        Returns:
        next_state, reward, terminated, truncated, info
        """

        row, col = self.state

        # =========================
        # Move Robot
        # =========================
        if action == 0:  # UP
            row -= 1

        elif action == 1:  # DOWN
            row += 1

        elif action == 2:  # LEFT
            col -= 1

        elif action == 3:  # RIGHT
            col += 1

        # =========================
        # Keep inside boundaries
        # =========================
        row = max(0, min(row, self.rows - 1))
        col = max(0, min(col, self.cols - 1))

        new_state = (row, col)

        reward = -1
        terminated = False
        truncated = False

        # =========================
        # Reward Logic
        # =========================

        # Hit obstacle
        if new_state in self.obstacles:
            reward = -10

            # Stay in same place
            new_state = self.state

        # Fall into trap
        elif new_state in self.traps:
            reward = -20

        # Reach goal
        elif new_state == self.goal:
            reward = 100
            terminated = True

        # Normal movement
        else:
            reward = -1

        self.state = new_state

        return (
            np.array(self.state, dtype=np.int32),
            reward,
            terminated,
            truncated,
            {}
        )

    def render(self):
        """
        Return RGB frame for visualization
        """

        cell_size = 30
        height = self.rows * cell_size
        width = self.cols * cell_size

        frame = np.ones((height, width, 3), dtype=np.uint8) * 255

        for i in range(self.rows):
            for j in range(self.cols):

                y1 = i * cell_size
                y2 = (i + 1) * cell_size
                x1 = j * cell_size
                x2 = (j + 1) * cell_size

                cell = (i, j)

                if cell == self.goal:
                    color = [0, 255, 0]      # Green

                elif cell in self.obstacles:
                    color = [0, 0, 0]        # Black

                elif cell in self.traps:
                    color = [255, 0, 0]      # Red

                elif cell == self.start:
                    color = [0, 0, 255]      # Blue

                else:
                    color = [220, 220, 220]  # Gray

                frame[y1:y2, x1:x2] = color

        # Robot position
        r, c = self.state

        y1 = r * cell_size
        y2 = (r + 1) * cell_size
        x1 = c * cell_size
        x2 = (c + 1) * cell_size

        frame[y1:y2, x1:x2] = [255, 255, 0]  # Yellow Robot

        return frame

    def close(self):
        """
        Close environment
        """
        pass


# =====================================
# Test the Environment
# =====================================

if __name__ == "__main__":
    env = RobotMazeEnv()

    state, info = env.reset()

    print("Initial State:", state)
    print("Action Space:", env.action_space)
    print("Observation Space:", env.observation_space)

    print(env.render())

    done = False
    step_count = 0

    while not done and step_count < 30:
        action = env.action_space.sample()

        next_state, reward, terminated, truncated, info = env.step(action)

        print(f"\nStep {step_count + 1}")
        print(f"Action: {action}")
        print(f"Next State: {next_state}")
        print(f"Reward: {reward}")
        print(f"Terminated: {terminated}")

        print(env.render())

        done = terminated or truncated
        step_count += 1

    env.close()