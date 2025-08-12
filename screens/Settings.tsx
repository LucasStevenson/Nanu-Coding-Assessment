import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import NestedCheckboxTree from '../components/NestedCheckboxTree';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

import { sampleData, transform, initCheckedStates, ChecklistNode } from "../util/checklistUtils";

const transformedData: ChecklistNode[] = transform(sampleData);

export default function SettingsScreen() {
    const { session } = useAuth();
    const [checkedStates, setCheckedStates] = useState<Record<string, boolean>>(() => { // { path_string: true/false }
      // lazy initializer. this initChecked func only runs on initial render, not re-renders :D
      return initCheckedStates(transformedData);
    });
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSaving, setIsSaving] = useState<boolean>(false);

    // Load saved configuration for logged-in user
    useEffect(() => {
        const loadConfig = async () => {
            if (!session?.user?.id) return;
            setIsLoading(true);
            try {
                const { data, error } = await supabase
                    .from('checklist_configs')
                    .select('config')
                    .eq('user_id', session.user.id)
                    .maybeSingle();

                if (error) throw error;
                if (data?.config && typeof data.config === 'object') {
                    setCheckedStates((prev) => {
                      return { ...prev, ...data.config }
                    });
                }
            } catch (e) {
                console.warn('Failed to load checklist config:', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadConfig();
    }, [session?.user?.id]);

    const handleSave = async () => {
        if (!session?.user?.id) return;
        setIsSaving(true);
        try {
            const { error } = await supabase
                .from('checklist_configs')
                .upsert(
                    { user_id: session.user.id, config: checkedStates },
                    { onConflict: 'user_id', ignoreDuplicates: false }
                );
            if (error) throw error;
            Alert.alert('Saved', 'Your checklist configuration has been saved.');
        } catch (e) {
            Alert.alert('Save failed', 'There was a problem saving your configuration.');
            console.warn('Failed to save checklist config:', e);
        } finally {
            setIsSaving(false);
        }
    };
    // console.log(checkedStates)
    // console.log(transform(sampleData)[0].children);

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.authText}>Please sign in to access your checklist.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Settings</Text>
          {session && (
            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
              <Text style={styles.saveButtonText}>{isSaving ? 'Saving…' : 'Save'}</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.subtitle}>Make sure to save after finishing</Text>
      </View>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <NestedCheckboxTree 
          data={transformedData} 
          checkedStates={checkedStates}
          setCheckedStates={setCheckedStates}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: 'white',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  authText: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginTop: 50,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
