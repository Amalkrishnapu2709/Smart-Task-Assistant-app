import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const apiKey = Constants.expoConfig.extra.EXPO_PUBLIC_OPENAI_KEY;

export default function HomeScreen() {
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const suggestions = [
    "Plan my study schedule",
    "Start a fitness routine",
    "Prepare for an exam",
    "Clean and organize my room",
    "Learn a new programming concept",
    "Work on a personal project",
  ];

  const generateAITasks = async () => {
    if (!goal.trim()) return;

    setLoading(true);

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: `Break this goal into actionable tasks: ${goal}`,
            },
          ],
        }),
      });

      const json = await response.json();
      const aiTasks = json.choices[0].message.content;

      const formattedTasks = aiTasks
        .split("\n")
        .filter((t) => t.trim().length > 0)
        .map((line) => ({
          title: line.replace(/^\d+\./, "").trim(),
          priority: "Medium",
          time: "10",
        }));

      // ✅ Save history properly
      const existing = await AsyncStorage.getItem("history");
      const oldHistory = existing ? JSON.parse(existing) : [];

      const newEntry = {
        goal,
        tasks: formattedTasks,
        date: new Date().toISOString(),
      };

      const updatedHistory = [newEntry, ...oldHistory];
      await AsyncStorage.setItem("history", JSON.stringify(updatedHistory));

      // ✅ Navigate after saving
      router.push(`/tasks?tasks=${encodeURIComponent(JSON.stringify(formattedTasks))}`);
    } catch (error) {
      console.log("Error:", error);
    }

    setLoading(false);
  };


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Smart Task Assistant</Text>

      <TextInput
        style={styles.input}
        placeholder="What do you want to accomplish today?"
        value={goal}
        onChangeText={setGoal}
      />

      {/* ✅ Suggestion section added safely */}
      <View style={{ marginTop: 10 }}>
        <Text style={styles.suggestionTitle}>Suggestions</Text>

        <View style={styles.suggestionContainer}>
          {suggestions.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionChip}
              onPress={() => setGoal(item)}
            >
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={generateAITasks}>
        <Text style={styles.buttonText}>
          {loading ? "Generating..." : "Generate Tasks"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#4A90E2",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },

  // ✅ suggestion styles
  suggestionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  suggestionContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  suggestionChip: {
    backgroundColor: "#E6F4FE",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#BBDFFA",
  },
  suggestionText: {
    color: "#0056B3",
    fontSize: 14,
    fontWeight: "500",
  },
});
