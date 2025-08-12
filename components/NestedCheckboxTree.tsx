import React, { useState } from "react";
import { View, Text, Switch, StyleSheet, ScrollView, TouchableOpacity } from "react-native";

import { ChecklistNode } from "../util/checklistUtils";

interface Props {
  data: ChecklistNode[];
  checkedStates: Record<string, boolean>;
  setCheckedStates?: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  readOnly?: boolean;
  highlightChecked?: boolean;
}

const NestedCheckboxTree: React.FC<Props> = ({ data, checkedStates, setCheckedStates, readOnly = false, highlightChecked = false }) => {
  // Track which nodes are expanded
  const [expanded, setExpanded] = useState<Record<string, boolean>>({}); // { path: true(on)/false(off) }

  const toggleExpanded = (path: string) => {
    setExpanded(prev => ({
      ...prev,
      [path]: !(prev[path] ?? true), // toggle on/off
    }));
  };

  const handleCheckboxToggle = (node: ChecklistNode, value: boolean) => {
    if (!setCheckedStates || readOnly) return;
    setCheckedStates(oldState => {
      let newState = { ...oldState, [node.path]: value };

      const updateChildNodes = (node: ChecklistNode, value: boolean) => {
        node.children.forEach(child => {
          newState[child.path] = value;
          if (child.children.length > 0) {
            updateChildNodes(child, value);
          }
        });
      };
      updateChildNodes(node, value);

      const updateParentNodes = (node: ChecklistNode) => {
        if (!node.parent) return;
        const everyChildChecked = node.parent.children.every(
          child => newState[child.path] === true
        );
        newState[node.parent.path] = everyChildChecked;
        updateParentNodes(node.parent);
      };
      updateParentNodes(node);

      return newState;
    });
  };

  const renderNodes = (nodes: ChecklistNode[]) => {
    return nodes.map(node => {
      const isLeaf = node.children.length === 0;
      const isExpanded = expanded[node.path] ?? true; // default: expanded

      return (
        <View key={node.path} style={styles.nodeContainer}>
          <View style={styles.checkboxRow}>
            {!isLeaf && (
              <TouchableOpacity onPress={() => toggleExpanded(node.path)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={styles.disclosure}>
                  {isExpanded ? "▼" : "▶"}
                </Text>
              </TouchableOpacity>
            )}
            {isLeaf && <Text style={styles.disclosure}> </Text>} 
            
            <Switch
              value={checkedStates[node.path]}
              onValueChange={(value) => handleCheckboxToggle(node, value)}
              disabled={readOnly}
            />
            <Text
              style={[
                styles.label,
                highlightChecked && checkedStates[node.path] ? styles.labelChecked : undefined,
              ]}
              onPress={() => !isLeaf && toggleExpanded(node.path)}
            >
              {node.label}
            </Text>
          </View>

          {!isLeaf && isExpanded && (
            <View style={styles.childrenContainer}>
              {renderNodes(node.children)}
            </View>
          )}
        </View>
      );
    });
  };

  return (
      <ScrollView
          style={styles.container}
          contentContainerStyle={{ paddingBottom: 30 }}
      >
          {renderNodes(data)}
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff" },
  nodeContainer: { marginVertical: 4 },
  checkboxRow: { flexDirection: "row", alignItems: "center" },
  disclosure: { width: 20, textAlign: "center", fontSize: 16 },
  label: { marginLeft: 8, fontSize: 16 },
  labelChecked: { color: '#007AFF', fontWeight: '600' },
  childrenContainer: {
    marginLeft: 24,
    borderLeftWidth: 1,
    borderLeftColor: "#ccc",
    paddingLeft: 8,
  },
});

export default NestedCheckboxTree;
