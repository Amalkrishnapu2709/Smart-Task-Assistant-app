import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function TasksScreen() {
  const [taskText, setTaskText] = useState("");
  const [tasks, setTasks] = useState([]);

  const { tasks: incoming } = useLocalSearchParams();

  // ✅ Load tasks sent from Home screen (AI tasks)
  useEffect(() => {
    if (incoming) {
      const parsed = JSON.parse(incoming);

      // ✅ Convert AI tasks to proper format
      const converted = parsed.map((t) => ({
        id: Date.now().toString() + Math.random(),
        title: t.title,
        completed: false,
        priority: t.priority,
        time: t.time,
      }));

      setTasks(converted);
    }
  }, [incoming]);

  const addTask = () => {
    if (!taskText.trim()) return;

    setTasks([
      ...tasks,
      {
        id: Date.now().toString(),
        title: taskText,
        completed: false,
      },
    ]);

    setTaskText("");
  };

  const toggleTask = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Your Tasks</Text>

      {/* Add Task Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add new task…"
          value={taskText}
          onChangeText={setTaskText}
          placeholderTextColor="#999"
        />

        <TouchableOpacity style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Task List */}
      <View style={{ marginTop: 25 }}>
        {tasks.map((task) => (
          <TouchableOpacity
            key={task.id}
            style={[
              styles.taskCard,
              task.completed && styles.completedCard,
            ]}
            onPress={() => toggleTask(task.id)}
            onLongPress={() => deleteTask(task.id)}
          >
            <Text
              style={[
                styles.taskTitle,
                task.completed && styles.completedText,
              ]}
            >
              {task.title}
            </Text>

            {/* Display priority + time if available (AI tasks) */}
            {task.priority && (
              <Text style={{ color: "#666", marginTop: 4 }}>
                Priority: {task.priority} | Time: {task.time} min
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111",
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: "#f2f2f7",
    padding: 15,
    borderRadius: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e5e5e5",
  },
  addButton: {
    backgroundColor: "#111",
    width: 55,
    height: 55,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "white",
    fontSize: 28,
    fontWeight: "700",
    marginTop: -4,
  },
  taskCard: {
    padding: 18,
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: "#f8f8f8",
    borderWidth: 1,
    borderColor: "#eee",
  },
  completedCard: {
    backgroundColor: "#e6ffe6",
    borderColor: "#b5e8b5",
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#6d6d6d",
  },
});
