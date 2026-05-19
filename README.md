# Maze Robot using Q-Learning & Dyna-Q

## Overview

This project implements a maze-solving robot using two Reinforcement Learning algorithms: **Q-Learning** and **Dyna-Q**.
The goal is to train an agent to navigate through a maze and reach the target using the optimal path.

Both algorithms achieved:

* 100% success rate
* Optimal average rewards

However, **Dyna-Q** showed faster convergence and higher sample efficiency by combining real experiences with simulated planning steps.

---

## Results

| Algorithm  | Convergence Episode | Success Rate |
| ---------- | ------------------- | ------------ |
| Q-Learning | 579                 | 100%         |
| Dyna-Q     | 271                 | 100%         |

### Key Findings

* Dyna-Q converged nearly twice as fast as Q-Learning.
* Planning steps in Dyna-Q improved learning speed significantly.
* Both algorithms achieved the same final optimal policy.

---

## Technologies Used

* Python
* NumPy
* Matplotlib
* Reinforcement Learning

---

## Team Roles

| Team Member         | Role                 |
| ------------------- | -------------------- |
| Eng. Rahma Reda     | Environment Creation |
| Eng. Manar Magdy    | QLearningAgent Model |
| Eng. Renad Ayman    | DynaQAgent Model     |
| Eng. Alaa Hamed     | Evaluation           |
| Eng. Hasnaa Mohamed | Visualization        |

---

## Project Features

* Maze environment simulation
* Q-Learning implementation
* Dyna-Q implementation
* Performance comparison
* Training visualization
* Convergence analysis

---

## Conclusion

The project demonstrates that Dyna-Q is more efficient than traditional Q-Learning due to its ability to learn from both real and simulated experiences, leading to faster convergence while maintaining optimal performance.
