import React, { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from "react-native-reanimated";

export default function Card({ card, onPress }: any) {

  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withTiming(card.isFlipped || card.isMatched ? 180 : 0, {
      duration: 300
    });
  }, [card.isFlipped, card.isMatched]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotateY: `${rotation.value}deg` }]
    };
  });

  return (
    <TouchableOpacity
      onPress={() => onPress(card)}
      disabled={card.isFlipped || card.isMatched}
    >
      <Animated.View style={[styles.card, animatedStyle]}>
        <Text style={styles.text}>
          {card.isFlipped || card.isMatched ? card.icon : "❓"}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 80,
    height: 80,
    margin: 6,
    backgroundColor: "#4A90E2",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 32,
  },
});
