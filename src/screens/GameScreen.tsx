import React, { useEffect, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    View
} from "react-native";

import Card from "../components/Card";
import GameControls from "../components/GameControls";

import { generateCards } from "../game/cardData";
import { LEVELS } from "../game/difficulty";

import {
    loadSounds,
    playArchiverSound,
    playFlipSound,
    playLostSound,
    playMatchSound,
    playWinSound
} from "../game/soundManager";

const LEVEL_TIME = {
    easy: 30,
    medium: 60,
    hard: 100
};

export default function GameScreen() {

    const levelOrder = ["easy", "medium", "hard"];

    const [levelIndex, setLevelIndex] = useState(0);
    const level = levelOrder[levelIndex];

    const [cards, setCards] = useState(generateCards(LEVELS.easy));
    const [selected, setSelected] = useState<any[]>([]);
    const [moves, setMoves] = useState(0);
    const [timer, setTimer] = useState(0);

    const [isPaused, setIsPaused] = useState(false);
    const [isWin, setIsWin] = useState(false);
    const [isGameComplete, setIsGameComplete] = useState(false);
    const [isTimeUp, setIsTimeUp] = useState(false);
    const [blink, setBlink] = useState(false);

    // LOAD SOUNDS
    useEffect(() => {
        loadSounds();
    }, []);

    // MAIN TIMER
    useEffect(() => {

        if (isPaused || isWin || isGameComplete || isTimeUp) return;

        const interval = setInterval(() => {

            setTimer(t => {

                const newTime = t + 1;
                const maxTime = LEVEL_TIME[level as keyof typeof LEVEL_TIME];

                if (newTime >= maxTime) {
                    setIsTimeUp(true);
                    setIsPaused(true);
                    playLostSound();
                    return maxTime;
                }

                return newTime;
            });

        }, 1000);

        return () => clearInterval(interval);

    }, [isPaused, isWin, isGameComplete, isTimeUp, level]);

    // BLINK WHEN 5 SEC LEFT
    useEffect(() => {

        const maxTime = LEVEL_TIME[level as keyof typeof LEVEL_TIME];
        const remaining = maxTime - timer;

        if (remaining > 5 || isPaused || isWin || isTimeUp) {
            setBlink(false);
            return;
        }

        const interval = setInterval(() => {
            setBlink(b => !b);
        }, 400);

        return () => clearInterval(interval);

    }, [timer, level, isPaused, isWin, isTimeUp]);

    // AUTO RESTART AFTER TIME UP (3 SECONDS)
    useEffect(() => {

        if (!isTimeUp) return;

        const timeout = setTimeout(() => {

            const pairCount = LEVELS[level as keyof typeof LEVELS];

            setCards(generateCards(pairCount));
            setMoves(0);
            setTimer(0);
            setIsPaused(false);
            setIsTimeUp(false);
            setSelected([]);

        }, 3000);

        return () => clearTimeout(timeout);

    }, [isTimeUp]);

    // AUTO RESET AFTER GAME COMPLETE (6 SECONDS)
    useEffect(() => {

        if (!isGameComplete) return;

        const timeout = setTimeout(() => {

            // Reset everything back to EASY
            setLevelIndex(0);
            setCards(generateCards(LEVELS.easy));
            setMoves(0);
            setTimer(0);
            setIsWin(false);
            setIsPaused(false);
            setIsGameComplete(false);
            setIsTimeUp(false);
            setSelected([]);

        }, 6000); // 6 seconds

        return () => clearTimeout(timeout);

    }, [isGameComplete]);

    const handleFlip = (card: any) => {

        if (selected.length === 2 || isPaused || isWin || isGameComplete || isTimeUp) return;

        playFlipSound();

        const updated = cards.map(c =>
            c.id === card.id ? { ...c, isFlipped: true } : c
        );

        const newSelected = [...selected, card];

        setCards(updated);
        setSelected(newSelected);

        if (newSelected.length === 2) {
            setMoves(m => m + 1);
            checkMatch(newSelected, updated);
        }
    };

    const checkMatch = (selectedCards: any[], currentCards: any[]) => {

        setTimeout(() => {

            let updated = [...currentCards];

            if (selectedCards[0].icon === selectedCards[1].icon) {

                playMatchSound();

                updated = updated.map(c =>
                    c.icon === selectedCards[0].icon
                        ? { ...c, isMatched: true }
                        : c
                );

            } else {

                updated = updated.map(c =>
                    selectedCards.find(sc => sc.id === c.id)
                        ? { ...c, isFlipped: false }
                        : c
                );
            }

            setCards(updated);
            setSelected([]);

            if (updated.every(c => c.isMatched)) {
                handleLevelWin();
            }

        }, 700);
    };

    const handleLevelWin = () => {

        setIsWin(true);
        setIsPaused(true);

        if (level === "hard") {
            playArchiverSound();
            setIsGameComplete(true);
            return;
        }

        playWinSound();

        setTimeout(() => {
            goToNextLevel();
        }, 2000);
    };

    const goToNextLevel = () => {

        setIsTimeUp(false);

        const nextIndex = levelIndex + 1;
        setLevelIndex(nextIndex);

        const nextLevel = levelOrder[nextIndex];
        const pairCount = LEVELS[nextLevel as keyof typeof LEVELS];

        setCards(generateCards(pairCount));
        setMoves(0);
        setTimer(0);
        setIsWin(false);
        setIsPaused(false);
        setSelected([]);
    };

    const restartGame = () => {

        setIsTimeUp(false);
        setLevelIndex(0);

        setCards(generateCards(LEVELS.easy));
        setMoves(0);
        setTimer(0);
        setIsWin(false);
        setIsPaused(false);
        setIsGameComplete(false);
        setSelected([]);
    };

    const togglePause = () => setIsPaused(p => !p);

    const remainingTime =
        LEVEL_TIME[level as keyof typeof LEVEL_TIME] - timer;

    return (
        <View style={styles.container}>

            <View style={styles.headerBox}>
                <Text style={styles.gameTitle}>🎮 MEMORY GAME</Text>

                <View style={styles.statsRow}>
                    <Text
                        style={[
                            styles.statText,
                            remainingTime <= 5 && styles.dangerTime,
                            blink && styles.blink
                        ]}
                    >
                        ⏱ {remainingTime}s
                    </Text>

                    <Text style={styles.levelText}>{level.toUpperCase()}</Text>
                    <Text style={styles.statText}>🎯 {moves}</Text>
                </View>
            </View>

            <GameControls
                onRestart={restartGame}
                onPause={togglePause}
                isPaused={isPaused}
            />

            <View style={styles.boardContainer}>

                <FlatList
                    data={cards}
                    numColumns={4}
                    keyExtractor={i => i.id.toString()}
                    renderItem={({ item }) => (
                        <Card card={item} onPress={handleFlip} />
                    )}
                />

                {(isPaused || isWin || isGameComplete || isTimeUp) && (
                    <View style={styles.overlay}>

                        {isPaused && !isWin && !isTimeUp && (
                            <Text style={styles.overlayText}>⏸ PAUSED</Text>
                        )}

                        {isWin && !isGameComplete && (
                            <Text style={styles.overlayText}>
                                LEVEL COMPLETE 🎉
                            </Text>
                        )}

                        {isGameComplete && (
                            <Text style={styles.overlayTextSuccess}>
                                උඹ නම් සුපිරි වැඩ්ඩෙක් මචං 🔥
                            </Text>
                        )}

                        {isTimeUp && (
                            <Text style={styles.overlayTextLose}>
                                ශික් බූරුවා!😄 වෙලාවට වැඩක් කරගන්න බෑ
                            </Text>
                        )}

                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        paddingTop: 60
    },
    headerBox: {
        width: "90%",
        backgroundColor: "#1e1e2f",
        borderRadius: 18,
        paddingVertical: 18,
        paddingHorizontal: 20,
        alignItems: "center",
        marginBottom: 15,
        shadowColor: "#000",
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6
    },
    gameTitle: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#ffffff"
    },
    levelText: {
        fontSize: 18,
        color: "#2ecc71",
        fontWeight: "bold"
    },
    statsRow: {
        flexDirection: "row",
        marginTop: 12,
        width: "70%",
        justifyContent: "space-between"
    },
    statText: {
        fontSize: 18,
        color: "#f1f2f6",
        fontWeight: "600"
    },
    dangerTime: {
        color: "#ff3b30",
        fontWeight: "bold"
    },
    blink: {
        opacity: 0.2
    },
    boardContainer: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center"
    },
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.55)"
    },
    overlayText: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#ffffff",
        textAlign: "center"
    },
    overlayTextSuccess: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#00ffcc",
        textAlign: "center",
        paddingHorizontal: 30
    },
    overlayTextLose: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#ffffff",
        textAlign: "center",
        paddingHorizontal: 30,
    }
});