import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  FadeInUp,
  FadeOutUp,
  useAnimatedRef,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Sortable from "react-native-sortables";

const INITIAL_DATA = [
  { id: "1", title: "Item 1", isExpanded: false, subItems: [1, 2] },
  {
    id: "2",
    title: "Item 2",
    isExpanded: true,
    subItems: [1, 2, 3],
  },
  { id: "3", title: "Item 3", isExpanded: false, subItems: [1] },
];

export default function Index() {
  const [data, setData] = useState(INITIAL_DATA);

  const scrollableRef = useAnimatedRef<Animated.ScrollView>();

  const toggleExpand = (id: string) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isExpanded: !item.isExpanded } : item,
      ),
    );
  };

  const addSubItem = (id: string) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, subItems: [...item.subItems, Date.now()] }
          : item,
      ),
    );
  };

  const removeSubItem = (id: string) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, subItems: item.subItems.slice(0, -1) }
          : item,
      ),
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Sortables Layout Bug</Text>
      <Animated.ScrollView
        ref={scrollableRef}
        showsVerticalScrollIndicator={false}
      >
        <Sortable.Grid
          data={data}
          columns={1}
          keyExtractor={(item) => item.id}
          scrollableRef={scrollableRef}
          customHandle
          onDragEnd={({ fromIndex, toIndex }) => {
            if (fromIndex === toIndex) return;
            const newData = [...data];
            const [movedItem] = newData.splice(fromIndex, 1);
            newData.splice(toIndex, 0, movedItem);
            setData(newData);
          }}
          renderItem={({ item }) => (
            <SortableItem
              item={item}
              toggleExpand={() => toggleExpand(item.id)}
              addSubItem={() => addSubItem(item.id)}
              removeSubItem={() => removeSubItem(item.id)}
            />
          )}
        />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

function SortableItem({ item, toggleExpand, addSubItem, removeSubItem }: any) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <View style={styles.itemWrapper}>
      <View style={styles.itemHeader}>
        <TouchableOpacity style={styles.titleContainer} onPress={toggleExpand}>
          <Text style={styles.title}>
            {item.title} {item.isExpanded ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        <Sortable.Handle>
          <View style={styles.dragHandle}>
            <Text style={styles.dragText}>☰</Text>
          </View>
        </Sortable.Handle>
      </View>

      {item.isExpanded && (
        <Animated.View
          entering={isMounted ? FadeInUp.duration(300) : undefined}
          exiting={FadeOutUp.duration(300)}
          style={styles.detailsContainer}
        >
          {item.subItems.map((subItem: number, index: number) => (
            <View key={subItem} style={styles.subItemRow}>
              <Text>Child {index + 1}</Text>
            </View>
          ))}

          <View style={styles.actions}>
            <TouchableOpacity style={styles.button} onPress={addSubItem}>
              <Text style={styles.buttonText}>+ Add</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonRemove]}
              onPress={removeSubItem}
            >
              <Text style={styles.buttonText}>- Remove</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    padding: 16,
  },
  itemWrapper: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    overflow: "hidden",
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
  },
  titleContainer: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  dragHandle: {
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  dragText: {
    fontSize: 20,
    color: "#999",
  },
  detailsContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  subItemRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  actions: {
    flexDirection: "row",
    marginTop: 16,
    gap: 8,
  },
  button: {
    flex: 1,
    padding: 10,
    backgroundColor: "#2196F3",
    borderRadius: 6,
    alignItems: "center",
  },
  buttonRemove: {
    backgroundColor: "#F44336",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
