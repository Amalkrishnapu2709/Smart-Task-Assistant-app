import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);

  // ✅ Load history every time screen is focused
  useFocusEffect(
    useCallback(() => {
      const loadHistory = async () => {
        const saved = await AsyncStorage.getItem("history");
        if (saved) {
          setHistory(JSON.parse(saved));
        } else {
          setHistory([]);
        }
      };

      loadHistory();
    }, [])
  );

  // ✅ Clear all history
  const clearHistory = async () => {
    await AsyncStorage.removeItem("history");
    setHistory([]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>

        {history.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {history.length === 0 ? (
        <Text style={styles.emptyText}>No history yet</Text>
      ) : (
        history.map((item, index) => (
          <View key={index} style={styles.card}>
            <Text style={styles.goal}>🎯 {item.goal}</Text>
            <Text style={styles.date}>
              {new Date(item.date).toLocaleString()}
            </Text>

            {item.tasks.map((t, i) => (
              <Text key={i} style={styles.task}>
                • {t.title}
              </Text>
            ))}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
  },
  clearButton: {
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  clearText: {
    color: "white",
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 18,
    color: "#999",
    textAlign: "center",
    marginTop: 40,
  },
  card: {
    padding: 15,
    backgroundColor: "#f2f2f2",
    borderRadius: 10,
    marginBottom: 15,
  },
  goal: {
    fontSize: 18,
    fontWeight: "600",
  },
  date: {
    color: "#777",
    marginVertical: 5,
  },
  task: {
    marginLeft: 10,
    color: "#444",
  },
});
