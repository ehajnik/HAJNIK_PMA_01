import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Keyboard,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { obce } from "./data/obce";

const DEBOUNCE_MS = 400;

function normalizeText(text) {
  return text
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function App() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  const trimmedQuery = debouncedQuery.trim();

  const filteredItems = useMemo(() => {
    console.log("Filtrujem:", trimmedQuery);

    if (!trimmedQuery) {
      return obce;
    }

    const normalizedQuery = normalizeText(trimmedQuery);

    return obce.filter((item) =>
      normalizeText(item.nazov).includes(normalizedQuery),
    );
  }, [trimmedQuery]);

  const handleClear = () => {
    setQuery("");
    setDebouncedQuery("");
    Keyboard.dismiss();
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.title}>Obce Prešovského kraja</Text>

          <View
            style={[styles.searchBox, isFocused && styles.searchBoxFocused]}
          >
            <TextInput
              style={styles.input}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Hľadaj obec…"
              placeholderTextColor="#8E8E93"
              autoCorrect={false}
              autoCapitalize="none"
              spellCheck={false}
              autoComplete="off"
              importantForAutofill="no"
              returnKeyType="search"
              onSubmitEditing={Keyboard.dismiss}
            />

            {query.length > 0 && (
              <Pressable onPress={handleClear} hitSlop={12}>
                <Text style={styles.clearButtonText}>✕</Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.count}>
            Nájdené: {filteredItems.length} z {obce.length}
          </Text>

          <FlatList
            data={filteredItems}
            keyExtractor={(item) => String(item.id)}
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
            contentContainerStyle={
              filteredItems.length === 0
                ? styles.emptyContainer
                : styles.listContent
            }
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.municipalityName}>{item.nazov}</Text>
                <Text style={styles.district}>Okres {item.okres}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Nič sme nenašli pre „{trimmedQuery}“.
              </Text>
            }
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.6,
    color: "#000000",
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: "#000000",
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
  },
  count: {
    fontSize: 13,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 12,
    marginLeft: 4,
  },
  listContent: {
    paddingBottom: 28,
    gap: 10,
  },
  row: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  municipalityName: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: -0.2,
    color: "#000000",
  },
  district: {
    fontSize: 13,
    fontWeight: "400",
    color: "#8E8E93",
    marginTop: 3,
  },
  emptyContainer: {
    flexGrow: 1,
    alignItems: "center",
    paddingTop: 64,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
  },
  searchBoxFocused: {
    borderColor: "#007AFF",
  },
});
