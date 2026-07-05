import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

const SHIP_WIDTH = 70;
const SHIP_HEIGHT = 60;
const ASTEROID_SIZE = 40;
const HIGH_SCORE_KEY = "HIGH_SCORE";

export default function HomeScreen() {
  const initialShipX = width / 2 - SHIP_WIDTH / 2;

  const [shipX, setShipX] = useState(initialShipX);
  const [asteroidX, setAsteroidX] = useState(
    Math.random() * (width - ASTEROID_SIZE),
  );
  const [asteroidY, setAsteroidY] = useState(0);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    loadHighScore();
  }, []);

  const loadHighScore = async () => {
    try {
      const savedScore = await AsyncStorage.getItem(HIGH_SCORE_KEY);
      if (savedScore !== null) {
        setHighScore(Number(savedScore));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveHighScore = async (newScore: number) => {
    try {
      if (newScore > highScore) {
        await AsyncStorage.setItem(HIGH_SCORE_KEY, newScore.toString());
        setHighScore(newScore);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const moveLeft = () => {
    if (!gameOver) setShipX((prev) => Math.max(10, prev - 30));
  };

  const moveRight = () => {
    if (!gameOver)
      setShipX((prev) => Math.min(width - SHIP_WIDTH - 10, prev + 30));
  };

  const restartGame = () => {
    setScore(0);
    setGameOver(false);
    setShipX(initialShipX);
    setAsteroidY(0);
    setAsteroidX(Math.random() * (width - ASTEROID_SIZE));
  };

  useEffect(() => {
    if (gameOver) return;

    const timer = setInterval(() => {
      setAsteroidY((prev) => {
        const newY = prev + 8;

        if (
          newY + ASTEROID_SIZE >= height - 150 &&
          asteroidX + ASTEROID_SIZE >= shipX &&
          asteroidX <= shipX + SHIP_WIDTH
        ) {
          saveHighScore(score);
          setGameOver(true);
          return prev;
        }

        if (newY > height) {
          setScore((s) => s + 1);
          setAsteroidX(Math.random() * (width - ASTEROID_SIZE));
          return 0;
        }

        return newY;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [asteroidX, shipX, gameOver, score]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚀 Space Escape Runner</Text>

      <Text style={styles.score}>Score: {score}</Text>

      <Text style={styles.highScore}>High Score: {highScore}</Text>

      {gameOver && (
        <View style={styles.gameOverBox}>
          <Text style={styles.gameOver}>💥 GAME OVER</Text>

          <Text style={styles.finalScore}>Final Score: {score}</Text>

          <TouchableOpacity style={styles.restartButton} onPress={restartGame}>
            <Text style={styles.restartText}>Restart Game</Text>
          </TouchableOpacity>
        </View>
      )}

      <View
        style={[
          styles.asteroid,
          {
            left: asteroidX,
            top: asteroidY,
          },
        ]}
      />

      <View
        style={[
          styles.spaceship,
          {
            left: shipX,
          },
        ]}
      >
        <View style={styles.wingLeft} />
        <View style={styles.body} />
        <View style={styles.wingRight} />
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.button} onPress={moveLeft}>
          <Text style={styles.buttonText}>⬅ Left</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={moveRight}>
          <Text style={styles.buttonText}>Right ➡</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#081229",
    alignItems: "center",
  },

  title: {
    marginTop: 60,
    fontSize: 32,
    color: "#38BDF8",
    fontWeight: "bold",
  },

  score: {
    color: "white",
    fontSize: 24,
    marginTop: 20,
  },

  highScore: {
    color: "#FFD700",
    fontSize: 22,
    marginTop: 10,
    marginBottom: 20,
    fontWeight: "bold",
  },

  asteroid: {
    position: "absolute",
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    borderRadius: ASTEROID_SIZE / 2,
    backgroundColor: "gray",
  },

  spaceship: {
    position: "absolute",
    bottom: 90,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  wingLeft: {
    width: 15,
    height: 25,
    backgroundColor: "#60A5FA",
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },

  body: {
    width: 40,
    height: SHIP_HEIGHT,
    backgroundColor: "#38BDF8",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  wingRight: {
    width: 15,
    height: 25,
    backgroundColor: "#60A5FA",
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },

  controls: {
    position: "absolute",
    bottom: 10,
    flexDirection: "row",
    gap: 20,
  },

  button: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
  },

  gameOverBox: {
    marginTop: 20,
    alignItems: "center",
  },

  gameOver: {
    color: "#EF4444",
    fontSize: 32,
    fontWeight: "bold",
  },

  finalScore: {
    color: "white",
    fontSize: 22,
    marginTop: 10,
    marginBottom: 20,
  },

  restartButton: {
    backgroundColor: "#22C55E",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },

  restartText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});
