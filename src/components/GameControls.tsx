import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function GameControls({
  onRestart,
  onPause,
  isPaused
}: any) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.btn} onPress={onRestart}>
        <Text style={styles.text}>Restart</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btn} onPress={onPause}>
        <Text style={styles.text}>
          {isPaused ? "Resume" : "Pause"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginBottom: 10,
  },
  btn: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  text: {
    color: "white",
    fontWeight: "bold",
  },
});